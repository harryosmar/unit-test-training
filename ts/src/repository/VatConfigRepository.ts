/**
 * VatConfigRepository - Interface for fetching VAT configuration
 */
export interface VatConfigRepository {
  /**
   * Get VAT rate
   * @returns Promise resolving to VAT rate as a number
   */
  getVat(): Promise<number>;
}
