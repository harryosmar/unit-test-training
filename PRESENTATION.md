# Unit Testing Introduction
## A Beginner's Guide to Writing Better Code

---

## 📋 Agenda

1. What is Unit Testing?
2. Why Unit Test?
3. The Testing Pyramid
4. Unit vs Integration Tests
5. Test-Driven Development (TDD)
6. The AAA Pattern
7. Best Practices
8. Mocking Strategies
9. FIRST Principles
10. Live Examples

---

## 🤔 What is Unit Testing?

### Definition
Testing individual units or components of code **in isolation** from the rest of the application

### Analogy
Like testing each part of a car separately:
- 🔧 Engine
- 🛞 Brakes
- 🎛️ Steering

Before assembling the complete vehicle

---

## ✅ Why Unit Test?

### Key Benefits

| Benefit | Impact |
|---------|--------|
| 🐛 **Catch bugs early** | Find problems before production |
| 🔄 **Safe refactoring** | Change code with confidence |
| 📖 **Living documentation** | Tests show how to use code |
| 🎯 **Better design** | Forces good architecture |
| ⚡ **Faster debugging** | Pinpoint exact issues |
| 🛡️ **Regression prevention** | Old bugs stay fixed |

---

## 🔺 The Testing Pyramid

```
        /\
       /UI\        ← Few (Slow, Expensive)
      /----\
     /      \
    /  API   \     ← Some (Medium)
   /----------\
  /            \
 /  Unit Tests  \  ← Many (Fast, Cheap)
------------------
```

### Distribution
- **70%** Unit Tests
- **20%** Integration Tests
- **10%** E2E/UI Tests

---

## 📊 Test Types Comparison

| Aspect | Unit | Integration | E2E |
|--------|------|-------------|-----|
| **Speed** | Milliseconds | Seconds | Minutes |
| **Scope** | One function | Multiple components | Full workflow |
| **Dependencies** | Mocked | Some real | All real |
| **Stability** | Very stable | Moderate | Can be flaky |
| **Cost** | Low | Medium | High |
| **Quantity** | Many | Some | Few |

---

## 🎯 Unit Test Characteristics

### What Makes a Good Unit Test?

✅ **Tests ONE thing** - Single responsibility  
✅ **Fast** - Runs in milliseconds  
✅ **Isolated** - No external dependencies  
✅ **Repeatable** - Same result every time  
✅ **Self-validating** - Pass or fail automatically  
✅ **Independent** - Can run in any order  

---

## 🆚 Unit vs Integration Tests

### Unit Test Example
```javascript
// Mock the database
const mockDB = {
  getUser: jest.fn().mockReturnValue({ id: 1, name: 'John' })
};

const service = new UserService(mockDB);
const user = service.findUser(1);

expect(user.name).toBe('John');
```

### Integration Test Example
```javascript
// Use real database
const db = new RealDatabase();
const service = new UserService(db);

await service.createUser({ name: 'John' });
const user = await service.findUser(1);

expect(user.name).toBe('John');
```

---

## 🔄 Test-Driven Development (TDD)

### The Red-Green-Refactor Cycle

```
1. 🔴 RED
   Write a failing test
         ↓
2. 🟢 GREEN
   Write minimal code to pass
         ↓
3. 🔵 REFACTOR
   Improve the code
         ↓
   (Repeat)
```

---

## 🔴 TDD Step 1: RED

### Write a Failing Test First

```javascript
test('calculate VAT adds 10% to price', () => {
  const service = new VatService();
  const result = service.calculateVat(1000, 0.1);
  
  expect(result).toBe(1100);
});

// ❌ Test FAILS - VatService doesn't exist yet
```

**Why?** Ensures the test actually tests something

---

## 🟢 TDD Step 2: GREEN

### Write Minimal Code to Pass

```javascript
class VatService {
  calculateVat(price, vatRate) {
    return price * (1 + vatRate);
  }
}

// ✅ Test PASSES
```

**Why?** Get to working code quickly

---

## 🔵 TDD Step 3: REFACTOR

### Improve the Code

```javascript
class VatService {
  calculateVat(price, vatRate) {
    this.validateInputs(price, vatRate);
    return this.applyVat(price, vatRate);
  }
  
  validateInputs(price, vatRate) {
    if (price < 0) throw new Error('Invalid price');
    if (vatRate < 0 || vatRate > 1) throw new Error('Invalid VAT');
  }
  
  applyVat(price, vatRate) {
    return price * (1 + vatRate);
  }
}

// ✅ Test STILL PASSES
```

---

## 💡 TDD Benefits

### Why Practice TDD?

✅ **Better Design** - Think about API before implementation  
✅ **Complete Coverage** - Every line has a test  
✅ **Confidence** - Know your code works  
✅ **Less Debugging** - Catch issues immediately  
✅ **Documentation** - Tests show usage  
✅ **Regression Safety** - Changes don't break existing features  

---

## 📋 The AAA Pattern

### Arrange - Act - Assert

```javascript
test('calculate VAT for active product', () => {
  // ARRANGE: Set up test data
  const price = 1000;
  const vatRate = 0.1;
  const service = new VatService();
  
  // ACT: Execute the function
  const result = service.calculateVat(price, vatRate);
  
  // ASSERT: Verify the result
  expect(result).toBe(1100);
});
```

---

## 📋 AAA Pattern Benefits

### Why Use AAA?

✅ **Readable** - Clear structure  
✅ **Maintainable** - Easy to modify  
✅ **Consistent** - Same pattern everywhere  
✅ **Debuggable** - Easy to understand failures  

### Universal Pattern
Works in **all** programming languages!

---

## ✅ Best Practices: DO's

### 1. Test One Thing Per Test
```javascript
// ✅ Good
test('inactive product returns zero', () => {
  expect(calculatePrice({ isActive: false })).toBe(0);
});
```

### 2. Use Descriptive Names
```javascript
// ✅ Good
test('calculateVat returns zero for inactive products')

// ❌ Bad
test('test1')
```

---

## ✅ Best Practices: DO's (cont.)

### 3. Keep Tests Independent
```javascript
// ✅ Each test sets up its own data
test('test A', () => {
  const data = createTestData();
  // test logic
});

test('test B', () => {
  const data = createTestData();
  // test logic
});
```

### 4. Test Behavior, Not Implementation
Focus on **WHAT** the code does, not **HOW**

---

## ❌ Best Practices: DON'Ts

### 1. Don't Test Framework Code
```javascript
// ❌ Bad - Testing JavaScript's array
test('array push works', () => {
  const arr = [];
  arr.push(1);
  expect(arr.length).toBe(1);
});
```

### 2. Don't Make Tests Dependent
```javascript
// ❌ Bad - Test B depends on Test A
let sharedData;
test('A: create', () => { sharedData = create(); });
test('B: use', () => { use(sharedData); });
```

---

## ❌ Best Practices: DON'Ts (cont.)

### 3. Don't Use Real External Dependencies
```javascript
// ❌ Bad - Calls real API
test('fetch user', async () => {
  const data = await fetch('https://api.example.com/users/1');
  expect(data.name).toBe('John');
});

// ✅ Good - Mocks the API
test('fetch user', async () => {
  mockFetch.mockResolvedValue({ name: 'John' });
  const data = await fetchUser(1);
  expect(data.name).toBe('John');
});
```

---

## 🎭 What is Mocking?

### Definition
Creating **fake objects** that simulate real dependencies

### Why Mock?

✅ **Speed** - No waiting for databases/APIs  
✅ **Control** - Decide what data is returned  
✅ **Isolation** - Test only YOUR code  
✅ **Reliability** - Tests don't fail due to external issues  
✅ **Deterministic** - Same result every time  

---

## 🎭 When to Mock

### Mock These ✅

- 🗄️ Databases
- 🌐 External APIs
- 📁 File systems
- 📧 Email services
- 💳 Payment gateways
- ⏰ Time/Date functions
- 🎲 Random number generators

### Don't Mock These ❌

- Simple data objects
- Pure functions
- Your domain models
- Simple calculations

---

## 🎭 Mocking Example

### Without Mock (Integration Test)
```javascript
test('save user to database', async () => {
  const db = new RealDatabase();
  await db.connect();
  
  const user = await saveUser({ name: 'John' });
  
  expect(user.id).toBeDefined();
  await db.cleanup();
});
```

### With Mock (Unit Test)
```javascript
test('save user', async () => {
  const mockDB = { save: jest.fn().mockResolvedValue({ id: 1 }) };
  
  const user = await saveUser({ name: 'John' }, mockDB);
  
  expect(user.id).toBe(1);
  expect(mockDB.save).toHaveBeenCalledWith({ name: 'John' });
});
```

---

## 📊 FIRST Principles

### What Makes Tests Great?

**F**ast - Run in milliseconds  
**I**solated - Independent of each other  
**R**epeatable - Same result every time  
**S**elf-validating - Pass/fail automatically  
**T**imely - Written at the right time  

---

## ⚡ F - Fast

### Why Speed Matters

- Run tests **frequently** during development
- Get **immediate feedback**
- Encourage developers to run tests

### How to Keep Tests Fast

✅ Use mocks instead of real dependencies  
✅ Avoid I/O operations  
✅ Keep test data small  
✅ Run tests in parallel  

---

## 🔒 I - Isolated

### Why Isolation Matters

- Tests can run in **any order**
- One test failure doesn't affect others
- Easy to **debug** failures

### How to Ensure Isolation

✅ Each test sets up its own data  
✅ Clean up after each test  
✅ Don't share state between tests  
✅ Use fresh mocks for each test  

---

## 🔄 R - Repeatable

### Why Repeatability Matters

- **Trust** your test results
- Tests work in any environment
- No "flaky" tests

### How to Ensure Repeatability

✅ Mock time-dependent functions  
✅ Mock random number generators  
✅ Use fixed test data  
✅ Avoid external dependencies  

---

## ✔️ S - Self-Validating

### Why Self-Validation Matters

- No manual verification needed
- Clear **pass/fail** status
- Automated in CI/CD pipelines

### Example

```javascript
// ✅ Self-validating
test('user is created', () => {
  const user = createUser({ name: 'John' });
  expect(user.name).toBe('John');
  expect(user.id).toBeDefined();
});

// ❌ Not self-validating
test('user is created', () => {
  const user = createUser({ name: 'John' });
  console.log(user); // Manual inspection required
});
```

---

## ⏰ T - Timely

### Why Timing Matters

- Write tests **when they're most valuable**
- Ideally **before** production code (TDD)
- Update tests when requirements change

### When to Write Tests

✅ Before writing code (TDD)  
✅ Immediately after writing code  
✅ When fixing bugs  
✅ When adding new features  

---

## 💻 Live Example: VAT Calculator

### Business Requirements

1. Active products get VAT applied
2. Inactive products return 0
3. Exclusive categories use special VAT rate (50%)
4. Standard categories use configured VAT rate

### Let's See It in Action!

---

## 💻 Example: Test Case

```javascript
test('calculate VAT with various scenarios', () => {
  const testCases = [
    {
      name: 'standard VAT applied',
      price: 10000,
      vat: 0.1,
      expected: 11000,
      isActive: true
    },
    {
      name: 'inactive product returns zero',
      price: 10000,
      vat: 0.1,
      expected: 0,
      isActive: false
    }
  ];
  
  testCases.forEach(tc => {
    // Test logic
  });
});
```

---

## 💻 Example: Implementation

```javascript
class VatService {
  calculateVat(productId, price) {
    const product = this.productRepo.getProduct(productId);
    
    if (!product.isActive) {
      return 0;
    }
    
    const vat = this.isExclusiveCategory(product.category)
      ? this.exclusiveVat
      : this.vatRepo.getVat();
    
    return price * (1 + vat);
  }
}
```

---

## 🗂️ Multi-Language Examples

### Available Implementations

| Language | Framework | Mocking |
|----------|-----------|---------|
| 📘 **PHP** | PHPUnit | Native mocking |
| 🔷 **Go** | testing + gomock | mockgen |
| 🟢 **Node.js** | Jest | Built-in |
| 🔵 **TypeScript** | Jest + ts-jest | Type-safe |

### All examples demonstrate the same concepts!

---

## 📚 Learning Resources

### Books
- "Test Driven Development" - Kent Beck
- "The Art of Unit Testing" - Roy Osherove
- "Working Effectively with Legacy Code" - Michael Feathers

### Online
- Martin Fowler's blog
- JavaScript Testing Best Practices
- Framework documentation

### Practice
- GitHub repository with examples
- Hands-on exercises
- Real-world scenarios

---

## 🎯 Key Takeaways

1. **Unit tests are the foundation** of quality software
2. **TDD helps design** better code
3. **AAA pattern** makes tests readable
4. **Mocks isolate** your tests
5. **FIRST principles** ensure quality
6. **Practice makes perfect** - start small!

---

## 🚀 Getting Started

### Your Action Plan

1. ✅ Choose a language (PHP, Go, Node.js, or TypeScript)
2. ✅ Clone the repository
3. ✅ Run the existing tests
4. ✅ Read the code and tests
5. ✅ Try breaking tests
6. ✅ Write your own tests
7. ✅ Practice TDD on a small feature

---

## 💡 Remember

> "Code without tests is broken by design."
> 
> — Jacob Kaplan-Moss

### Start Testing Today!

- Tests save time in the long run
- Tests give you confidence
- Tests make refactoring safe
- Tests are an investment in quality

---

## ❓ Q&A

### Questions?

📧 Contact: [Your contact info]  
🔗 Repository: github.com/harryosmar/unit-test-intro  
📖 Documentation: See README.md  

### Thank You! 🎉

**Happy Testing!**

---

## 📎 Appendix: Quick Reference

### Test Structure (AAA)
```
Arrange → Set up
Act → Execute
Assert → Verify
```

### FIRST Principles
```
Fast
Isolated
Repeatable
Self-validating
Timely
```

### TDD Cycle
```
Red → Green → Refactor
```
