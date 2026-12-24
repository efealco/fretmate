import { Platform } from 'react-native';

const colors = {
  night: '#0b0d14',
  surface: '#141826',
  raised: '#1e2436',
  line: 'rgba(243, 237, 226, 0.10)',
  cream: '#f3ede2',
  muted: '#9aa3b8',
  flat: '#6fb7ff',
  sharp: '#ff7a5c',
  tuned: '#63e6ae',
  amber: '#ffb454',
  /** Stage light only: too dark for text. */
  deepBlue: '#2b4fa8',
} as const;

const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

const radii = { sm: 10, md: 16, lg: 26, pill: 999 } as const;

const fontSizes = { xs: 12, sm: 14, md: 16, lg: 22, xl: 28, xxl: 36, display: 88 } as const;

/** Browsers show the fallback stack while the font file loads; native waits for the font instead. */
function fontFamily(name: string, webFallback: string): string {
  return Platform.OS === 'web' ? `${name}, ${webFallback}` : name;
}

const fonts = {
  display: fontFamily('BricolageGrotesque_800ExtraBold', 'system-ui, sans-serif'),
  body: fontFamily('BricolageGrotesque_400Regular', 'system-ui, sans-serif'),
  strong: fontFamily('BricolageGrotesque_600SemiBold', 'system-ui, sans-serif'),
  mono: fontFamily('JetBrainsMono_500Medium', 'ui-monospace, monospace'),
} as const;

/** Smallest comfortable touch target, from the platform accessibility guidelines. */
const minTouchTarget = 44;

const disabledOpacity = 0.4;

export const theme = {
  colors,
  spacing,
  radii,
  fontSizes,
  fonts,
  minTouchTarget,
  disabledOpacity,
} as const;

export type ColorName = keyof typeof colors;
