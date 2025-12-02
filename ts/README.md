# Unit Testing Introduction - TypeScript with Jest

A comprehensive guide to unit testing in TypeScript using Jest, demonstrating best practices, mocking, type safety, and test-driven development principles.

## �� What You'll Learn

- ✅ Writing effective unit tests with Jest and TypeScript
- ✅ Leveraging TypeScript's type safety in tests
- ✅ Mocking dependencies with Jest's built-in mocking and TypeScript types
- ✅ Using test.each for parameterized tests (Jest's data providers)
- ✅ Test isolation and the AAA pattern (Arrange-Act-Assert)
- ✅ Testing business logic with multiple conditions
- ✅ Modern TypeScript testing practices

## 🚀 Quick Start

```shell
git clone git@github.com:harryosmar/unit-test-intro.git

cd unit-test-intro/ts

# Install dependencies
npm install

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Build TypeScript
npm run build
```

## 📖 Understanding the Example

This project demonstrates unit testing through a **VAT (Value Added Tax) calculation service** with full TypeScript type safety. The example covers:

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

### 1. **Type-Safe Mocking with Jest**
TypeScript provides compile-time type checking for mocks:

```typescript
// Create typed mock with jest.Mocked<T>
const mockVatConfigRepo: jest.Mocked<VatConfigRepository> = {
  getVat: jest.fn().mockResolvedValue(0.1)
};

const mockProductRepo: jest.Mocked<ProductRepository> = {
  getProduct: jest.fn().mockResolvedValue(productDTO)
};

// TypeScript ensures type safety
expect(mockProductRepo.getProduct).toHaveBeenCalledWith('prod1');
```

**Why TypeScript + Jest?** 
- **Type safety** - Catch errors at compile time
- **IntelliSense** - Better IDE autocomplete
- **Refactoring** - Rename/change types safely
- **Documentation** - Types serve as documentation

### 2. **Parameterized Tests with test.each and Types**
```typescript
interface TestCase {
  name: string;
  price: number;
  vat: number;
  expectedTotal: number;
  isActive: boolean;
  category: string;
  exclusiveCategories: string[];
  exclusiveVat: number;
}

const testCases: TestCase[] = [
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
  // TypeScript knows the type of tc
});
```

**Benefits:**
- Type-safe test data
- IDE autocomplete for test cases
- Compile-time validation
- Clear documentation

### 3. **AAA Pattern with TypeScript**
Every test follows this structure:

```typescript
test('example test', async () => {
  // ARRANGE: Set up test data and mocks with types
  const productDTO: ProductDTO = new ProductDTO('prod1', true, 'category1');
  const mockRepo: jest.Mocked<ProductRepository> = {
    getProduct: jest.fn().mockResolvedValue(productDTO)
  };
  
  // ACT: Execute the method under test
  const result: number = await service.calculateVat('prod1', 1000);
  
  // ASSERT: Verify the result
  expect(result).toBe(1100.0);
});
```

## 📝 Test Cases Explained

### Test 1: Standard VAT Applied
```typescript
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
```typescript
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
```typescript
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
1. **Use TypeScript interfaces for test data**
   - Provides type safety and documentation
   
2. **Use jest.Mocked<T> for typed mocks**
   - Ensures mocks match interface signatures

3. **Use descriptive test names**
   - `'inactive product in exclusive category returns zero'`

4. **Leverage TypeScript's type system**
   - Catch errors at compile time, not runtime

5. **Use async/await with proper typing**
   - Makes asynchronous tests readable and type-safe

### ❌ DON'Ts
1. **Don't use `any` type**
   - Defeats the purpose of TypeScript
   
2. **Don't skip type annotations in tests**
   - Types serve as documentation

3. **Don't ignore TypeScript errors**
   - They usually indicate real problems

4. **Don't test library code**
   - Focus on your business logic

## 🔧 Running Tests

### Run all tests
```shell
npm test
```

### Run tests in watch mode
```shell
npm run test:watch
```

### Run tests with coverage
```shell
npm run test:coverage
```

### Run tests with verbose output
```shell
npm run test:verbose
```

### Run specific test file
```shell
npm test -- ReportVatService.test.ts
```

### Build TypeScript
```shell
npm run build
```

## 📊 Understanding Test Output

```
 PASS  src/service/ReportVatService.test.ts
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
    ✓ TypeScript ensures type safety (2 ms)

Test Suites: 1 passed, 1 total
Tests:       10 passed, 10 total
Snapshots:   0 total
Time:        1.234 s
```

## ��️ Project Structure

```
ts/
├── src/
│   ├── dto/
│   │   └── ProductDTO.ts              # Data Transfer Object
│   ├── repository/
│   │   ├── ProductRepository.ts       # Interface
│   │   └── VatConfigRepository.ts     # Interface
│   └── service/
│       ├── ReportVatService.ts        # Business logic
│       └── ReportVatService.test.ts   # Unit tests
├── .gitignore                          # Git ignore file
├── jest.config.js                      # Jest configuration
├── tsconfig.json                       # TypeScript configuration
├── package.json                        # Dependencies and scripts
└── README.md                           # This file
```

## 🎓 Key Takeaways

1. **TypeScript adds type safety to tests**
2. **jest.Mocked<T> ensures mocks match interfaces**
3. **Interfaces define clear contracts**
4. **Type errors are caught at compile time**
5. **Tests serve as executable documentation**
6. **test.each works great with TypeScript types**

## 🔗 TypeScript Benefits in Testing

### Compile-Time Safety
```typescript
// ✅ TypeScript catches this at compile time
service.calculateVat(123, 1000);  // Error: productId must be string
service.calculateVat('prod1', "1000");  // Error: price must be number

// ✅ TypeScript ensures return type
const result: number = await service.calculateVat('prod1', 1000);
```

### Interface Contracts
```typescript
// Interface defines the contract
interface ProductRepository {
  getProduct(productId: string): Promise<ProductDTO>;
}

// Mock must match the interface
const mockRepo: jest.Mocked<ProductRepository> = {
  getProduct: jest.fn() // TypeScript ensures correct signature
};
```

### Refactoring Safety
```typescript
// Change interface method signature
interface ProductRepository {
  getProduct(productId: string, includeInactive: boolean): Promise<ProductDTO>;
}

// TypeScript immediately shows all places that need updating
// Both production code AND tests
```

---

# 📚 Beginner's Guide to Unit Testing with TypeScript

## What is Unit Testing?

**Unit testing** means testing individual pieces (units) of code in isolation. Think of it like testing each part of a car separately before assembling it.

### Why Unit Test with TypeScript?

✅ **Catch bugs early** - Find problems at compile time AND runtime  
✅ **Type safety** - Compiler ensures tests match production code  
✅ **Safe refactoring** - Change code confidently  
✅ **Better IDE support** - Autocomplete and inline documentation  
✅ **Self-documenting** - Types explain what code does  

### Unit Test vs Integration Test

| Unit Test | Integration Test |
|-----------|------------------|
| Tests one function/class | Tests multiple components together |
| Uses mocks for dependencies | Uses real dependencies |
| Very fast (milliseconds) | Slower (may hit database/API) |
| No external systems needed | Requires database, network, etc. |
| Type-checked at compile time | May have runtime type issues |

## Understanding TypeScript Mocks

### What is a Typed Mock?

A **typed mock** is a fake object that TypeScript ensures matches the real interface:

```typescript
// Define interface
interface ProductRepository {
  getProduct(productId: string): Promise<ProductDTO>;
}

// Create typed mock - TypeScript ensures it matches
const mockRepo: jest.Mocked<ProductRepository> = {
  getProduct: jest.fn().mockResolvedValue(productDTO)
};

// TypeScript catches errors
mockRepo.getProduct(123); // Error: must be string
mockRepo.getProduct(); // Error: missing required parameter
```

### Why Use Typed Mocks?

1. **Compile-time safety** - Errors caught before running tests
2. **Refactoring confidence** - Change interface, TypeScript shows what breaks
3. **IDE support** - Autocomplete shows available methods
4. **Documentation** - Types explain what mock should do

## Common Testing Patterns with TypeScript

### Pattern 1: Type-Safe Test Data

```typescript
interface TestCase {
  name: string;
  input: number;
  expected: number;
}

const testCases: TestCase[] = [
  { name: 'double 5', input: 5, expected: 10 },
  { name: 'double 0', input: 0, expected: 0 },
  // TypeScript ensures all fields are present and correct type
];

test.each(testCases)('$name', ({ input, expected }) => {
  const result = double(input);
  expect(result).toBe(expected);
});
```

### Pattern 2: Testing with Interfaces

```typescript
test('calculate VAT for active product', async () => {
  // Given: Typed product and mocks
  const productDTO: ProductDTO = new ProductDTO('prod1', true, 'standard');
  
  const mockProductRepo: jest.Mocked<ProductRepository> = {
    getProduct: jest.fn().mockResolvedValue(productDTO)
  };
  
  const mockVatRepo: jest.Mocked<VatConfigRepository> = {
    getVat: jest.fn().mockResolvedValue(0.1)
  };
  
  const service = new ReportVatService(mockVatRepo, mockProductRepo, [], 0.5);
  
  // When
  const result: number = await service.calculateVat('prod1', 1000);
  
  // Then
  expect(result).toBe(1100.0);
});
```

### Pattern 3: Testing Error Handling

```typescript
test('product not found throws error', async () => {
  const mockProductRepo: jest.Mocked<ProductRepository> = {
    getProduct: jest.fn().mockRejectedValue(new Error('Product not found'))
  };
  
  const mockVatRepo: jest.Mocked<VatConfigRepository> = {
    getVat: jest.fn()
  };
  
  const service = new ReportVatService(mockVatRepo, mockProductRepo, [], 0.5);
  
  // TypeScript knows this returns Promise<number>
  await expect(service.calculateVat('prod1', 1000))
    .rejects
    .toThrow('Product not found');
});
```

## Troubleshooting

### Common TypeScript + Jest Errors

#### Error: "Cannot find name 'describe'"

**Cause**: Missing Jest type definitions.

**Solution**: 
```shell
npm install --save-dev @types/jest
```

#### Error: "Type 'X' is not assignable to type 'Y'"

**Cause**: Mock doesn't match interface.

**Solution**: Use `jest.Mocked<T>` and ensure all methods are mocked:
```typescript
const mockRepo: jest.Mocked<ProductRepository> = {
  getProduct: jest.fn() // Must implement all interface methods
};
```

#### Error: "Property 'X' does not exist on type 'Y'"

**Cause**: Typo or wrong interface.

**Solution**: Use IDE autocomplete or check interface definition.

## Practice Exercises

### Exercise 1: Add Type-Safe Test for Zero Price
Write a test for when the price is 0, with proper TypeScript types.

### Exercise 2: Create a New Interface
Add a `DiscountRepository` interface and mock it in tests.

### Exercise 3: Use Generics
Create a generic `Repository<T>` interface and use it in tests.

### Exercise 4: Test Type Guards
Write tests for TypeScript type guard functions.

## Next Steps

Once you're comfortable with these tests:

1. **Explore advanced TypeScript features** - Generics, utility types
2. **Write tests first** (Test-Driven Development)
3. **Learn about test coverage** with TypeScript
4. **Practice type-safe mocking** patterns

## FIRST Principles

**Remember**: Good tests are:
- **F**ast - Run quickly
- **I**solated - Don't depend on each other
- **R**epeatable - Same result every time
- **S**elf-validating - Pass or fail, no manual checking
- **T**imely - Written at the right time (ideally before the code)

## 🔗 Further Reading

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [ts-jest Documentation](https://kulshekhar.github.io/ts-jest/)
- [TypeScript Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)

## 📄 License

MIT
