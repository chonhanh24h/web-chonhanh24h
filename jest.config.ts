import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({
  // Points to the Next.js app root so next/jest can pick up next.config.ts and .env files
  dir: './',
});

const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  // Run this file before each test suite to set up jest-dom matchers
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  // Ignore Next.js build output and node_modules
  testPathIgnorePatterns: ['<rootDir>/.next/', '<rootDir>/node_modules/'],
  moduleNameMapper: {
    // Handle @/ alias configured in tsconfig
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};

// createJestConfig wraps config to ensure Next.js internals are transformed
export default createJestConfig(config);
