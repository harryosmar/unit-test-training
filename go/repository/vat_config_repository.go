package repository

// VatConfigRepository defines the interface for fetching VAT configuration
type VatConfigRepository interface {
	// GetVat returns the configured VAT rate
	GetVat() float64
}
