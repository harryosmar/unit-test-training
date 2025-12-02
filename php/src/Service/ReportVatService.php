<?php

namespace DemoUnitTest2025V2\Service;

use DemoUnitTest2025V2\Repository\ProductRepository;
use DemoUnitTest2025V2\Repository\VatConfigRepository;

/**
 * Service for calculating VAT (Value Added Tax) on products
 * 
 * This service demonstrates:
 * - Dependency injection (repositories injected via constructor)
 * - Business logic separation from data access
 * - Configurable behavior (exclusive category VAT rate)
 * - Multiple business rules in one method
 */
class ReportVatService
{
    private VatConfigRepository $vatConfigRepo;
    private ProductRepository $productRepository;

    /**
     * @var array<string> Product categories that use exclusive VAT rate
     */
    private array $exclusiveCategories;

    /**
     * @var float VAT rate for exclusive categories (default 0.5 = 50%)
     */
    private float $exclusiveCategoryVat;


    /**
     * Constructor - inject dependencies
     * 
     * @param VatConfigRepository $vatConfigRepo Repository for fetching VAT configuration
     * @param ProductRepository $productRepository Repository for fetching product data
     * @param array<string> $exclusiveCategories Categories that use special VAT rate
     * @param float $exclusiveCategoryVat VAT rate for exclusive categories (default 0.5)
     */
    public function __construct(
        VatConfigRepository $vatConfigRepo,
        ProductRepository $productRepository,
        array $exclusiveCategories,
        float $exclusiveCategoryVat = 0.5
    ) {
        $this->vatConfigRepo = $vatConfigRepo;
        $this->productRepository = $productRepository;
        $this->exclusiveCategories = $exclusiveCategories;
        $this->exclusiveCategoryVat = $exclusiveCategoryVat;
    }

    /**
     * Calculate total price including VAT for a product
     * 
     * Business rules:
     * 1. Inactive products return 0 (not available for sale)
     * 2. Exclusive categories use configured exclusive VAT rate
     * 3. Standard categories use VAT rate from repository
     * 4. Final price = base price * (1 + VAT rate)
     * 
     * @param string $prod Product ID
     * @param int $totalPrice Base price before VAT
     * @return float Total price including VAT, or 0 if product is inactive
     */
    public function calculateVat(string $prod, int $totalPrice): float
    {
        // Rule 1: Get product data and check if active
        // Inactive products should not be charged
        $productDTO = $this->productRepository->getProduct($prod);
        if (!$productDTO->isActive()) {
            return 0.0;
        }

        // Rule 2: Get standard VAT rate from configuration
        $vat = $this->vatConfigRepo->getVat();

        // Rule 3: Check if product category uses exclusive VAT rate
        $category = $productDTO->getCategory();
        $isExclusiveCategory = in_array($category, $this->exclusiveCategories);
        
        if ($isExclusiveCategory) {
            // Override with exclusive category VAT rate
            $vat = $this->exclusiveCategoryVat;
        }

        // Rule 4: Calculate final price with VAT
        return $totalPrice * (1 + $vat);
    }
}