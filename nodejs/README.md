# Unit Testing Introduction - Node.js with Jest

A comprehensive guide to unit testing in Node.js using Jest, demonstrating best practices, mocking, and test-driven development principles.

## 📚 What You'll Learn

- ✅ Writing effective unit tests with Jest
- ✅ Mocking dependencies with Jest's built-in mocking
- ✅ Using test.each for parameterized tests (Jest's data providers)
- ✅ Test isolation and the AAA pattern (Arrange-Act-Assert)
- ✅ Testing business logic with multiple conditions
- ✅ Modern JavaScript testing practices (without TypeScript)

## 🚀 Quick Start

```shell
git clone git@github.com:harryosmar/unit-test-intro.git

cd unit-test-intro/nodejs

# Install dependencies
npm install

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run tests with verbose output
npm run test:verbose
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

### 1. **Mocking Dependencies with Jest**
Jest provides built-in mocking without additional libraries:

```javascript
// Create mock object with jest.fn()
const mockVatConfigRepo = {
  getVat: jest.fn().mockResolvedValue(0.1)
};

const mockProductRepo = {
  getProduct: jest.fn().mockResolvedValue(productDTO)
};

// Verify mock was called
expect(mockProductRepo.getProduct).toHaveBeenCalledWith('prod1');
expect(mockProductRepo.getProduct).toHaveBeenCalledTimes(1);
```

**Why mock?** 
- Tests run fast (no database/API calls)
- Tests are isolated (don't depend on external systems)
- We control the test data exactly

### 2. **Parameterized Tests with test.each**
Jest's `test.each` allows testing multiple scenarios with one test function:

```javascript
const testCases = [
  {
    name: 'standard VAT applied',
    price: 10000,
    vat: 0.1,
    expectedTotal: 11000.0,
    // ... more fields
  },
  // More test cases...
];

test.each(testCases)('$name', async (tc) => {
  // Test logic runs for each test case
});
```

**Benefits:**
- Reduce code duplication
- Test edge cases systematically
- Clear documentation of expected behavior
- Each test case runs independently

### 3. **AAA Pattern (Arrange-Act-Assert)**
Every test follows this structure:

```javascript
test('example test', async () => {
  // ARRANGE: Set up test data and mocks
  const productDTO = new ProductDTO('prod1', true, 'category1');
  const mockRepo = {
    getProduct: jest.fn().mockResolvedValue(productDTO)
  };
  
  // ACT: Execute the method under test
  const result = await service.calculateVat('prod1', 1000);
  
  // ASSERT: Verify the result
  expect(result).toBe(1100.0);
});
```

## 📝 Test Cases Explained

### Test 1: Standard VAT Applied
```javascript
{
  name: 'standard VAT applied',
  price: 10000,
  vat: 0.1,              // 10% VAT
  expectedTotal: 11000.0, // 10000 * 1.1
  isActive: true,
  category: '1',
  exclusiveCategories: []
}
```
**What it tests:** Basic VAT calculation for active products

### Test 2: Inactive Product Returns Zero
```javascript
{
  name: 'inactive product returns zero',
  price: 10000,
  vat: 0.1,
  expectedTotal: 0.0,     // Always 0 for inactive
  isActive: false,        // Product not available
  category: '3',
  exclusiveCategories: []
}
```
**What it tests:** Business rule - don't charge for unavailable products

### Test 3: Exclusive Category Override
```javascript
{
  name: 'exclusive category applies 0.5 VAT',
  price: 1500,
  vat: 0.2,               // Standard VAT ignored
  expectedTotal: 2250.0,  // 1500 * 1.5 (uses 0.5 exclusive rate)
  isActive: true,
  category: '45',
  exclusiveCategories: ['45', '46']
}
```
**What it tests:** Special categories override standard VAT configuration

## 🎯 Best Practices Demonstrated

### ✅ DO's
1. **Test behavior, not implementation**
   - Focus on what the method returns, not how it does it
   
2. **Use descriptive test names**
   - `'inactive product in exclusive category returns zero'`
   - Clearly states what scenario is being tested

3. **One assertion concept per test**
   - Each test verifies one specific behavior

4. **Mock external dependencies**
   - Database repositories are mocked
   - Tests don't need a real database

5. **Use async/await**
   - Makes asynchronous tests readable

### ❌ DON'Ts
1. **Don't test library code**
   - Don't test that Node.js features work
   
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
npm test
```

### Run tests in watch mode (auto-rerun on file changes)
```shell
npm run test:watch
```

### Run tests with coverage report
```shell
npm run test:coverage
```

### Run tests with verbose output
```shell
npm run test:verbose
```

### Run specific test file
```shell
npm test -- ReportVatService.test.js
```

### Run specific test by name
```shell
npm test -- -t "exclusive category"
```

## 📊 Understanding Test Output

```
 PASS  src/service/ReportVatService.test.js
  ReportVatService
    calculateVat with various scenarios
      ✓ standard VAT applied (5 ms)
      ✓ zero VAT (2 ms)
      ✓ inactive product returns zero (2 ms)
      ✓ inactive product with zero VAT returns zero (1 ms)
      ✓ exclusive category applies 0.5 VAT (2 ms)
    ✓ exclusive category overrides standard VAT (3 ms)
    ✓ inactive product in exclusive category returns zero (2 ms)
    ✓ custom exclusive category VAT rate (2 ms)
    ✓ product not found throws error (3 ms)

Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
Snapshots:   0 total
Time:        1.234 s
```

## 🏗️ Project Structure

```
nodejs/
├── src/
│   ├── dto/
│   │   └── ProductDTO.js              # Data Transfer Object
│   ├── repository/
│   │   ├── ProductRepository.js       # Interface (base class)
│   │   └── VatConfigRepository.js     # Interface (base class)
│   └── service/
│       ├── ReportVatService.js        # Business logic (what we test)
│       └── ReportVatService.test.js   # Unit tests
├── .gitignore                          # Git ignore file
├── jest.config.js                      # Jest configuration
├── package.json                        # Dependencies and scripts
└── README.md                           # This file
```

## 🎓 Key Takeaways

1. **Unit tests verify business logic in isolation**
2. **Mocks replace external dependencies** (databases, APIs, etc.)
3. **test.each helps test multiple scenarios efficiently**
4. **Good tests are fast, isolated, and repeatable**
5. **Test names should describe the scenario being tested**
6. **Jest provides everything you need** - no additional mocking libraries required

---

# 📚 Beginner's Guide to Unit Testing in Node.js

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
| Tests one function/class | Tests multiple components together |
| Uses mocks for dependencies | Uses real dependencies |
| Very fast (milliseconds) | Slower (may hit database/API) |
| No external systems needed | Requires database, network, etc. |

## Understanding Mocks in Detail

### What is a Mock?

A **mock** is a fake object that replaces a real dependency. It's like a stunt double in movies.

```javascript
// ❌ Without mocks - tests would need a real database
const realRepo = new ProductRepositoryMySQL(dbConnection);
const product = await realRepo.getProduct('prod1'); // Hits actual database!

// ✅ With mocks - no database needed
const mockRepo = {
  getProduct: jest.fn().mockResolvedValue(fakeProduct) // Returns fake data
};
```

### Why Use Mocks?

1. **Speed** - No waiting for database/API calls
2. **Control** - You decide exactly what data is returned
3. **Isolation** - Test only YOUR code, not the database
4. **Reliability** - Tests don't fail because database is down

### Jest Mocking Examples

```javascript
// Create a simple mock function
const mockFn = jest.fn();

// Mock with return value
const mockFn = jest.fn().mockReturnValue(42);

// Mock with resolved promise (for async functions)
const mockFn = jest.fn().mockResolvedValue(data);

// Mock with rejected promise (for error testing)
const mockFn = jest.fn().mockRejectedValue(new Error('Failed'));

// Verify mock was called
expect(mockFn).toHaveBeenCalled();
expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2');
expect(mockFn).toHaveBeenCalledTimes(1);

// Verify mock was NOT called
expect(mockFn).not.toHaveBeenCalled();
```

## Reading the Tests

### Test Naming Convention

Our tests use descriptive names that explain the scenario:

```javascript
test('inactive product in exclusive category returns zero', async () => {
  // Test logic
});
```

This reads like: "Test that inactive product in exclusive category returns zero"

### Understanding test.each

`test.each` is Jest's way to run the same test with different inputs:

```javascript
const testCases = [
  { name: 'scenario 1', input: 1, expected: 2 },
  { name: 'scenario 2', input: 2, expected: 4 },
  { name: 'scenario 3', input: 3, expected: 6 }
];

test.each(testCases)('$name', ({ input, expected }) => {
  const result = double(input);
  expect(result).toBe(expected);
});
```

**Result**: One test function, but runs 3 times with different data!

## Common Testing Patterns

### Pattern 1: Testing Happy Path

The "happy path" is when everything works normally:

```javascript
test('calculate VAT for active product', async () => {
  // Given: An active product with 10% VAT
  const productDTO = new ProductDTO('prod1', true, 'standard');
  const mockProductRepo = {
    getProduct: jest.fn().mockResolvedValue(productDTO)
  };
  const mockVatRepo = {
    getVat: jest.fn().mockResolvedValue(0.1)
  };
  
  const service = new ReportVatService(mockVatRepo, mockProductRepo, [], 0.5);
  
  // When: We calculate VAT for 1000
  const result = await service.calculateVat('prod1', 1000);
  
  // Then: Result should be 1100 (1000 + 10%)
  expect(result).toBe(1100.0);
});
```

### Pattern 2: Testing Edge Cases

Edge cases are unusual or boundary conditions:

```javascript
test('calculate VAT for inactive product', async () => {
  // Given: An INACTIVE product
  const productDTO = new ProductDTO('prod1', false, 'standard');
  const mockProductRepo = {
    getProduct: jest.fn().mockResolvedValue(productDTO)
  };
  const mockVatRepo = {
    getVat: jest.fn()
  };
  
  const service = new ReportVatService(mockVatRepo, mockProductRepo, [], 0.5);
  
  // When: We try to calculate VAT
  const result = await service.calculateVat('prod1', 1000);
  
  // Then: Should return 0 (don't charge for unavailable products)
  expect(result).toBe(0.0);
  
  // Verify getVat was NOT called
  expect(mockVatRepo.getVat).not.toHaveBeenCalled();
});
```

### Pattern 3: Testing Error Handling

```javascript
test('product not found throws error', async () => {
  // Given: Repository that throws error
  const mockProductRepo = {
    getProduct: jest.fn().mockRejectedValue(new Error('Product not found'))
  };
  const mockVatRepo = {
    getVat: jest.fn()
  };
  
  const service = new ReportVatService(mockVatRepo, mockProductRepo, [], 0.5);
  
  // When/Then: Should throw error
  await expect(service.calculateVat('prod1', 1000))
    .rejects
    .toThrow('Product not found');
});
```

## Troubleshooting

### Common Errors and Solutions

#### Error: "Cannot find module"

**Cause**: Missing dependency or wrong import path.

**Solution**: 
```shell
npm install
```

#### Error: "expect(received).toBe(expected)"

**Cause**: Your calculation is wrong, or your expected value is wrong.

**Solution**: 
1. Check the math in your test
2. Check the business logic in the service
3. Use console.log to debug:

```javascript
console.log('Result:', result);
expect(result).toBe(1100.0);
```

#### Error: "Expected mock function to have been called"

**Cause**: Mock expected to be called but wasn't.

**Solution**: Check your test logic. Maybe the code has an early return?

```javascript
// If product is inactive, getVat is never called!
if (!productDTO.isActive) {
  return 0; // Early return - getVat won't be called
}
```

### Debugging Tips

1. **Use console.log()** to see what values you're getting
2. **Use test.only()** to run one test at a time:
   ```javascript
   test.only('this test only', () => {
     // Only this test will run
   });
   ```

3. **Use describe.only()** to run one test suite:
   ```javascript
   describe.only('this suite only', () => {
     // Only tests in this suite will run
   });
   ```

4. **Check mock calls** with `mockFn.mock.calls`:
   ```javascript
   console.log(mockRepo.getProduct.mock.calls);
   ```

## Practice Exercises

Try these exercises to deepen your understanding:

### Exercise 1: Add a Test for Zero Price
Write a test for when the price is 0. What should happen?

### Exercise 2: Add a Test for Negative Price
What should happen if someone passes a negative price? Should we allow it?

### Exercise 3: Test with Multiple Exclusive Categories
Create a test with a product in category '46' (also exclusive).

### Exercise 4: Add More Assertions
Go through existing tests and add more specific assertions.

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

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Jest Mocking](https://jestjs.io/docs/mock-functions)
- [Test-Driven Development](https://www.amazon.com/Test-Driven-Development-Kent-Beck/dp/0321146530)
- [JavaScript Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)

## 📄 License

MIT
