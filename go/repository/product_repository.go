package repository

import "github.com/harryosmar/unit-test-intro/dto"

// ProductRepository defines the interface for fetching product data
type ProductRepository interface {
	// GetProduct retrieves a product by its ID
	GetProduct(productID string) (*dto.ProductDTO, error)
}
