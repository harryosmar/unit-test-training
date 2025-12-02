/**
 * ReportVatService - Service for calculating VAT (Value Added Tax) on products
 * 
 * This service demonstrates:
 * - Dependency injection (repositories injected via constructor)
 * - Business logic separation from data access
 * - Configurable behavior (exclusive category VAT rate)
 * - Multiple business rules in one method
 */
class ReportVatService {
  /**
   * @param {VatConfigRepository} vatConfigRepo - Repository for fetching VAT configuration
   * @param {ProductRepository} productRepo - Repository for fetching product data
   * @param {string[]} exclusiveCategories - Categories that use special VAT rate
   * @param {number} exclusiveCategoryVat - VAT rate for exclusive categories (default 0.5)
   */
  constructor(vatConfigRepo, productRepo, exclusiveCategories = [], exclusiveCategoryVat = 0.5) {
    this.vatConfigRepo = vatConfigRepo;
    this.productRepo = productRepo;
    this.exclusiveCategories = exclusiveCategories;
    this.exclusiveCategoryVat = exclusiveCategoryVat;
  }

  /**
   * Calculate total price including VAT for a product
   * 
   * Business rules:
   * 1. Inactive products return 0 (not available for sale)
   * 2. Exclusive categories use configured exclusive VAT rate
   * 3. Standard categories use VAT rate from repository
   * 4. Final price = base price * (1 + VAT rate)
   * 
   * @param {string} productId - Product ID
   * @param {number} totalPrice - Base price before VAT
   * @returns {Promise<number>} Total price including VAT, or 0 if product is inactive
   */
  async calculateVat(productId, totalPrice) {
    // Rule 1: Get product data and check if active
    // Inactive products should not be charged
    const productDTO = await this.productRepo.getProduct(productId);
    
    if (!productDTO.isActive) {
      return 0.0;
    }

    // Rule 2: Get standard VAT rate from configuration
    let vat = await this.vatConfigRepo.getVat();

    // Rule 3: Check if product category uses exclusive VAT rate
    const category = productDTO.category;
    const isExclusiveCategory = this.exclusiveCategories.includes(category);

    if (isExclusiveCategory) {
      // Override with exclusive category VAT rate
      vat = this.exclusiveCategoryVat;
    }

    // Rule 4: Calculate final price with VAT
    return totalPrice * (1 + vat);
  }
}

module.exports = ReportVatService;
