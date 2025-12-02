package dto

// ProductDTO represents product data transfer object
type ProductDTO struct {
	ProductID string
	IsActive  bool
	Category  string
}

// NewProductDTO creates a new ProductDTO instance
func NewProductDTO(productID string, isActive bool, category string) *ProductDTO {
	return &ProductDTO{
		ProductID: productID,
		IsActive:  isActive,
		Category:  category,
	}
}
