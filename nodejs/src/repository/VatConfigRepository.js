/**
 * VatConfigRepository - Interface for fetching VAT configuration
 * 
 * In JavaScript, we don't have formal interfaces, but we define
 * a base class that describes the contract other classes should follow.
 */
class VatConfigRepository {
  /**
   * Get VAT rate
   * @returns {Promise<number>}
   * @throws {Error} If not implemented
   */
  async getVat() {
    throw new Error('getVat() must be implemented');
  }
}

module.exports = VatConfigRepository;
