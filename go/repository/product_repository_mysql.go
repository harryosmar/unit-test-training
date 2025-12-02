package repository

import "github.com/harryosmar/unit-test-intro/dto"

// ProductRepositoryMySQL is a MySQL implementation of ProductRepository
type ProductRepositoryMySQL struct{}

// NewProductRepositoryMySQL creates a new MySQL product repository
func NewProductRepositoryMySQL() *ProductRepositoryMySQL {
	return &ProductRepositoryMySQL{}
}

// GetProduct retrieves a product from MySQL database
func (r *ProductRepositoryMySQL) GetProduct(productID string) (*dto.ProductDTO, error) {
	// TODO: query product table
	return dto.NewProductDTO("", false, ""), nil
}
