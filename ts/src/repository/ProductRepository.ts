import { ProductDTO } from '../dto/ProductDTO';

/**
 * ProductRepository - Interface for fetching product data
 */
export interface ProductRepository {
  /**
   * Get product by ID
   * @param productId - Product identifier
   * @returns Promise resolving to ProductDTO
   */
  getProduct(productId: string): Promise<ProductDTO>;
}
