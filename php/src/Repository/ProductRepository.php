<?php

namespace DemoUnitTest2025V2\Repository;

use DemoUnitTest2025V2\DTO\ProductDTO;

interface ProductRepository
{

    public function getProduct(string $productId): ProductDTO;
}