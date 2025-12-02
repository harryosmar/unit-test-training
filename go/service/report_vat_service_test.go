package service

import (
	"errors"
	"testing"

	"github.com/golang/mock/gomock"
	"github.com/harryosmar/unit-test-intro/dto"
	"github.com/harryosmar/unit-test-intro/mocks"
	"github.com/stretchr/testify/assert"
)

// TestCalculateVatWithVariousScenarios tests VAT calculation with various scenarios using table-driven tests
//
// This test demonstrates:
// - Table-driven tests (Go's equivalent of data providers)
// - Mocking external dependencies using mockgen-generated mocks
// - Testing business rules (inactive products, exclusive categories, etc.)
// - The AAA pattern (Arrange-Act-Assert)
func TestCalculateVatWithVariousScenarios(t *testing.T) {
	// Define test cases - this is Go's equivalent of PHP's data providers
	testCases := []struct {
		name                string  // Test case description
		price               int     // Product price before VAT
		vat                 float64 // Standard VAT rate from repository
		expectedTotal       float64 // Expected final price after VAT
		isActive            bool    // Whether the product is available for sale
		category            string  // Product category
		exclusiveCategories []string // Categories that use special VAT rate
		exclusiveVat        float64  // VAT rate for exclusive categories
	}{
		{
			name:                "standard VAT applied",
			price:               10000,
			vat:                 0.1,
			expectedTotal:       11000.0,
			isActive:            true,
			category:            "1",
			exclusiveCategories: []string{},
			exclusiveVat:        0.5,
		},
		{
			name:                "zero VAT",
			price:               1500,
			vat:                 0.0,
			expectedTotal:       1500.0,
			isActive:            true,
			category:            "2",
			exclusiveCategories: []string{},
			exclusiveVat:        0.5,
		},
		{
			name:                "inactive product returns zero",
			price:               10000,
			vat:                 0.1,
			expectedTotal:       0.0,
			isActive:            false,
			category:            "3",
			exclusiveCategories: []string{},
			exclusiveVat:        0.5,
		},
		{
			name:                "inactive product with zero VAT returns zero",
			price:               1500,
			vat:                 0.2,
			expectedTotal:       0.0,
			isActive:            false,
			category:            "4",
			exclusiveCategories: []string{},
			exclusiveVat:        0.5,
		},
		{
			name:                "exclusive category applies 0.5 VAT",
			price:               1500,
			vat:                 0.2,
			expectedTotal:       2250.0,
			isActive:            true,
			category:            "45",
			exclusiveCategories: []string{"45", "46"},
			exclusiveVat:        0.5,
		},
	}

	// Run each test case
	for _, tc := range testCases {
		// Use t.Run to create subtests - each test case runs independently
		t.Run(tc.name, func(t *testing.T) {
			// ARRANGE: Set up test data and configure mock behavior
			
			// Create gomock controller - manages mock lifecycle
			ctrl := gomock.NewController(t)
			defer ctrl.Finish() // Verify all expectations were met
			
			productID := "prod1"
			productDTO := dto.NewProductDTO(productID, tc.isActive, tc.category)

			// Create mock repositories using mockgen-generated mocks
			mockVatConfigRepo := mocks.NewMockVatConfigRepository(ctrl)
			mockProductRepo := mocks.NewMockProductRepository(ctrl)

			// Configure product repository mock to return our test product
			mockProductRepo.EXPECT().
				GetProduct(productID).
				Return(productDTO, nil).
				Times(1) // Verify method is called exactly once

			// Conditional mock setup based on product status
			if tc.isActive {
				// Active products should fetch VAT configuration
				mockVatConfigRepo.EXPECT().
					GetVat().
					Return(tc.vat).
					Times(1) // Should be called once
			}
			// Note: For inactive products, GetVat should NOT be called (early return optimization)

			// ACT: Create service and execute the method under test
			service := NewReportVatService(
				mockVatConfigRepo,
				mockProductRepo,
				tc.exclusiveCategories,
				tc.exclusiveVat,
			)

			actual, err := service.CalculateVat(productID, tc.price)

			// ASSERT: Verify the result matches our expectation
			assert.NoError(t, err)
			assert.Equal(t, tc.expectedTotal, actual)
			
			// ctrl.Finish() will automatically verify all EXPECT() calls were made
		})
	}
}

// TestCalculateVatWithExclusiveCategoryOverridesStandardVat tests that exclusive categories override the standard VAT rate
//
// Business rule: Certain product categories (e.g., luxury goods) may have
// a different VAT rate than the standard rate configured in the system.
//
// This test verifies that when a product belongs to an exclusive category,
// the exclusive VAT rate is used instead of the standard rate from the repository.
func TestCalculateVatWithExclusiveCategoryOverridesStandardVat(t *testing.T) {
	// ARRANGE
	ctrl := gomock.NewController(t)
	defer ctrl.Finish()
	
	productID := "prod-exclusive"
	price := 1000
	category := "45"                      // This category is in the exclusive list
	exclusiveCategories := []string{"45", "46"} // Categories with special VAT rate

	productDTO := dto.NewProductDTO(productID, true, category)

	mockVatConfigRepo := mocks.NewMockVatConfigRepository(ctrl)
	mockProductRepo := mocks.NewMockProductRepository(ctrl)

	mockProductRepo.EXPECT().
		GetProduct(productID).
		Return(productDTO, nil).
		Times(1)

	// Standard VAT is 0.1 (10%), but exclusive category should override to 0.5 (50%)
	mockVatConfigRepo.EXPECT().
		GetVat().
		Return(0.1). // This will be ignored for exclusive categories
		Times(1)

	// ACT
	service := NewReportVatService(
		mockVatConfigRepo,
		mockProductRepo,
		exclusiveCategories,
		0.5, // Exclusive VAT rate
	)

	result, err := service.CalculateVat(productID, price)

	// ASSERT: Expected calculation: 1000 * (1 + 0.5) = 1500
	assert.NoError(t, err)
	assert.Equal(t, 1500.0, result, "Exclusive category should use 0.5 VAT rate, not standard 0.1")
}

// TestCalculateVatWithInactiveProductInExclusiveCategory tests that inactive products return zero even in exclusive categories
//
// Business rule: Inactive products should not be charged, regardless of
// their category or VAT configuration. This is a safety check to ensure
// we don't accidentally charge for unavailable products.
func TestCalculateVatWithInactiveProductInExclusiveCategory(t *testing.T) {
	// ARRANGE
	ctrl := gomock.NewController(t)
	defer ctrl.Finish()
	
	productID := "prod-inactive-exclusive"
	price := 1000
	category := "45"                // Exclusive category
	exclusiveCategories := []string{"45"}

	productDTO := dto.NewProductDTO(productID, false, category) // Inactive product

	mockVatConfigRepo := mocks.NewMockVatConfigRepository(ctrl)
	mockProductRepo := mocks.NewMockProductRepository(ctrl)

	mockProductRepo.EXPECT().
		GetProduct(productID).
		Return(productDTO, nil).
		Times(1)

	// VAT repository should NOT be called for inactive products (performance optimization)
	// We don't set up EXPECT() for GetVat - if it's called, the test will fail

	// ACT
	service := NewReportVatService(
		mockVatConfigRepo,
		mockProductRepo,
		exclusiveCategories,
		0.5,
	)

	result, err := service.CalculateVat(productID, price)

	// ASSERT: Inactive products always return 0, even in exclusive categories
	assert.NoError(t, err)
	assert.Equal(t, 0.0, result, "Inactive products should always return 0")
}

// TestCalculateVatWithCustomExclusiveCategoryVatRate tests that custom exclusive VAT rates can be configured
//
// This demonstrates dependency injection - the exclusive VAT rate is not
// hardcoded but can be configured per service instance. This makes the
// service more flexible and testable.
func TestCalculateVatWithCustomExclusiveCategoryVatRate(t *testing.T) {
	// ARRANGE
	ctrl := gomock.NewController(t)
	defer ctrl.Finish()
	
	productID := "prod-custom-vat"
	price := 1000
	category := "45"
	exclusiveCategories := []string{"45"}
	customExclusiveVat := 0.75 // Custom rate (75%) instead of default 0.5 (50%)

	productDTO := dto.NewProductDTO(productID, true, category)

	mockVatConfigRepo := mocks.NewMockVatConfigRepository(ctrl)
	mockProductRepo := mocks.NewMockProductRepository(ctrl)

	mockProductRepo.EXPECT().
		GetProduct(productID).
		Return(productDTO, nil).
		Times(1)
		
	mockVatConfigRepo.EXPECT().
		GetVat().
		Return(0.1). // Standard VAT (will be overridden)
		Times(1)

	// ACT: Inject custom exclusive VAT rate
	service := NewReportVatService(
		mockVatConfigRepo,
		mockProductRepo,
		exclusiveCategories,
		customExclusiveVat, // Custom rate injected here
	)

	result, err := service.CalculateVat(productID, price)

	// ASSERT: Expected calculation: 1000 * (1 + 0.75) = 1750
	assert.NoError(t, err)
	assert.Equal(t, 1750.0, result, "Custom exclusive VAT rate should be applied")
}

// TestCalculateVatWithProductNotFound tests error handling when product doesn't exist
func TestCalculateVatWithProductNotFound(t *testing.T) {
	// ARRANGE
	ctrl := gomock.NewController(t)
	defer ctrl.Finish()
	
	productID := "non-existent"
	price := 1000

	mockVatConfigRepo := mocks.NewMockVatConfigRepository(ctrl)
	mockProductRepo := mocks.NewMockProductRepository(ctrl)

	// Simulate product not found error
	mockProductRepo.EXPECT().
		GetProduct(productID).
		Return(nil, errors.New("product not found")).
		Times(1)

	// GetVat should not be called when product fetch fails
	// No EXPECT() setup for GetVat - if called, test will fail

	// ACT
	service := NewReportVatService(
		mockVatConfigRepo,
		mockProductRepo,
		[]string{},
		0.5,
	)

	result, err := service.CalculateVat(productID, price)

	// ASSERT
	assert.Error(t, err)
	assert.Equal(t, 0.0, result)
	assert.Equal(t, "product not found", err.Error())
}
