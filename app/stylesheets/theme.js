import { createTheme } from '@shopify/restyle';

const palette = {
  bgPrimary: '#19191B',
  bgSecondary: '#23232A',
  bgTertiary: '#33334A',
  txtPrimary: '#EEEEB1',
  txtSecondary: '#7E849A',
  btnPrimary: '#2B3968',
  btnSecondary: '#FFFFFF',
  bgSuccess: '#AEEF8B',
  bgWarning: '#E9E48D',
  bgDanger: '#F23E3E',
  bgInfo: '#54BAED',
};

export const theme = createTheme({
  colors: {
    ...palette,
  },
  spacing: {
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
  },
  textVariants: {
    header: {
      fontSize: 24,
      fontWeight: 'bold',
      color: palette.text,
    },
    body: {
      fontSize: 16,
      color: palette.text,
    },
  },
});