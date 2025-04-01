// Mock theme for testing with @shopify/restyle
export const mockTheme = {
  colors: {
    // Background colors
    bgPrimary: '#FFFFFF',
    bgSecondary: '#F8F9FA',
    bgAccent: '#E9ECEF',
    bgError: '#FFE9E9',
    bgWarning: '#FFF9E9',
    bgSuccess: '#E3FCF2',
    
    // Text colors
    txtPrimary: '#212529',
    txtSecondary: '#6C757D',
    txtAccent: '#0D6EFD',
    txtLight: '#FFFFFF',
    txtError: '#DC3545',
    txtWarning: '#FFC107',
    txtSuccess: '#28A745',
    
    // Border colors
    borderPrimary: '#DEE2E6',
    borderAccent: '#0D6EFD',
    borderError: '#DC3545',
    
    // Button colors
    btnPrimary: '#0D6EFD',
    btnSecondary: '#6C757D',
    btnSuccess: '#28A745',
    btnDanger: '#DC3545',
    btnWarning: '#FFC107',
    btnInfo: '#17A2B8',
    btnLight: '#F8F9FA',
    btnDark: '#343A40',
  },
  
  spacing: {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 48,
  },
  
  borderRadii: {
    none: 0,
    s: 4,
    m: 8,
    l: 16,
    xl: 24,
    round: 9999,
  },
  
  breakpoints: {
    phone: 0,
    tablet: 768,
    desktop: 1024,
  },
  
  textVariants: {
    defaults: {
      color: 'txtPrimary',
      fontSize: 16,
    },
    header: {
      fontWeight: 'bold',
      fontSize: 24,
      color: 'txtPrimary',
    },
    subheader: {
      fontSize: 20,
      fontWeight: '600',
      color: 'txtPrimary',
    },
    body: {
      fontSize: 16,
      color: 'txtPrimary',
    },
    label: {
      fontSize: 14,
      color: 'txtSecondary',
    },
    error: {
      fontSize: 14,
      color: 'txtError',
    },
    button: {
      fontSize: 16,
      fontWeight: '500',
      color: 'txtLight',
    },
  },
}; 