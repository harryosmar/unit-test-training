import { ReportVatService } from './ReportVatService';
import { ProductDTO } from '../dto/ProductDTO';
import { ProductRepository } from '../repository/ProductRepository';
import { VatConfigRepository } from '../repository/VatConfigRepository';

/**
 * Unit tests for ReportVatService
 * 
 * This test suite demonstrates:
 * - Mocking dependencies with Jest in TypeScript
 * - Using test.each for parameterized testing (Jest's equivalent of data providers)
 * - Testing business logic in isolation
 * - The AAA pattern (Arrange-Act-Assert)
 * - TypeScript type safety in tests
 */
describe('ReportVatService', () => {
  
  /**
   * Test VAT calculation with various scenarios using test.each (data-driven tests)
   * 
   * This demonstrates:
   * - test.each for testing multiple scenarios with one test function
   * - Jest mocking with typed mocks
   * - Testing business rules (inactive products, exclusive categories, etc.)
   */
  describe('calculateVat with various scenarios', () => {
    // Define test cases with TypeScript types
    interface TestCase {
      name: string;
      price: number;
      vat: number;
      expectedTotal: number;
      isActive: boolean;
      category: string;
      exclusiveCategories: string[];
      exclusiveVat: number;
    }

    const testCases: TestCase[] = [
      {
        name: 'standard VAT applied',
        price: 10000,
        vat: 0.1,
        expectedTotal: 11000.0,
        isActive: true,
        category: '1',
        exclusiveCategories: [],
        exclusiveVat: 0.5
      },
      {
        name: 'zero VAT',
        price: 1500,
        vat: 0.0,
        expectedTotal: 1500.0,
        isActive: true,
        category: '2',
        exclusiveCategories: [],
        exclusiveVat: 0.5
      },
      {
        name: 'inactive product returns zero',
        price: 10000,
        vat: 0.1,
        expectedTotal: 0.0,
        isActive: false,
        category: '3',
        exclusiveCategories: [],
        exclusiveVat: 0.5
      },
      {
        name: 'inactive product with zero VAT returns zero',
        price: 1500,
        vat: 0.2,
        expectedTotal: 0.0,
        isActive: false,
        category: '4',
        exclusiveCategories: [],
        exclusiveVat: 0.5
      },
      {
        name: 'exclusive category applies 0.5 VAT',
        price: 1500,
        vat: 0.2,
        expectedTotal: 2250.0,
        isActive: true,
        category: '45',
        exclusiveCategories: ['45', '46'],
        exclusiveVat: 0.5
      }
    ];

    // Run each test case using test.each
    test.each(testCases)('$name', async (tc) => {
      // ARRANGE: Set up test data and configure mock behavior
      const productId = 'prod1';
      const productDTO = new ProductDTO(productId, tc.isActive, tc.category);

      // Create typed mock repositories
      const mockVatConfigRepo: jest.Mocked<VatConfigRepository> = {
        getVat: jest.fn().mockResolvedValue(tc.vat)
      };

      const mockProductRepo: jest.Mocked<ProductRepository> = {
        getProduct: jest.fn().mockResolvedValue(productDTO)
      };

      // ACT: Create service and execute the method under test
      const service = new ReportVatService(
        mockVatConfigRepo,
        mockProductRepo,
        tc.exclusiveCategories,
        tc.exclusiveVat
      );

      const actual = await service.calculateVat(productId, tc.price);

      // ASSERT: Verify the result matches our expectation
      expect(actual).toBe(tc.expectedTotal);

      // Verify that getProduct was called with correct parameter
      expect(mockProductRepo.getProduct).toHaveBeenCalledWith(productId);
      expect(mockProductRepo.getProduct).toHaveBeenCalledTimes(1);

      // Conditional assertion based on product status
      if (tc.isActive) {
        // Active products should fetch VAT configuration
        expect(mockVatConfigRepo.getVat).toHaveBeenCalledTimes(1);
      } else {
        // Inactive products should NOT fetch VAT (early return optimization)
        expect(mockVatConfigRepo.getVat).not.toHaveBeenCalled();
      }
    });
  });

  /**
   * Test that exclusive categories override the standard VAT rate
   * 
   * Business rule: Certain product categories (e.g., luxury goods) may have
   * a different VAT rate than the standard rate configured in the system.
   * 
   * This test verifies that when a product belongs to an exclusive category,
   * the exclusive VAT rate is used instead of the standard rate from the repository.
   */
  test('exclusive category overrides standard VAT', async () => {
    // ARRANGE
    const productId = 'prod-exclusive';
    const price = 1000;
    const category = '45';                      // This category is in the exclusive list
    const exclusiveCategories = ['45', '46'];   // Categories with special VAT rate

    const productDTO = new ProductDTO(productId, true, category);

    const mockVatConfigRepo: jest.Mocked<VatConfigRepository> = {
      getVat: jest.fn().mockResolvedValue(0.1) // Standard VAT (will be ignored)
    };

    const mockProductRepo: jest.Mocked<ProductRepository> = {
      getProduct: jest.fn().mockResolvedValue(productDTO)
    };

    // ACT
    const service = new ReportVatService(
      mockVatConfigRepo,
      mockProductRepo,
      exclusiveCategories,
      0.5 // Exclusive VAT rate
    );

    const result = await service.calculateVat(productId, price);

    // ASSERT: Expected calculation: 1000 * (1 + 0.5) = 1500
    expect(result).toBe(1500.0);
    expect(mockProductRepo.getProduct).toHaveBeenCalledWith(productId);
    expect(mockVatConfigRepo.getVat).toHaveBeenCalledTimes(1);
  });

  /**
   * Test that inactive products return zero even in exclusive categories
   * 
   * Business rule: Inactive products should not be charged, regardless of
   * their category or VAT configuration. This is a safety check to ensure
   * we don't accidentally charge for unavailable products.
   */
  test('inactive product in exclusive category returns zero', async () => {
    // ARRANGE
    const productId = 'prod-inactive-exclusive';
    const price = 1000;
    const category = '45';                // Exclusive category
    const exclusiveCategories = ['45'];

    const productDTO = new ProductDTO(productId, false, category); // Inactive product

    const mockVatConfigRepo: jest.Mocked<VatConfigRepository> = {
      getVat: jest.fn()
    };

    const mockProductRepo: jest.Mocked<ProductRepository> = {
      getProduct: jest.fn().mockResolvedValue(productDTO)
    };

    // ACT
    const service = new ReportVatService(
      mockVatConfigRepo,
      mockProductRepo,
      exclusiveCategories,
      0.5
    );

    const result = await service.calculateVat(productId, price);

    // ASSERT: Inactive products always return 0, even in exclusive categories
    expect(result).toBe(0.0);
    expect(mockProductRepo.getProduct).toHaveBeenCalledWith(productId);
    // VAT repository should NOT be called for inactive products (performance optimization)
    expect(mockVatConfigRepo.getVat).not.toHaveBeenCalled();
  });

  /**
   * Test that custom exclusive VAT rates can be configured
   * 
   * This demonstrates dependency injection - the exclusive VAT rate is not
   * hardcoded but can be configured per service instance. This makes the
   * service more flexible and testable.
   */
  test('custom exclusive category VAT rate', async () => {
    // ARRANGE
    const productId = 'prod-custom-vat';
    const price = 1000;
    const category = '45';
    const exclusiveCategories = ['45'];
    const customExclusiveVat = 0.75; // Custom rate (75%) instead of default 0.5 (50%)

    const productDTO = new ProductDTO(productId, true, category);

    const mockVatConfigRepo: jest.Mocked<VatConfigRepository> = {
      getVat: jest.fn().mockResolvedValue(0.1) // Standard VAT (will be overridden)
    };

    const mockProductRepo: jest.Mocked<ProductRepository> = {
      getProduct: jest.fn().mockResolvedValue(productDTO)
    };

    // ACT: Inject custom exclusive VAT rate
    const service = new ReportVatService(
      mockVatConfigRepo,
      mockProductRepo,
      exclusiveCategories,
      customExclusiveVat // Custom rate injected here
    );

    const result = await service.calculateVat(productId, price);

    // ASSERT: Expected calculation: 1000 * (1 + 0.75) = 1750
    expect(result).toBe(1750.0);
    expect(mockProductRepo.getProduct).toHaveBeenCalledWith(productId);
    expect(mockVatConfigRepo.getVat).toHaveBeenCalledTimes(1);
  });

  /**
   * Test error handling when product doesn't exist
   */
  test('product not found throws error', async () => {
    // ARRANGE
    const productId = 'non-existent';
    const price = 1000;

    const mockVatConfigRepo: jest.Mocked<VatConfigRepository> = {
      getVat: jest.fn()
    };

    const mockProductRepo: jest.Mocked<ProductRepository> = {
      getProduct: jest.fn().mockRejectedValue(new Error('Product not found'))
    };

    // ACT & ASSERT
    const service = new ReportVatService(
      mockVatConfigRepo,
      mockProductRepo,
      [],
      0.5
    );

    await expect(service.calculateVat(productId, price))
      .rejects
      .toThrow('Product not found');

    expect(mockProductRepo.getProduct).toHaveBeenCalledWith(productId);
    // GetVat should not be called when product fetch fails
    expect(mockVatConfigRepo.getVat).not.toHaveBeenCalled();
  });

  /**
   * Test type safety - this test demonstrates TypeScript's compile-time type checking
   */
  test('TypeScript ensures type safety', async () => {
    // ARRANGE
    const productId = 'prod-type-safe';
    const price = 1000;
    const productDTO = new ProductDTO(productId, true, 'category1');

    const mockVatConfigRepo: jest.Mocked<VatConfigRepository> = {
      getVat: jest.fn().mockResolvedValue(0.1)
    };

    const mockProductRepo: jest.Mocked<ProductRepository> = {
      getProduct: jest.fn().mockResolvedValue(productDTO)
    };

    const service = new ReportVatService(
      mockVatConfigRepo,
      mockProductRepo,
      [],
      0.5
    );

    // ACT
    const result = await service.calculateVat(productId, price);

    // ASSERT: TypeScript ensures result is a number
    expect(typeof result).toBe('number');
    expect(result).toBe(1100.0);
    
    // TypeScript would catch these errors at compile time:
    // service.calculateVat(123, price); // Error: productId must be string
    // service.calculateVat(productId, "1000"); // Error: price must be number
  });
});
