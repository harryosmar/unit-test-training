package repository

// VatConfigRepositoryMySQL is a MySQL implementation of VatConfigRepository
type VatConfigRepositoryMySQL struct{}

// NewVatConfigRepositoryMySQL creates a new MySQL VAT config repository
func NewVatConfigRepositoryMySQL() *VatConfigRepositoryMySQL {
	return &VatConfigRepositoryMySQL{}
}

// GetVat returns the VAT rate from MySQL database
func (r *VatConfigRepositoryMySQL) GetVat() float64 {
	// TODO: query VAT config table
	return 0.0
}
