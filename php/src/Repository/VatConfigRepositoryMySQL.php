<?php

namespace DemoUnitTest2025V2\Repository;

class VatConfigRepositoryMySQL implements VatConfigRepository
{

    public function getVat(): float
    {
        // @todo query ke vat config table
        return 0.0;
    }
}