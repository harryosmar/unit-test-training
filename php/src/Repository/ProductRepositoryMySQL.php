<?php

namespace DemoUnitTest2025V2\Repository;

use DemoUnitTest2025V2\DTO\ProductDTO;

class ProductRepositoryMySQL implements ProductRepository
{

    public function getProduct(string $productId): ProductDTO
    {
        return new ProductDTO("", false, "");
    }
}