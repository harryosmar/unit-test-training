# Unit Testing Introduction - PHP 8

A comprehensive guide to unit testing in PHP 8 using PHPUnit 12, demonstrating best practices, mocking, and test-driven development principles.

## 📚 What You'll Learn

- ✅ Writing effective unit tests with PHPUnit
- ✅ Mocking dependencies and external services
- ✅ Using data providers for parameterized tests
- ✅ Test isolation and the AAA pattern (Arrange-Act-Assert)
- ✅ Testing business logic with multiple conditions
- ✅ Modern PHP 8 testing practices

## 🚀 Quick Start

```shell
git clone git@github.com:harryosmar/sample-php8unit-test.git

cd sample-php8unit-test

composer install

composer test
```

## 📖 Understanding the Example

This project demonstrates unit testing through a **VAT (Value Added Tax) calculation service**. The example covers:

### Business Rules Tested
1. **Active products** get VAT applied to their price
2. **Inactive products** return 0 (no charge)
3. **Exclusive categories** use a special VAT rate (default 0.5 or 50%)
4. **Standard categories** use the configured VAT rate from the repository

### Architecture
```
ReportVatService (Business Logic)
    ├── VatConfigRepository (Interface - gets VAT rate)
    ├── ProductRepository (Interface - gets product data)
    └── Exclusive categories configuration
```

## 🧪 Test Concepts Demonstrated

### 1. **Mocking Dependencies**
We use PHPUnit's native mocking to isolate the service under test:

```php
// Create mock objects
$this->vatConfigRepo = $this->createMock(VatConfigRepository::class);
$this->productRepository = $this->createMock(ProductRepository::class);

// Define mock behavior
$this->vatConfigRepo
    ->expects($this->once())      // Called exactly once
    ->method('getVat')            // Which method
    ->willReturn(0.1);            // What it returns
```

**Why mock?** 
- Tests run fast (no database/API calls)
- Tests are isolated (don't depend on external systems)
- We control the test data exactly

### 2. **Data Providers**
Test the same logic with multiple input scenarios:

```php
#[DataProvider('calculateVatDataProvider')]
public function testCalculateVatWithVariousScenarios(
    int $price,
    float $vat,
    float $expectedTotal,
    // ... more parameters
): void {
    // Test logic runs for each data set
}
```

**Benefits:**
- Reduce code duplication
- Test edge cases systematically
- Clear documentation of expected behavior

### 3. **Test Isolation with setUp()**
Each test gets fresh mock objects:

```php
protected function setUp(): void
{
    parent::setUp();
    $this->vatConfigRepo = $this->createMock(VatConfigRepository::class);
    $this->productRepository = $this->createMock(ProductRepository::class);
}
```

### 4. **AAA Pattern (Arrange-Act-Assert)**
Every test follows this structure:

```php
public function testExample(): void
{
    // ARRANGE: Set up test data and mocks
    $productDTO = new ProductDTO("prod1", true, "category1");
    $this->productRepository->method('getProduct')->willReturn($productDTO);
    
    // ACT: Execute the method under test
    $result = $service->calculateVat("prod1", 1000);
    
    // ASSERT: Verify the result
    $this->assertEquals(1100.0, $result);
}
```

## 📝 Test Cases Explained

### Test 1: Standard VAT Applied
```php
'standard VAT applied' => [
    'price' => 10000,
    'vat' => 0.1,              // 10% VAT
    'expectedTotal' => 11000.0, // 10000 * 1.1
    'isActive' => true,
    'category' => '1',
    'exclusiveCategories' => [],
]
```
**What it tests:** Basic VAT calculation for active products

### Test 2: Inactive Product Returns Zero
```php
'inactive product returns zero' => [
    'price' => 10000,
    'vat' => 0.1,
    'expectedTotal' => 0.0,     // Always 0 for inactive
    'isActive' => false,        // Product not available
    'category' => '3',
    'exclusiveCategories' => [],
]
```
**What it tests:** Business rule - don't charge for unavailable products

### Test 3: Exclusive Category Override
```php
'exclusive category applies 0.5 VAT' => [
    'price' => 1500,
    'vat' => 0.2,               // Standard VAT ignored
    'expectedTotal' => 2250.0,  // 1500 * 1.5 (uses 0.5 exclusive rate)
    'isActive' => true,
    'category' => '45',
    'exclusiveCategories' => ['45', '46'],
]
```
**What it tests:** Special categories override standard VAT configuration

## 🎯 Best Practices Demonstrated

### ✅ DO's
1. **Test behavior, not implementation**
   - Focus on what the method returns, not how it does it
   
2. **Use descriptive test names**
   - `testCalculateVatWithInactiveProductInExclusiveCategory()`
   - Clearly states what scenario is being tested

3. **One assertion concept per test**
   - Each test verifies one specific behavior

4. **Mock external dependencies**
   - Database repositories are mocked
   - Tests don't need a real database

5. **Use type hints**
   - Makes tests more robust and self-documenting

### ❌ DON'Ts
1. **Don't test framework code**
   - Don't test that getters/setters work
   
2. **Don't use real databases in unit tests**
   - Use mocks for repositories
   - Save integration tests for a separate suite

3. **Don't make tests depend on each other**
   - Each test should run independently

4. **Don't ignore test failures**
   - Failed tests indicate broken functionality

## 🔧 Running Tests

### Run all tests
```shell
composer test
```

### Run with detailed output
```shell
./vendor/bin/phpunit --testdox
```

### Run with coverage (requires Xdebug)
```shell
./vendor/bin/phpunit --coverage-html coverage/
```

### Run specific test
```shell
./vendor/bin/phpunit --filter testCalculateVatWithExclusiveCategoryOverridesStandardVat
```

## 📊 Understanding Test Output

```
PHPUnit 12.3.x

Report Vat (DemoUnitTest2025V2\Test\Unit\ReportVat)
 ✔ Calculate vat with various scenarios with data set "standard VAT applied"
 ✔ Calculate vat with various scenarios with data set "zero VAT"
 ✔ Calculate vat with exclusive category overrides standard vat
 ✔ Calculate vat with inactive product in exclusive category
 ✔ Calculate vat with custom exclusive category vat rate

Time: 00:00.123, Memory: 8.00 MB

OK (7 tests, 7 assertions)
```

## 🏗️ Project Structure

```
php8/
├── src/
│   ├── DTO/
│   │   └── ProductDTO.php           # Data Transfer Object
│   ├── Repository/
│   │   ├── ProductRepository.php    # Interface
│   │   ├── VatConfigRepository.php  # Interface
│   │   ├── ProductRepositoryMySQL.php
│   │   └── VatConfigRepositoryMySQL.php
│   └── Service/
│       └── ReportVatService.php     # Business logic (what we test)
├── tests/
│   └── unit/
│       └── ReportVatTest.php        # Unit tests
├── phpunit.xml                       # PHPUnit configuration
└── composer.json                     # Dependencies
```

## 🎓 Key Takeaways

1. **Unit tests verify business logic in isolation**
2. **Mocks replace external dependencies** (databases, APIs, etc.)
3. **Data providers help test multiple scenarios efficiently**
4. **Good tests are fast, isolated, and repeatable**
5. **Test names should describe the scenario being tested**

---

# 📚 Beginner's Guide to Unit Testing

This section walks you through the unit tests in this project, explaining each concept step by step.

## What is Unit Testing?

**Unit testing** means testing individual pieces (units) of code in isolation. Think of it like testing each part of a car separately before assembling it.

### Why Unit Test?

✅ **Catch bugs early** - Find problems before they reach production  
✅ **Safe refactoring** - Change code confidently knowing tests will catch breaks  
✅ **Documentation** - Tests show how code should be used  
✅ **Better design** - Testable code is usually better structured  

### Unit Test vs Integration Test

| Unit Test | Integration Test |
|-----------|------------------|
| Tests one class/method | Tests multiple components together |
| Uses mocks for dependencies | Uses real dependencies |
| Very fast (milliseconds) | Slower (may hit database/API) |
| No external systems needed | Requires database, network, etc. |

## Understanding Mocks in Detail

### What is a Mock?

A **mock** is a fake object that replaces a real dependency. It's like a stunt double in movies.

```php
// ❌ Without mocks - tests would need a real database
$realRepo = new ProductRepositoryMySQL($databaseConnection);
$product = $realRepo->getProduct('prod1'); // Hits actual database!

// ✅ With mocks - no database needed
$mockRepo = $this->createMock(ProductRepository::class);
$mockRepo->method('getProduct')->willReturn($fakeProduct); // Returns fake data
```

### Why Use Mocks?

1. **Speed** - No waiting for database/API calls
2. **Control** - You decide exactly what data is returned
3. **Isolation** - Test only YOUR code, not the database
4. **Reliability** - Tests don't fail because database is down

### Mock Example from Our Tests

```php
// Create a mock repository
$this->productRepository = $this->createMock(ProductRepository::class);

// Tell the mock what to do when getProduct is called
$this->productRepository
    ->expects($this->once())              // Should be called exactly once
    ->method('getProduct')                // Which method
    ->with('prod1')                       // With this parameter
    ->willReturn($productDTO);            // Return this fake data
```

## Reading the Tests

### Test Naming Convention

Our tests use descriptive names that explain the scenario:

```php
testCalculateVatWithInactiveProductInExclusiveCategory()
     │              │                    │
     │              │                    └─ Condition: exclusive category
     │              └─ Condition: inactive product
     └─ What we're testing
```

This reads like: "Test calculate VAT with inactive product in exclusive category"

### Understanding Data Providers in Detail

Data providers let you run the same test with different inputs:

```php
#[DataProvider('calculateVatDataProvider')]
public function testCalculateVatWithVariousScenarios(
    int $price,
    float $vat,
    float $expectedTotal,
    // ... more parameters
): void {
    // Test logic here - runs once for EACH data set
}

public static function calculateVatDataProvider(): array
{
    return [
        'scenario 1' => [1000, 0.1, 1100.0, ...],  // Test runs with these values
        'scenario 2' => [2000, 0.2, 2400.0, ...],  // Then with these values
        'scenario 3' => [1500, 0.0, 1500.0, ...],  // Then with these values
    ];
}
```

**Result**: One test method, but runs 3 times with different data!

## Common Testing Patterns

### Pattern 1: Testing Happy Path

The "happy path" is when everything works normally:

```php
public function testCalculateVatForActiveProduct(): void
{
    // Given: An active product with 10% VAT
    $productDTO = new ProductDTO('prod1', true, 'standard');
    $this->productRepository->method('getProduct')->willReturn($productDTO);
    $this->vatConfigRepo->method('getVat')->willReturn(0.1);
    
    // When: We calculate VAT for 1000
    $result = $service->calculateVat('prod1', 1000);
    
    // Then: Result should be 1100 (1000 + 10%)
    $this->assertEquals(1100.0, $result);
}
```

### Pattern 2: Testing Edge Cases

Edge cases are unusual or boundary conditions:

```php
public function testCalculateVatForInactiveProduct(): void
{
    // Given: An INACTIVE product
    $productDTO = new ProductDTO('prod1', false, 'standard');
    $this->productRepository->method('getProduct')->willReturn($productDTO);
    
    // When: We try to calculate VAT
    $result = $service->calculateVat('prod1', 1000);
    
    // Then: Should return 0 (don't charge for unavailable products)
    $this->assertEquals(0.0, $result);
}
```

### Pattern 3: Verifying Method Calls

Sometimes you want to verify a method was (or wasn't) called:

```php
// Verify method IS called
$this->vatConfigRepo
    ->expects($this->once())      // Must be called exactly once
    ->method('getVat');

// Verify method is NOT called
$this->vatConfigRepo
    ->expects($this->never())     // Must never be called
    ->method('getVat');
```

**Why?** For inactive products, we shouldn't waste time fetching VAT config!

### Pattern 4: Testing Business Rules

Each test should verify one business rule:

```php
// Business Rule: "Exclusive categories override standard VAT"
public function testExclusiveCategoryOverridesStandardVat(): void
{
    $category = '45';
    $exclusiveCategories = ['45', '46'];
    
    // Standard VAT is 0.1, but should be ignored
    $this->vatConfigRepo->method('getVat')->willReturn(0.1);
    
    $service = new ReportVatService(
        $this->vatConfigRepo,
        $this->productRepository,
        $exclusiveCategories,
        0.5  // Exclusive VAT rate
    );
    
    $result = $service->calculateVat('prod1', 1000);
    
    // Should use 0.5, not 0.1: 1000 * 1.5 = 1500
    $this->assertEquals(1500.0, $result);
}
```

## Troubleshooting

### Common Errors and Solutions

#### Error: "Expectation failed for method name is equal to 'getVat'"

**Cause**: Mock expected a method to be called, but it wasn't.

**Solution**: Check your test logic. Maybe the code has an early return?

```php
// If product is inactive, getVat is never called!
if (!$productDTO->isActive()) {
    return 0;  // Early return - getVat won't be called
}
```

#### Error: "Failed asserting that 1100.0 matches expected 1000.0"

**Cause**: Your calculation is wrong, or your expected value is wrong.

**Solution**: 
1. Check the math in your test
2. Check the business logic in the service
3. Add a message to your assertion:

```php
$this->assertEquals(
    1100.0, 
    $result, 
    "Expected 1000 * 1.1 = 1100"  // Helpful message
);
```

#### Error: "Call to a member function method() on null"

**Cause**: You forgot to create a mock in setUp() or the test.

**Solution**: Ensure all dependencies are mocked:

```php
protected function setUp(): void
{
    parent::setUp();
    $this->vatConfigRepo = $this->createMock(VatConfigRepository::class);
    $this->productRepository = $this->createMock(ProductRepository::class);
}
```

### Debugging Tips

1. **Add var_dump()** to see what values you're getting:
   ```php
   var_dump($result);
   $this->assertEquals(1100.0, $result);
   ```

2. **Use descriptive assertion messages**:
   ```php
   $this->assertEquals(
       $expected, 
       $actual, 
       "VAT calculation failed: expected $expected but got $actual"
   );
   ```

3. **Run one test at a time**:
   ```bash
   ./vendor/bin/phpunit --filter testCalculateVatForActiveProduct
   ```

4. **Check mock expectations** - are you expecting the right number of calls?

## Practice Exercises

Try these exercises to deepen your understanding:

### Exercise 1: Add a Test for Zero Price
Write a test for when the price is 0. What should happen?

### Exercise 2: Add a Test for Negative Price
What should happen if someone passes a negative price? Should we allow it?

### Exercise 3: Test with Multiple Exclusive Categories
Create a test with a product in category '46' (also exclusive).

### Exercise 4: Add Assertion Messages
Go through existing tests and add helpful assertion messages.

## Next Steps

Once you're comfortable with these tests:

1. **Write your own service** with business logic
2. **Write tests first** (Test-Driven Development)
3. **Practice mocking** different types of dependencies
4. **Learn about test coverage** - how much of your code is tested?

## FIRST Principles

**Remember**: Good tests are:
- **F**ast - Run quickly
- **I**solated - Don't depend on each other
- **R**epeatable - Same result every time
- **S**elf-validating - Pass or fail, no manual checking
- **T**imely - Written at the right time (ideally before the code)

## 🔗 Further Reading

- [PHPUnit Documentation](https://phpunit.de/documentation.html)
- [Test Doubles (Mocks, Stubs, Fakes)](https://martinfowler.com/bliki/TestDouble.html)
- [Martin Fowler on Mocks](https://martinfowler.com/articles/mocksArentStubs.html)
- [AAA Pattern](https://automationpanda.com/2020/07/07/arrange-act-assert-a-pattern-for-writing-good-tests/)
- [FIRST Principles of Testing](https://github.com/ghsukumar/SFDC_Best_Practices/wiki/F.I.R.S.T-Principles-of-Unit-Testing)
- [Test-Driven Development](https://www.amazon.com/Test-Driven-Development-Kent-Beck/dp/0321146530)

## 📄 License

MIT