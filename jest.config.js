module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: [
    '<rootDir>/jest/setup.ts',
    '<rootDir>/__tests__/jest-setup.js'
  ],
  transformIgnorePatterns: [
    'node_modules/(?!(jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|@shopify/restyle)'
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@env$': '<rootDir>/__mocks__/@env.js',
    '\\.(jpg|jpeg|png|gif|webp|svg)$': '<rootDir>/__mocks__/fileMock.js'
  },
  reporters: [
    'default',
    ['<rootDir>/jest/axe-reporter.js', {}]
  ],
  testMatch: [
    '**/__tests__/**/*.test.[jt]s?(x)',
    '**/__tests__/**/*.spec.[jt]s?(x)',
    '**/__tests__/**/test_*.[jt]s?(x)',
    '**/__tests__/**/*_test.[jt]s?(x)'
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/\\.expo/'
  ],
  collectCoverageFrom: [
    '**/*.{js,jsx,ts,tsx}',
    '!**/coverage/**',
    '!**/node_modules/**',
    '!**/babel.config.js',
    '!**/jest.setup.js',
    '!**/.expo/**',
    '!**/reports/**',
    '!**/__tests__/**',
    '!**/jest/**',
    '!**/*.config.js',
    '!**/*.config.ts',
    '!**/app.json',
    '!**/eas.json',
    '!**/google-services.json',
    '!**/.eslintrc.js',
    '!**/prettier.config.js',
    '!**/wireframes/**',
    '!**/assets/**',
    '!**/.github/**',
    '!**/.husky/**',
    '!**/.vscode/**',
    '!**/Exponent-2.32.17.app/**',
    '!**/*.d.ts',
    '!**/config/**'
  ],
  coverageReporters: ['json', 'lcov', 'text', 'clover', 'html'],
  coverageDirectory: '<rootDir>/coverage',
  globals: {
    "__DEV__": true
  },
  setupFiles: ['<rootDir>/jest/environment.js']
}; 