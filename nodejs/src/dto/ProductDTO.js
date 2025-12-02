/**
 * ProductDTO - Data Transfer Object for product information
 */
class ProductDTO {
  /**
   * @param {string} productId - Product identifier
   * @param {boolean} isActive - Whether the product is available for sale
   * @param {string} category - Product category
   */
  constructor(productId, isActive, category) {
    this.productId = productId;
    this.isActive = isActive;
    this.category = category;
  }
}

module.exports = ProductDTO;
