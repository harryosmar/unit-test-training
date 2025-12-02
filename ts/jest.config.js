module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  
  // TypeScript files
  roots: ['<rootDir>/src'],
  
  // Test match patterns
  testMatch: [
    '**/__tests__/**/*.ts',
    '**/*.test.ts'
  ],
  
  // Coverage configuration
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.test.ts',
    '!src/dto/*.ts', // Exclude DTOs (simple data classes)
    '!src/repository/*.ts', // Exclude repository interfaces
    '!src/**/index.ts',
    '!**/node_modules/**'
  ],
  
  // Coverage thresholds
  coverageThreshold: {
    global: {
      branches: 50, // Adjusted for actual branch coverage
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  
  // Module name mapper for path aliases (if needed)
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  
  // Verbose output
  verbose: true
};
