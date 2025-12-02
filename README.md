# Unit Testing Introduction - Multi-Language Guide

A comprehensive guide to unit testing for beginners, demonstrating best practices across multiple programming languages (PHP, Go, Node.js, and TypeScript).

## �� What is Unit Testing?

**Unit testing** is a software testing method where individual units or components of code are tested in isolation from the rest of the application. Think of it like testing each part of a car (engine, brakes, steering) separately before assembling the complete vehicle.

### Why Unit Test?

✅ **Catch bugs early** - Find problems before they reach production  
✅ **Safe refactoring** - Change code confidently knowing tests will catch breaks  
✅ **Living documentation** - Tests show how code should be used  
✅ **Better design** - Testable code is usually better structured  
✅ **Faster debugging** - Pinpoint exactly where problems occur  
✅ **Regression prevention** - Ensure old bugs don't come back  

## 🔺 The Testing Pyramid

The testing pyramid is a concept that shows the ideal distribution of different types of tests:

```
        /\
       /  \
      / UI \         ← Few (Slow, Expensive, Brittle)
     /------\
    /        \
   /   API    \      ← Some (Medium Speed & Cost)
  /------------\
 /              \
/   Unit Tests   \   ← Many (Fast, Cheap, Stable)
------------------
```

### Test Types Explained

| Test Type | What It Tests | Speed | Cost | Quantity |
|-----------|--------------|-------|------|----------|
| **Unit Tests** | Individual functions/classes in isolation | Very Fast (ms) | Low | Many (70%) |
| **Integration Tests** | Multiple components working together | Medium (seconds) | Medium | Some (20%) |
| **E2E/UI Tests** | Complete user workflows | Slow (minutes) | High | Few (10%) |

### Why Unit Tests Form the Base?

1. **Fast Feedback** - Run in milliseconds, can run on every code change
2. **Pinpoint Issues** - Immediately know which function is broken
3. **Easy to Write** - Test one thing at a time
4. **Stable** - Don't depend on external systems
5. **Cheap to Maintain** - Simple to update when code changes

## 🎯 Unit Tests vs Integration Tests

### Unit Tests

**Purpose**: Test individual components in complete isolation

**Characteristics**:
- ✅ Use mocks/stubs for all dependencies
- ✅ Test one function/class at a time
- ✅ No database, network, or file system access
- ✅ Run in milliseconds
- ✅ Deterministic (same result every time)

**Example**:
```javascript
// Unit Test - Mock the database
test('calculate VAT for active product', () => {
  const mockDatabase = {
    getProduct: jest.fn().mockReturnValue({ isActive: true })
  };
  
  const service = new VatService(mockDatabase);
  const result = service.calculateVat('prod1', 1000);
  
  expect(result).toBe(1100); // 10% VAT
});
```

### Integration Tests

**Purpose**: Test how multiple components work together

**Characteristics**:
- ✅ Use real dependencies (or some real, some mocked)
- ✅ Test multiple components interacting
- ✅ May use real database, APIs, etc.
- ✅ Run in seconds/minutes
- ✅ May require setup/teardown

**Example**:
```javascript
// Integration Test - Use real database
test('save and retrieve product from database', async () => {
  const database = new RealDatabase();
  const repository = new ProductRepository(database);
  
  await repository.save({ id: 'prod1', name: 'Widget' });
  const product = await repository.findById('prod1');
  
  expect(product.name).toBe('Widget');
  
  await database.cleanup(); // Teardown
});
```

### When to Use Mocks

**Use Mocks in Unit Tests** ✅
- External APIs (payment gateways, email services)
- Databases
- File systems
- Network calls
- Time-dependent functions (Date.now(), timers)
- Random number generators
- Third-party libraries

**Don't Mock in Integration Tests** ❌
- The components you're testing together
- Simple data structures
- Pure functions
- Your own domain objects

## 🧪 Test-Driven Development (TDD)

TDD is a development approach where you write tests BEFORE writing the production code.

### The TDD Cycle: Red-Green-Refactor

```
1. 🔴 RED: Write a failing test
         ↓
2. 🟢 GREEN: Write minimal code to make it pass
         ↓
3. 🔵 REFACTOR: Improve the code while keeping tests green
         ↓
    (Repeat)
```

### TDD Example

#### Step 1: 🔴 RED - Write a failing test

```javascript
test('calculate VAT adds 10% to price', () => {
  const service = new VatService();
  const result = service.calculateVat(1000, 0.1);
  
  expect(result).toBe(1100);
});

// Run test → FAILS (VatService doesn't exist yet)
```

#### Step 2: 🟢 GREEN - Write minimal code to pass

```javascript
class VatService {
  calculateVat(price, vatRate) {
    return price * (1 + vatRate);
  }
}

// Run test → PASSES
```

#### Step 3: 🔵 REFACTOR - Improve the code

```javascript
class VatService {
  calculateVat(price, vatRate) {
    // Add validation
    if (price < 0) throw new Error('Price cannot be negative');
    if (vatRate < 0 || vatRate > 1) throw new Error('Invalid VAT rate');
    
    return price * (1 + vatRate);
  }
}

// Run test → STILL PASSES
// Add more tests for edge cases
```

### Benefits of TDD

✅ **Better design** - Forces you to think about API before implementation  
✅ **Complete coverage** - Every line has a test  
✅ **Confidence** - Know your code works from the start  
✅ **Less debugging** - Catch issues immediately  
✅ **Documentation** - Tests show how to use the code  

## 📋 The AAA Pattern

The **AAA Pattern** (Arrange-Act-Assert) is a standard way to structure test cases for clarity and consistency.

### Structure

```javascript
test('descriptive test name', () => {
  // ARRANGE: Set up test data and dependencies
  const input = 1000;
  const vatRate = 0.1;
  const mockRepo = createMock();
  const service = new VatService(mockRepo);
  
  // ACT: Execute the function being tested
  const result = service.calculateVat(input, vatRate);
  
  // ASSERT: Verify the result
  expect(result).toBe(1100);
});
```

### Why AAA?

✅ **Readable** - Clear separation of concerns  
✅ **Maintainable** - Easy to understand and modify  
✅ **Consistent** - Same pattern across all tests  
✅ **Debuggable** - Easy to see what's being tested  

### AAA in Different Languages

**PHP (PHPUnit)**:
```php
public function testCalculateVat(): void
{
    // Arrange
    $service = new VatService();
    $price = 1000;
    
    // Act
    $result = $service->calculateVat($price, 0.1);
    
    // Assert
    $this->assertEquals(1100, $result);
}
```

**Go**:
```go
func TestCalculateVat(t *testing.T) {
    // Arrange
    service := NewVatService()
    price := 1000
    
    // Act
    result := service.CalculateVat(price, 0.1)
    
    // Assert
    assert.Equal(t, 1100.0, result)
}
```

**TypeScript/JavaScript (Jest)**:
```typescript
test('calculate VAT', () => {
    // Arrange
    const service = new VatService();
    const price = 1000;
    
    // Act
    const result = service.calculateVat(price, 0.1);
    
    // Assert
    expect(result).toBe(1100);
});
```

## 🎯 Unit Testing Best Practices

### ✅ DO's

1. **Test One Thing Per Test**
   ```javascript
   // ✅ Good - Tests one behavior
   test('inactive product returns zero', () => {
     const product = { isActive: false };
     expect(calculatePrice(product)).toBe(0);
   });
   ```

2. **Use Descriptive Test Names**
   ```javascript
   // ✅ Good - Clear what's being tested
   test('calculateVat returns zero for inactive products', () => { });
   
   // ❌ Bad - Unclear
   test('test1', () => { });
   ```

3. **Keep Tests Independent**
   ```javascript
   // ✅ Good - Each test sets up its own data
   test('test A', () => {
     const data = setupTestData();
     // test logic
   });
   
   test('test B', () => {
     const data = setupTestData();
     // test logic
   });
   ```

4. **Test Behavior, Not Implementation**
   ```javascript
   // ✅ Good - Tests what the function does
   test('user can login with valid credentials', () => {
     const result = login('user', 'pass');
     expect(result.isAuthenticated).toBe(true);
   });
   
   // ❌ Bad - Tests how it's implemented
   test('login calls database.query', () => {
     login('user', 'pass');
     expect(database.query).toHaveBeenCalled();
   });
   ```

5. **Use the AAA Pattern**
   - Always structure tests as Arrange-Act-Assert
   - Makes tests readable and maintainable

6. **Test Edge Cases**
   ```javascript
   test('handles zero price', () => { });
   test('handles negative price', () => { });
   test('handles null input', () => { });
   test('handles empty string', () => { });
   ```

7. **Use Test Data Builders/Factories**
   ```javascript
   function createTestProduct(overrides = {}) {
     return {
       id: 'prod1',
       name: 'Widget',
       price: 100,
       isActive: true,
       ...overrides
     };
   }
   
   test('example', () => {
     const product = createTestProduct({ price: 200 });
   });
   ```

### ❌ DON'Ts

1. **Don't Test Framework/Library Code**
   ```javascript
   // ❌ Bad - Testing JavaScript's array methods
   test('array push adds element', () => {
     const arr = [];
     arr.push(1);
     expect(arr.length).toBe(1);
   });
   ```

2. **Don't Make Tests Depend on Each Other**
   ```javascript
   // ❌ Bad - Test B depends on Test A
   let sharedData;
   
   test('A: create data', () => {
     sharedData = createData();
   });
   
   test('B: use data', () => {
     expect(sharedData).toBeDefined(); // Fails if A doesn't run first
   });
   ```

3. **Don't Use Real External Dependencies**
   ```javascript
   // ❌ Bad - Calls real API
   test('fetch user data', async () => {
     const data = await fetch('https://api.example.com/users/1');
     expect(data.name).toBe('John');
   });
   
   // ✅ Good - Mocks the API
   test('fetch user data', async () => {
     mockFetch.mockResolvedValue({ name: 'John' });
     const data = await fetchUser(1);
     expect(data.name).toBe('John');
   });
   ```

4. **Don't Ignore Failing Tests**
   ```javascript
   // ❌ Bad - Skipping broken tests
   test.skip('this test is broken', () => { });
   
   // ✅ Good - Fix or remove the test
   ```

5. **Don't Test Private Methods Directly**
   ```javascript
   // ❌ Bad - Testing private implementation
   test('_privateHelper does X', () => { });
   
   // ✅ Good - Test through public API
   test('publicMethod uses helper correctly', () => { });
   ```

## 🔧 Mocking Best Practices

### When to Mock

✅ **Mock external dependencies**:
- Databases
- APIs
- File systems
- Network calls
- Email services
- Payment gateways

✅ **Mock slow operations**:
- Complex calculations
- Large data processing
- Time-consuming operations

✅ **Mock non-deterministic behavior**:
- Random number generators
- Current time/date
- External system responses

### How to Mock Effectively

1. **Mock at the Boundary**
   ```javascript
   // ✅ Good - Mock the repository interface
   const mockRepo = {
     findUser: jest.fn().mockResolvedValue(user)
   };
   const service = new UserService(mockRepo);
   ```

2. **Verify Mock Interactions**
   ```javascript
   test('service calls repository', () => {
     const mockRepo = { save: jest.fn() };
     const service = new Service(mockRepo);
     
     service.createUser({ name: 'John' });
     
     expect(mockRepo.save).toHaveBeenCalledWith({ name: 'John' });
     expect(mockRepo.save).toHaveBeenCalledTimes(1);
   });
   ```

3. **Don't Over-Mock**
   ```javascript
   // ❌ Bad - Mocking simple objects
   const mockUser = {
     getName: jest.fn().mockReturnValue('John')
   };
   
   // ✅ Good - Use real objects for simple data
   const user = { name: 'John' };
   ```

## 📊 FIRST Principles

Good unit tests follow the **FIRST** principles:

### **F**ast
- Tests should run in milliseconds
- Use mocks to avoid slow operations
- Run tests frequently during development

### **I**solated
- Tests don't depend on each other
- Each test can run independently
- Tests don't share state

### **R**epeatable
- Same result every time
- No dependency on external factors
- Deterministic behavior

### **S**elf-Validating
- Test passes or fails automatically
- No manual verification needed
- Clear pass/fail criteria

### **T**imely
- Written at the right time
- Ideally before production code (TDD)
- Updated when requirements change

## 🗂️ Language-Specific Implementations

This repository contains the same VAT calculation example implemented in four different languages, each demonstrating language-specific best practices:

### 📘 [PHP - PHPUnit](./php/)
- **Framework**: PHPUnit 12
- **Mocking**: PHPUnit native mocking
- **Features**: Attributes, data providers, strict mode
- **Highlights**: Modern PHP 8 features, type hints

### 🔷 [Go - Testing + Gomock](./go/)
- **Framework**: Go testing package + gomock
- **Mocking**: Auto-generated mocks with mockgen
- **Features**: Table-driven tests, interfaces
- **Highlights**: Type-safe mocks, compile-time checking

### 🟢 [Node.js - Jest](./nodejs/)
- **Framework**: Jest
- **Mocking**: Jest built-in mocking
- **Features**: test.each, async/await
- **Highlights**: No TypeScript, pure JavaScript

### 🔵 [TypeScript - Jest + ts-jest](./ts/)
- **Framework**: Jest + ts-jest
- **Mocking**: Jest with TypeScript types
- **Features**: Type-safe mocks, interfaces
- **Highlights**: Compile-time type checking, IntelliSense

## 🚀 Getting Started

Choose your preferred language and follow the README in that folder:

```bash
# PHP
cd php/
composer install
composer test

# Go
cd go/
go mod download
make mocks
go test ./...

# Node.js
cd nodejs/
npm install
npm test

# TypeScript
cd ts/
npm install
npm test
```

## 📚 What Each Example Demonstrates

All implementations cover the same concepts:

✅ **Business Logic**: VAT calculation with multiple rules  
✅ **Mocking**: Repository interfaces for database access  
✅ **Data Providers**: Testing multiple scenarios efficiently  
✅ **AAA Pattern**: Clear test structure  
✅ **Edge Cases**: Inactive products, exclusive categories  
✅ **Error Handling**: Product not found scenarios  
✅ **Best Practices**: Clean code, descriptive names  
✅ **Documentation**: Comprehensive inline comments  

## 🎓 Learning Path

### For Complete Beginners

1. **Start with concepts** - Read this README thoroughly
2. **Choose a language** - Pick the one you're most comfortable with
3. **Read the language README** - Understand the specific implementation
4. **Run the tests** - See them pass
5. **Break the tests** - Modify code and see them fail
6. **Fix the tests** - Understand the TDD cycle
7. **Add new tests** - Practice writing your own

### For Intermediate Developers

1. **Compare implementations** - See how different languages handle the same problem
2. **Study the mocking** - Understand different mocking approaches
3. **Analyze test patterns** - Learn language-specific idioms
4. **Practice TDD** - Try writing tests first
5. **Explore coverage** - Understand what's tested

### For Advanced Developers

1. **Evaluate trade-offs** - Compare mocking libraries and approaches
2. **Optimize tests** - Make them faster and more maintainable
3. **Teach others** - Use these examples to mentor
4. **Contribute** - Improve the examples

## 🔗 Additional Resources

### Books
- **"Test Driven Development: By Example"** by Kent Beck
- **"Growing Object-Oriented Software, Guided by Tests"** by Steve Freeman & Nat Pryce
- **"The Art of Unit Testing"** by Roy Osherove
- **"Working Effectively with Legacy Code"** by Michael Feathers

### Online Resources
- [Martin Fowler - Mocks Aren't Stubs](https://martinfowler.com/articles/mocksArentStubs.html)
- [Martin Fowler - Test Pyramid](https://martinfowler.com/bliki/TestPyramid.html)
- [JavaScript Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [Google Testing Blog](https://testing.googleblog.com/)

### Framework Documentation
- [PHPUnit Documentation](https://phpunit.de/documentation.html)
- [Go Testing Package](https://pkg.go.dev/testing)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Gomock Documentation](https://github.com/golang/mock)

## 💡 Key Takeaways

1. **Unit tests are the foundation** of a good test suite
2. **TDD helps you write better code** by thinking about design first
3. **Mocks isolate your tests** from external dependencies
4. **AAA pattern makes tests readable** and maintainable
5. **FIRST principles ensure quality** tests
6. **Practice makes perfect** - start small and build up

## 🤝 Contributing

Found an issue or want to improve the examples? Contributions are welcome!

## 📄 License

MIT

---

**Happy Testing! 🎉**

Remember: *"Code without tests is broken by design."* - Jacob Kaplan-Moss
