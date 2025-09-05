
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  moduleFileExtensions: ['ts','js'],
  testMatch: ['**/*.spec.ts'],
  testTimeout: 600000
}

module.exports.setupFilesAfterEnv = ['<rootDir>/src/jest.setup.ts'];
module.exports.collectCoverage = true;
module.exports.coverageProvider = 'v8';
module.exports.coverageDirectory = '<rootDir>/coverage';
module.exports.coverageReporters = ['text','lcov','html'];

module.exports.coverageThreshold = {
  global: {
    lines: 85,
    branches: 75,
    functions: 80,
    statements: 85
  }
};
module.exports.collectCoverageFrom = ['<rootDir>/src/**/*.ts','!<rootDir>/**/*.spec.ts'];
