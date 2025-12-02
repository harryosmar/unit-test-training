# Unit Testing Introduction - Go

A comprehensive guide to unit testing in Go, demonstrating best practices, mocking, and test-driven development principles.

## 📚 What You'll Learn

- ✅ Writing effective unit tests with Go's testing package
- ✅ Mocking dependencies with testify/mock
- ✅ Using table-driven tests (Go's equivalent of data providers)
- ✅ Test isolation and the AAA pattern (Arrange-Act-Assert)
- ✅ Testing business logic with multiple conditions
- ✅ Modern Go testing practices

## 🚀 Quick Start

```shell
git clone git@github.com:harryosmar/unit-test-intro.git

cd unit-test-intro/go

# Install mockgen tool (required for generating mocks)
go install github.com/golang/mock/mockgen@latest

# Download dependencies
go mod download

# Generate mocks from interfaces
make mocks
# Or manually:
# mockgen -source=repository/product_repository.go -destination=mocks/mock_product_repository.go -package=mocks
# mockgen -source=repository/vat_config_repository.go -destination=mocks/mock_vat_config_repository.go -package=mocks

# Run all tests
go test ./...

# Run tests with verbose output
go test -v ./...

# Run tests with coverage
go test -cover ./...
```

## 📖 Understanding the Example

This project demonstrates unit testing through a **VAT (Value Added Tax) calculation service**. The example covers:

### Business Rules Tested
1. **Active products** get VAT applied to their price
2. **Inactive products** return 0 (no charge)
3. **Exclusive categories** use a special VAT rate (configurable, default 0.5 or 50%)
4. **Standard categories** use the configured VAT rate from the repository

### Architecture
```
ReportVatService (Business Logic)
    ├── VatConfigRepository (Interface - gets VAT rate)
    ├── ProductRepository (Interface - gets product data)
    └── Exclusive categories configuration
```

## 🧪 Test Concepts Demonstrated

### 1. **Mocking Dependencies with mockgen**
We use `mockgen` (gomock) to automatically generate mock implementations from interfaces:

```go
// Generate mocks using mockgen command:
// mockgen -source=repository/product_repository.go -destination=mocks/mock_product_repository.go -package=mocks

// In tests, use the generated mocks
ctrl := gomock.NewController(t)
defer ctrl.Finish()

mockVatConfigRepo := mocks.NewMockVatConfigRepository(ctrl)
mockProductRepo := mocks.NewMockProductRepository(ctrl)

// Configure mock behavior with EXPECT()
mockVatConfigRepo.EXPECT().
    GetVat().
    Return(0.1).
    Times(1)
```

**Why use mockgen?** 
- **Auto-generated** - Mocks are generated from interfaces automatically
- **Type-safe** - Compile-time checking ensures mocks match interfaces
- **Verification** - Automatically verifies all expected calls were made
- **Tests run fast** - No database/API calls
- **Tests are isolated** - Don't depend on external systems

### 2. **Table-Driven Tests (Data Providers)**
Go's idiomatic way to test multiple scenarios with one test function:

```go
func TestCalculateVatWithVariousScenarios(t *testing.T) {
    testCases := []struct {
        name          string
        price         int
        vat           float64
        expectedTotal float64
        isActive      bool
        category      string
        // ... more fields
    }{
        {
            name:          "standard VAT applied",
            price:         10000,
            vat:           0.1,
            expectedTotal: 11000.0,
            isActive:      true,
            category:      "1",
        },
        // More test cases...
    }

    for _, tc := range testCases {
        t.Run(tc.name, func(t *testing.T) {
            // Test logic runs for each test case
        })
    }
}
```

**Benefits:**
- Reduce code duplication
- Test edge cases systematically
- Clear documentation of expected behavior
- Each test case runs as a subtest

### 3. **Test Isolation with Setup**
Each subtest gets fresh mock objects:

```go
for _, tc := range testCases {
    t.Run(tc.name, func(t *testing.T) {
        // Fresh mocks for each test case
        mockVatConfigRepo := new(MockVatConfigRepository)
        mockProductRepo := new(MockProductRepository)
        
        // Configure mocks...
    })
}
```

### 4. **AAA Pattern (Arrange-Act-Assert)**
Every test follows this structure:

```go
func TestExample(t *testing.T) {
    // ARRANGE: Set up test data and mocks
    productDTO := dto.NewProductDTO("prod1", true, "category1")
    mockRepo := new(MockProductRepository)
    mockRepo.On("GetProduct", "prod1").Return(productDTO, nil)
    
    // ACT: Execute the method under test
    result, err := service.CalculateVat("prod1", 1000)
    
    // ASSERT: Verify the result
    assert.NoError(t, err)
    assert.Equal(t, 1100.0, result)
}
```

## 📝 Test Cases Explained

### Test 1: Standard VAT Applied
```go
{
    name:          "standard VAT applied",
    price:         10000,
    vat:           0.1,              // 10% VAT
    expectedTotal: 11000.0,          // 10000 * 1.1
    isActive:      true,
    category:      "1",
}
```
**What it tests:** Basic VAT calculation for active products

### Test 2: Inactive Product Returns Zero
```go
{
    name:          "inactive product returns zero",
    price:         10000,
    vat:           0.1,
    expectedTotal: 0.0,              // Always 0 for inactive
    isActive:      false,            // Product not available
    category:      "3",
}
```
**What it tests:** Business rule - don't charge for unavailable products

### Test 3: Exclusive Category Override
```go
{
    name:                "exclusive category applies 0.5 VAT",
    price:               1500,
    vat:                 0.2,        // Standard VAT ignored
    expectedTotal:       2250.0,     // 1500 * 1.5 (uses 0.5 exclusive rate)
    isActive:            true,
    category:            "45",
    exclusiveCategories: []string{"45", "46"},
    exclusiveVat:        0.5,
}
```
**What it tests:** Special categories override standard VAT configuration

## 🎯 Best Practices Demonstrated

### ✅ DO's
1. **Test behavior, not implementation**
   - Focus on what the method returns, not how it does it
   
2. **Use descriptive test names**
   - `TestCalculateVatWithInactiveProductInExclusiveCategory`
   - Clearly states what scenario is being tested

3. **One assertion concept per test**
   - Each test verifies one specific behavior

4. **Mock external dependencies**
   - Database repositories are mocked
   - Tests don't need a real database

5. **Use table-driven tests**
   - Go's idiomatic way to test multiple scenarios

### ❌ DON'Ts
1. **Don't test standard library code**
   - Don't test that basic Go features work
   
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
go test ./...
```

### Run tests with verbose output
```shell
go test -v ./...
```

### Run tests with coverage
```shell
go test -cover ./...
```

### Run tests with detailed coverage report
```shell
go test -coverprofile=coverage.out ./...
go tool cover -html=coverage.out
```

### Run specific test
```shell
go test -v -run TestCalculateVatWithExclusiveCategoryOverridesStandardVat ./service
```

### Run specific subtest
```shell
go test -v -run TestCalculateVatWithVariousScenarios/"standard_VAT_applied" ./service
```

## 📊 Understanding Test Output

```
=== RUN   TestCalculateVatWithVariousScenarios
=== RUN   TestCalculateVatWithVariousScenarios/standard_VAT_applied
=== RUN   TestCalculateVatWithVariousScenarios/zero_VAT
=== RUN   TestCalculateVatWithVariousScenarios/inactive_product_returns_zero
=== RUN   TestCalculateVatWithVariousScenarios/exclusive_category_applies_0.5_VAT
--- PASS: TestCalculateVatWithVariousScenarios (0.00s)
    --- PASS: TestCalculateVatWithVariousScenarios/standard_VAT_applied (0.00s)
    --- PASS: TestCalculateVatWithVariousScenarios/zero_VAT (0.00s)
    --- PASS: TestCalculateVatWithVariousScenarios/inactive_product_returns_zero (0.00s)
    --- PASS: TestCalculateVatWithVariousScenarios/exclusive_category_applies_0.5_VAT (0.00s)
=== RUN   TestCalculateVatWithExclusiveCategoryOverridesStandardVat
--- PASS: TestCalculateVatWithExclusiveCategoryOverridesStandardVat (0.00s)
PASS
coverage: 100.0% of statements
ok      github.com/harryosmar/unit-test-intro/service    0.123s
```

## 🏗️ Project Structure

```
go/
├── dto/
│   └── product.go                    # Data Transfer Object
├── repository/
│   ├── product_repository.go         # Interface
│   ├── vat_config_repository.go      # Interface
│   ├── product_repository_mysql.go   # MySQL implementation
│   └── vat_config_repository_mysql.go # MySQL implementation
├── mocks/                             # Auto-generated mocks (by mockgen)
│   ├── mock_product_repository.go    # Generated mock for ProductRepository
│   └── mock_vat_config_repository.go # Generated mock for VatConfigRepository
├── service/
│   ├── report_vat_service.go         # Business logic (what we test)
│   └── report_vat_service_test.go    # Unit tests
├── .gitignore                         # Git ignore file
├── Makefile                           # Build automation (includes mock generation)
├── go.mod                             # Go module definition
├── go.sum                             # Dependency checksums
└── README.md                          # This file
```

## 🎓 Key Takeaways

1. **Unit tests verify business logic in isolation**
2. **Mocks replace external dependencies** (databases, APIs, etc.)
3. **Table-driven tests help test multiple scenarios efficiently**
4. **Good tests are fast, isolated, and repeatable**
5. **Test names should describe the scenario being tested**

---

# 📚 Beginner's Guide to Unit Testing in Go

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
| Tests one function/struct | Tests multiple components together |
| Uses mocks for dependencies | Uses real dependencies |
| Very fast (milliseconds) | Slower (may hit database/API) |
| No external systems needed | Requires database, network, etc. |

## Understanding Mocks in Detail

### What is a Mock?

A **mock** is a fake object that replaces a real dependency. It's like a stunt double in movies.

```go
// ❌ Without mocks - tests would need a real database
realRepo := repository.NewProductRepositoryMySQL(dbConnection)
product, _ := realRepo.GetProduct("prod1") // Hits actual database!

// ✅ With mocks - no database needed
mockRepo := new(MockProductRepository)
mockRepo.On("GetProduct", "prod1").Return(fakeProduct, nil) // Returns fake data
```

### Why Use Mocks?

1. **Speed** - No waiting for database/API calls
2. **Control** - You decide exactly what data is returned
3. **Isolation** - Test only YOUR code, not the database
4. **Reliability** - Tests don't fail because database is down

### Mock Generation with mockgen

Instead of manually writing mocks, we use `mockgen` to automatically generate them from interfaces:

```bash
# Generate mock for ProductRepository
mockgen -source=repository/product_repository.go \
        -destination=mocks/mock_product_repository.go \
        -package=mocks
```

This creates a `MockProductRepository` struct with all the interface methods implemented.

### Using Generated Mocks in Tests

```go
// Create gomock controller - manages mock lifecycle
ctrl := gomock.NewController(t)
defer ctrl.Finish() // Verifies all expectations were met

// Create mock using generated constructor
mockRepo := mocks.NewMockProductRepository(ctrl)

// Set up expectations using EXPECT()
mockRepo.EXPECT().
    GetProduct("prod1").
    Return(productDTO, nil).
    Times(1) // Verify called exactly once

// Use the mock in your test
service := NewReportVatService(mockVatRepo, mockRepo, []string{}, 0.5)
result, err := service.CalculateVat("prod1", 1000)

// ctrl.Finish() automatically verifies all EXPECT() calls were made
```

**Benefits of mockgen:**
- **No manual mock writing** - Generated automatically from interfaces
- **Always in sync** - Regenerate when interface changes
- **Type-safe** - Compiler catches mismatches
- **Auto-verification** - `ctrl.Finish()` ensures all expectations met

## Reading the Tests

### Test Naming Convention

Go tests use descriptive names that explain the scenario:

```go
TestCalculateVatWithInactiveProductInExclusiveCategory
     │              │                    │
     │              │                    └─ Condition: exclusive category
     │              └─ Condition: inactive product
     └─ What we're testing
```

This reads like: "Test calculate VAT with inactive product in exclusive category"

### Understanding Table-Driven Tests

Table-driven tests are Go's idiomatic way to run the same test logic with different inputs:

```go
func TestCalculateVat(t *testing.T) {
    testCases := []struct {
        name     string
        price    int
        expected float64
    }{
        {"scenario 1", 1000, 1100.0},  // Test runs with these values
        {"scenario 2", 2000, 2400.0},  // Then with these values
        {"scenario 3", 1500, 1500.0},  // Then with these values
    }

    for _, tc := range testCases {
        t.Run(tc.name, func(t *testing.T) {
            // Test logic here - runs once for EACH test case
        })
    }
}
```

**Result**: One test function, but runs 3 times with different data as subtests!

## Common Testing Patterns

### Pattern 1: Testing Happy Path

The "happy path" is when everything works normally:

```go
func TestCalculateVatForActiveProduct(t *testing.T) {
    // Given: An active product with 10% VAT
    productDTO := dto.NewProductDTO("prod1", true, "standard")
    mockProductRepo := new(MockProductRepository)
    mockProductRepo.On("GetProduct", "prod1").Return(productDTO, nil)
    
    mockVatRepo := new(MockVatConfigRepository)
    mockVatRepo.On("GetVat").Return(0.1)
    
    service := NewReportVatService(mockVatRepo, mockProductRepo, []string{}, 0.5)
    
    // When: We calculate VAT for 1000
    result, err := service.CalculateVat("prod1", 1000)
    
    // Then: Result should be 1100 (1000 + 10%)
    assert.NoError(t, err)
    assert.Equal(t, 1100.0, result)
}
```

### Pattern 2: Testing Edge Cases

Edge cases are unusual or boundary conditions:

```go
func TestCalculateVatForInactiveProduct(t *testing.T) {
    // Given: An INACTIVE product
    productDTO := dto.NewProductDTO("prod1", false, "standard")
    mockProductRepo := new(MockProductRepository)
    mockProductRepo.On("GetProduct", "prod1").Return(productDTO, nil)
    
    mockVatRepo := new(MockVatConfigRepository)
    // Note: GetVat should NOT be called for inactive products
    
    service := NewReportVatService(mockVatRepo, mockProductRepo, []string{}, 0.5)
    
    // When: We try to calculate VAT
    result, err := service.CalculateVat("prod1", 1000)
    
    // Then: Should return 0 (don't charge for unavailable products)
    assert.NoError(t, err)
    assert.Equal(t, 0.0, result)
    
    // Verify GetVat was NOT called
    mockVatRepo.AssertNotCalled(t, "GetVat")
}
```

### Pattern 3: Verifying Method Calls

Sometimes you want to verify a method was (or wasn't) called:

```go
// Verify method IS called
mockVatRepo.On("GetVat").Return(0.1)
// ... run test ...
mockVatRepo.AssertExpectations(t) // Verifies GetVat was called

// Verify method is NOT called
mockVatRepo.AssertNotCalled(t, "GetVat")
```

**Why?** For inactive products, we shouldn't waste time fetching VAT config!

### Pattern 4: Testing Business Rules

Each test should verify one business rule:

```go
// Business Rule: "Exclusive categories override standard VAT"
func TestExclusiveCategoryOverridesStandardVat(t *testing.T) {
    category := "45"
    exclusiveCategories := []string{"45", "46"}
    
    productDTO := dto.NewProductDTO("prod1", true, category)
    mockProductRepo := new(MockProductRepository)
    mockProductRepo.On("GetProduct", "prod1").Return(productDTO, nil)
    
    // Standard VAT is 0.1, but should be ignored
    mockVatRepo := new(MockVatConfigRepository)
    mockVatRepo.On("GetVat").Return(0.1)
    
    service := NewReportVatService(
        mockVatRepo,
        mockProductRepo,
        exclusiveCategories,
        0.5, // Exclusive VAT rate
    )
    
    result, _ := service.CalculateVat("prod1", 1000)
    
    // Should use 0.5, not 0.1: 1000 * 1.5 = 1500
    assert.Equal(t, 1500.0, result)
}
```

## Troubleshooting

### Common Errors and Solutions

#### Error: "mock: Unexpected Method Call"

**Cause**: Mock received a method call it wasn't configured for.

**Solution**: Make sure you set up expectations for all method calls:

```go
// ❌ Wrong - no expectation set
mockRepo := new(MockProductRepository)
result, _ := mockRepo.GetProduct("prod1") // Panic!

// ✅ Correct - expectation set
mockRepo := new(MockProductRepository)
mockRepo.On("GetProduct", "prod1").Return(productDTO, nil)
result, _ := mockRepo.GetProduct("prod1") // Works!
```

#### Error: "assert: Not equal"

**Cause**: Your calculation is wrong, or your expected value is wrong.

**Solution**: 
1. Check the math in your test
2. Check the business logic in the service
3. Use assertion messages:

```go
assert.Equal(t, 1100.0, result, "Expected 1000 * 1.1 = 1100")
```

#### Error: "FAIL: 0 out of 1 expectation(s) were met"

**Cause**: You set up a mock expectation but the method was never called.

**Solution**: Check your test logic. Maybe the code has an early return?

```go
// If product is inactive, GetVat is never called!
if !productDTO.IsActive {
    return 0.0, nil // Early return - GetVat won't be called
}
```

### Debugging Tips

1. **Use t.Logf()** to see what values you're getting:
   ```go
   t.Logf("Result: %v", result)
   assert.Equal(t, 1100.0, result)
   ```

2. **Use descriptive assertion messages**:
   ```go
   assert.Equal(t, expected, actual, 
       "VAT calculation failed: expected %v but got %v", expected, actual)
   ```

3. **Run one test at a time**:
   ```bash
   go test -v -run TestCalculateVatForActiveProduct ./service
   ```

4. **Check mock expectations** - are you expecting the right calls?

## Practice Exercises

Try these exercises to deepen your understanding:

### Exercise 1: Add a Test for Zero Price
Write a test for when the price is 0. What should happen?

### Exercise 2: Add a Test for Negative Price
What should happen if someone passes a negative price? Should we allow it?

### Exercise 3: Test with Multiple Exclusive Categories
Create a test with a product in category '46' (also exclusive).

### Exercise 4: Add More Assertion Messages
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

- [Go Testing Package](https://pkg.go.dev/testing)
- [Testify Documentation](https://github.com/stretchr/testify)
- [Table-Driven Tests in Go](https://dave.cheney.net/2019/05/07/prefer-table-driven-tests)
- [Test Doubles (Mocks, Stubs, Fakes)](https://martinfowler.com/bliki/TestDouble.html)
- [Effective Go - Testing](https://go.dev/doc/effective_go#testing)

## 📄 License

MIT
