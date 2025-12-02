<?php

namespace DemoUnitTest2025V2\Test\Unit;

use DemoUnitTest2025V2\DTO\ProductDTO;
use DemoUnitTest2025V2\Service\ReportVatService;
use DemoUnitTest2025V2\Repository\VatConfigRepository;
use DemoUnitTest2025V2\Repository\ProductRepository;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * Unit tests for ReportVatService
 * 
 * This test class demonstrates:
 * - Mocking external dependencies (repositories)
 * - Using data providers for parameterized testing
 * - Testing business logic in isolation
 * - The AAA pattern (Arrange-Act-Assert)
 */
class ReportVatTest extends TestCase
{
    private VatConfigRepository $vatConfigRepo;
    private ProductRepository $productRepository;

    /**
     * Set up test dependencies before each test
     * 
     * This method runs before EVERY test method, ensuring test isolation.
     * Each test gets fresh mock objects with no state from previous tests.
     */
    protected function setUp(): void
    {
        parent::setUp();
        
        // Create mock objects - these replace real database repositories
        // Mocks allow us to control exactly what data is returned
        $this->vatConfigRepo = $this->createMock(VatConfigRepository::class);
        $this->productRepository = $this->createMock(ProductRepository::class);
    }

    /**
     * Test VAT calculation with various scenarios using a data provider
     * 
     * This test demonstrates:
     * - Data providers for testing multiple scenarios with one test method
     * - Conditional mock expectations (expects called only when product is active)
     * - Testing business rules (inactive products, exclusive categories, etc.)
     * 
     * @param int $price The product price before VAT
     * @param float $vat The standard VAT rate from repository
     * @param float $expectedTotal The expected final price after VAT
     * @param bool $isActive Whether the product is available for sale
     * @param string $category The product category
     * @param array $exclusiveCategories Categories that use special VAT rate
     */
    #[DataProvider('calculateVatDataProvider')]
    public function testCalculateVatWithVariousScenarios(
        int $price,
        float $vat,
        float $expectedTotal,
        bool $isActive,
        string $category,
        array $exclusiveCategories
    ): void {
        // ARRANGE: Set up test data and configure mock behavior
        $productId = "prod1";
        $productDTO = new ProductDTO($productId, $isActive, $category);

        // Configure product repository mock to return our test product
        $this->productRepository
            ->expects($this->once())           // Verify method is called exactly once
            ->method('getProduct')             // Which method we're mocking
            ->with($productId)                 // Verify it's called with correct parameter
            ->willReturn($productDTO);         // What the mock should return

        // Conditional mock setup based on product status
        if ($isActive) {
            // Active products should fetch VAT configuration
            $this->vatConfigRepo
                ->expects($this->once())       // Should be called once
                ->method('getVat')
                ->willReturn($vat);
        } else {
            // Inactive products should NOT fetch VAT (early return optimization)
            $this->vatConfigRepo
                ->expects($this->never())      // Should never be called
                ->method('getVat');
        }

        // ACT: Create service and execute the method under test
        $reportVatService = new ReportVatService(
            $this->vatConfigRepo,
            $this->productRepository,
            $exclusiveCategories
        );

        $actual = $reportVatService->calculateVat($productId, $price);
        
        // ASSERT: Verify the result matches our expectation
        $this->assertEquals($expectedTotal, $actual);
    }

    /**
     * Data provider for VAT calculation scenarios
     * 
     * Each array element represents one test scenario with:
     * - Descriptive key explaining what's being tested
     * - Named parameters for clarity
     * - Expected outcome
     * 
     * @return array<string, array<string, mixed>>
     */
    public static function calculateVatDataProvider(): array
    {
        return [
            'standard VAT applied' => [
                'price' => 10000,
                'vat' => 0.1,
                'expectedTotal' => 11000.0,
                'isActive' => true,
                'category' => '1',
                'exclusiveCategories' => [],
            ],
            'zero VAT' => [
                'price' => 1500,
                'vat' => 0.0,
                'expectedTotal' => 1500.0,
                'isActive' => true,
                'category' => '2',
                'exclusiveCategories' => [],
            ],
            'inactive product returns zero' => [
                'price' => 10000,
                'vat' => 0.1,
                'expectedTotal' => 0.0,
                'isActive' => false,
                'category' => '3',
                'exclusiveCategories' => [],
            ],
            'inactive product with zero VAT returns zero' => [
                'price' => 1500,
                'vat' => 0.2,
                'expectedTotal' => 0.0,
                'isActive' => false,
                'category' => '4',
                'exclusiveCategories' => [],
            ],
            'exclusive category applies 0.5 VAT' => [
                'price' => 1500,
                'vat' => 0.2,
                'expectedTotal' => 2250.0,
                'isActive' => true,
                'category' => '45',
                'exclusiveCategories' => ['45', '46'],
            ],
        ];
    }

    /**
     * Test that exclusive categories override the standard VAT rate
     * 
     * Business rule: Certain product categories (e.g., luxury goods) may have
     * a different VAT rate than the standard rate configured in the system.
     * 
     * This test verifies that when a product belongs to an exclusive category,
     * the exclusive VAT rate is used instead of the standard rate from the repository.
     */
    public function testCalculateVatWithExclusiveCategoryOverridesStandardVat(): void
    {
        // ARRANGE
        $productId = "prod-exclusive";
        $price = 1000;
        $category = '45';                      // This category is in the exclusive list
        $exclusiveCategories = ['45', '46'];   // Categories with special VAT rate

        $productDTO = new ProductDTO($productId, true, $category);

        $this->productRepository
            ->expects($this->once())
            ->method('getProduct')
            ->with($productId)
            ->willReturn($productDTO);

        // Standard VAT is 0.1 (10%), but exclusive category should override to 0.5 (50%)
        $this->vatConfigRepo
            ->expects($this->once())
            ->method('getVat')
            ->willReturn(0.1);                 // This will be ignored for exclusive categories

        // ACT
        $reportVatService = new ReportVatService(
            $this->vatConfigRepo,
            $this->productRepository,
            $exclusiveCategories
        );

        $result = $reportVatService->calculateVat($productId, $price);
        
        // ASSERT: Expected calculation: 1000 * (1 + 0.5) = 1500
        $this->assertEquals(1500.0, $result, 'Exclusive category should use 0.5 VAT rate, not standard 0.1');
    }

    /**
     * Test that inactive products return zero even in exclusive categories
     * 
     * Business rule: Inactive products should not be charged, regardless of
     * their category or VAT configuration. This is a safety check to ensure
     * we don't accidentally charge for unavailable products.
     */
    public function testCalculateVatWithInactiveProductInExclusiveCategory(): void
    {
        // ARRANGE
        $productId = "prod-inactive-exclusive";
        $price = 1000;
        $category = '45';                      // Exclusive category
        $exclusiveCategories = ['45'];

        $productDTO = new ProductDTO($productId, false, $category);  // Inactive product

        $this->productRepository
            ->expects($this->once())
            ->method('getProduct')
            ->with($productId)
            ->willReturn($productDTO);

        // VAT repository should NOT be called for inactive products (performance optimization)
        $this->vatConfigRepo
            ->expects($this->never())          // Verifies early return for inactive products
            ->method('getVat');

        // ACT
        $reportVatService = new ReportVatService(
            $this->vatConfigRepo,
            $this->productRepository,
            $exclusiveCategories
        );

        $result = $reportVatService->calculateVat($productId, $price);
        
        // ASSERT: Inactive products always return 0, even in exclusive categories
        $this->assertEquals(0.0, $result, 'Inactive products should always return 0');
    }

    /**
     * Test that custom exclusive VAT rates can be configured
     * 
     * This demonstrates dependency injection - the exclusive VAT rate is not
     * hardcoded but can be configured per service instance. This makes the
     * service more flexible and testable.
     */
    public function testCalculateVatWithCustomExclusiveCategoryVatRate(): void
    {
        // ARRANGE
        $productId = "prod-custom-vat";
        $price = 1000;
        $category = '45';
        $exclusiveCategories = ['45'];
        $customExclusiveVat = 0.75;            // Custom rate (75%) instead of default 0.5 (50%)

        $productDTO = new ProductDTO($productId, true, $category);

        $this->productRepository
            ->expects($this->once())
            ->method('getProduct')
            ->with($productId)
            ->willReturn($productDTO);

        $this->vatConfigRepo
            ->expects($this->once())
            ->method('getVat')
            ->willReturn(0.1);                 // Standard VAT (will be overridden)

        // ACT: Inject custom exclusive VAT rate
        $reportVatService = new ReportVatService(
            $this->vatConfigRepo,
            $this->productRepository,
            $exclusiveCategories,
            $customExclusiveVat                // Custom rate injected here
        );

        $result = $reportVatService->calculateVat($productId, $price);
        
        // ASSERT: Expected calculation: 1000 * (1 + 0.75) = 1750
        $this->assertEquals(1750.0, $result, 'Custom exclusive VAT rate should be applied');
    }
}