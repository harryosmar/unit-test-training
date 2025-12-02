<?php

namespace DemoUnitTest2025V2\DTO;

class ProductDTO
{
    private string $productId;
    private bool $isActive;
    private string $category;


    public function __construct(string $productId, bool $isActive, string $category)
    {
        $this->productId = $productId;
        $this->isActive = $isActive;
        $this->category = $category;
    }

    public function isActive(): bool
    {
        return $this->isActive;
    }

    public function getCategory(): string
    {
        return $this->category;
    }
}