module.exports = {
  preset: 'jest-expo/android',
  globalSetup: '<rootDir>/jest.global-setup.js',
  testMatch: ['<rootDir>/src/**/__tests__/**/*.test.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
