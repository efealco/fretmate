import { Platform } from 'react-native';

const colors = {
  cream: '#f4ecdf',
  paper: '#faf6ef',
  sand: '#eadfcc',
  ink: '#1d2433',
  inkSoft: '#4b5468',
  blue: '#4a78a8',
  blueDeep: '#2f5a88',
  sky: '#a9c4de',
  ochre: '#d9a35f',
  terracotta: '#c8714f',
  line: 'rgba(29, 36, 51, 0.14)',
} as const;

const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

const radii = { sm: 8, md: 14, lg: 22, pill: 999 } as const;

const fontSizes = { xs: 12, sm: 14, md: 16, lg: 20, xl: 24, xxl: 34, display: 72 } as const;

/** Browsers show the fallback stack while the font file loads; native waits for the font instead. */
function fontFamily(name: string, webFallback: string): string {
  return Platform.OS === 'web' ? `${name}, ${webFallback}` : name;
}

const fonts = {
  heading: fontFamily('Fraunces_600SemiBold', 'Georgia, serif'),
  body: fontFamily('Inter_400Regular', 'system-ui, sans-serif'),
  bodyMedium: fontFamily('Inter_500Medium', 'system-ui, sans-serif'),
  bodySemiBold: fontFamily('Inter_600SemiBold', 'system-ui, sans-serif'),
  mono: fontFamily('JetBrainsMono_500Medium', 'ui-monospace, monospace'),
} as const;

/** Smallest comfortable touch target, from the platform accessibility guidelines. */
const minTouchTarget = 44;

const pressedOpacity = 0.7;
const disabledOpacity = 0.45;

export const theme = {
  colors,
  spacing,
  radii,
  fontSizes,
  fonts,
  minTouchTarget,
  pressedOpacity,
  disabledOpacity,
} as const;

export type ColorName = keyof typeof colors;
