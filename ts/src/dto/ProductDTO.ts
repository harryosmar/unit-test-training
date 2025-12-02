/**
 * ProductDTO - Data Transfer Object for product information
 */
export class ProductDTO {
  constructor(
    public readonly productId: string,
    public readonly isActive: boolean,
    public readonly category: string
  ) {}
}
