package service

import "github.com/harryosmar/unit-test-intro/repository"

// ReportVatService handles VAT (Value Added Tax) calculations for products
//
// This service demonstrates:
// - Dependency injection (repositories injected via constructor)
// - Business logic separation from data access
// - Configurable behavior (exclusive category VAT rate)
// - Multiple business rules in one method
type ReportVatService struct {
	vatConfigRepo repository.VatConfigRepository
	productRepo   repository.ProductRepository

	// exclusiveCategories are product categories that use special VAT rate
	exclusiveCategories []string

	// exclusiveCategoryVat is the VAT rate for exclusive categories (default 0.5 = 50%)
	exclusiveCategoryVat float64
}

// NewReportVatService creates a new VAT reporting service
//
// Parameters:
//   - vatConfigRepo: Repository for fetching VAT configuration
//   - productRepo: Repository for fetching product data
//   - exclusiveCategories: Categories that use special VAT rate
//   - exclusiveCategoryVat: VAT rate for exclusive categories (default 0.5)
func NewReportVatService(
	vatConfigRepo repository.VatConfigRepository,
	productRepo repository.ProductRepository,
	exclusiveCategories []string,
	exclusiveCategoryVat float64,
) *ReportVatService {
	return &ReportVatService{
		vatConfigRepo:        vatConfigRepo,
		productRepo:          productRepo,
		exclusiveCategories:  exclusiveCategories,
		exclusiveCategoryVat: exclusiveCategoryVat,
	}
}

// CalculateVat calculates total price including VAT for a product
//
// Business rules:
// 1. Inactive products return 0 (not available for sale)
// 2. Exclusive categories use configured exclusive VAT rate
// 3. Standard categories use VAT rate from repository
// 4. Final price = base price * (1 + VAT rate)
//
// Parameters:
//   - productID: Product ID
//   - totalPrice: Base price before VAT
//
// Returns:
//   - Total price including VAT, or 0 if product is inactive
//   - Error if product cannot be retrieved
func (s *ReportVatService) CalculateVat(productID string, totalPrice int) (float64, error) {
	// Rule 1: Get product data and check if active
	// Inactive products should not be charged
	productDTO, err := s.productRepo.GetProduct(productID)
	if err != nil {
		return 0, err
	}

	if !productDTO.IsActive {
		return 0.0, nil
	}

	// Rule 2: Get standard VAT rate from configuration
	vat := s.vatConfigRepo.GetVat()

	// Rule 3: Check if product category uses exclusive VAT rate
	category := productDTO.Category
	isExclusiveCategory := s.contains(s.exclusiveCategories, category)

	if isExclusiveCategory {
		// Override with exclusive category VAT rate
		vat = s.exclusiveCategoryVat
	}

	// Rule 4: Calculate final price with VAT
	return float64(totalPrice) * (1 + vat), nil
}

// contains checks if a string slice contains a specific value
func (s *ReportVatService) contains(slice []string, value string) bool {
	for _, item := range slice {
		if item == value {
			return true
		}
	}
	return false
}
