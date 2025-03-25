import '@testing-library/jest-native/extend-expect';

// Add global Jest types
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeAccessible(): R;
      toHaveAccessibleName(name: string): R;
      toHaveAccessibleRole(role: string): R;
    }
  }
}

// Add custom matchers for accessibility testing
expect.extend({
  toBeAccessible(received) {
    const hasAccessibleProps = received.props.accessibilityLabel !== undefined &&
      received.props.accessibilityRole !== undefined;
    
    return {
      message: () => `expected ${received} to be accessible`,
      pass: hasAccessibleProps,
    };
  },
  toHaveAccessibleName(received, name) {
    const hasCorrectName = received.props.accessibilityLabel === name;
    
    return {
      message: () => `expected ${received} to have accessible name "${name}"`,
      pass: hasCorrectName,
    };
  },
  toHaveAccessibleRole(received, role) {
    const hasCorrectRole = received.props.accessibilityRole === role;
    
    return {
      message: () => `expected ${received} to have accessible role "${role}"`,
      pass: hasCorrectRole,
    };
  },
}); 