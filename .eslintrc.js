// https://docs.expo.dev/guides/using-eslint/
module.exports = {
  env: {
    browser: true, // If your project also runs in a browser environment
    node: true, // Node environment for scripts, tooling, etc.
    es2021: true, // Enables ES2021 globals and syntax
    jest: true, // Enables Jest globals
  },
  parserOptions: {
    ecmaFeatures: {
      jsx: true, // Enable JSX since we use React
    },
    ecmaVersion: 12, // Supports modern ECMAScript features
    sourceType: 'module',
  },
  plugins: ['react', 'react-native', 'react-hooks'],
  extends: [
    'expo',
    'eslint:recommended', // Base ESLint recommended rules
    'plugin:react/recommended', // Recommended rules for React
    'plugin:react-native/all', // All rules for React Native
  ],
  ignorePatterns: ['/dist/*', 'node_modules/**', '**/node_modules/**'],
  rules: {
    // Customize your rules here:
    'react/prop-types': 'off', // Disable prop-types requirement (if you're using TypeScript or prefer other validation)
    'react-native/no-inline-styles': 'off', // Disable inline styles warning
    'react-native/no-color-literals': 'off', // Disable color literals warning
    'react-native/no-raw-text': 'off', // Disable raw text warning
    'react-native/sort-styles': 'off', // Disable style property sorting
    'react/no-unknown-property': ['error', { 
      ignore: ['testID', 'onPress', 'onChangeText', 'onSubmitEditing'] 
    }], // Allow React Native specific props
    'no-unused-vars': ['warn', { 
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_$' // Allow single underscore variable
    }], // Warn on unused variables, allow unused vars/args that start with _
    'import/order': 'off', // Disable import order checking
    'sort-imports': 'off', // Disable sorting of import statements
    'react-hooks/exhaustive-deps': 'off', // Disable exhaustive dependencies warning
    'no-redeclare': 'off', // Disable redeclare warning for Jest globals
    'no-prototype-builtins': 'off', // Disable no-prototype-builtins warning
    'import/first': 'warn', // Warn on import order instead of error
    'import/no-unresolved': [2, { ignore: ['@env'] }], // Ignore @env module resolution errors
    'import/namespace': 'off', // Disable namespace validation which is causing issues with React Native
    'import/no-named-as-default': 'off', // Turn off this rule to avoid React Native parsing issues
  },
  settings: {
    react: {
      version: 'detect', // Automatically detect the React version
    },
    'import/resolver': {
      node: {
        extensions: ['.js', '.jsx', '.ts', '.tsx'],
      },
    },
    'import/ignore': ['@env', 'react-native'], // Ignore problematic modules in import validation
  },
  globals: {
    // Explicitly define Jest globals to prevent redeclare errors
    describe: 'readonly',
    it: 'readonly',
    test: 'readonly',
    expect: 'readonly',
    jest: 'readonly',
    beforeEach: 'readonly',
    afterEach: 'readonly',
    beforeAll: 'readonly',
    afterAll: 'readonly',
  },
};
