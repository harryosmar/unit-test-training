/**
 * ProductRepository - Interface for fetching product data
 * 
 * In JavaScript, we don't have formal interfaces, but we define
 * a base class that describes the contract other classes should follow.
 */
class ProductRepository {
  /**
   * Get product by ID
   * @param {string} productId - Product identifier
   * @returns {Promise<ProductDTO>}
   * @throws {Error} If not implemented
   */
  async getProduct(productId) {
    throw new Error('getProduct() must be implemented');
  }
}

module.exports = ProductRepository;
