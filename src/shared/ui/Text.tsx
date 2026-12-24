import {
  StyleSheet,
  Text as NativeText,
  type TextProps as NativeTextProps,
  type TextStyle,
} from 'react-native';

import { theme, type ColorName } from '@/shared/theme';

export type TextVariant =
  | 'title'
  | 'heading'
  | 'body'
  | 'label'
  | 'caption'
  | 'number'
  /** The one figure a screen is about. */
  | 'figure';

export interface TextProps extends NativeTextProps {
  variant?: TextVariant;
  color?: ColorName;
}

const HEADING_LEVELS: Partial<Record<TextVariant, number>> = { title: 1, heading: 2 };

function headingProps(variant: TextVariant) {
  const level = HEADING_LEVELS[variant];
  return level === undefined ? {} : ({ role: 'heading', 'aria-level': level } as const);
}

export function Text({ variant = 'body', color = 'cream', style, ...props }: TextProps) {
  return (
    <NativeText
      {...headingProps(variant)}
      {...props}
      style={[variantStyles[variant], { color: theme.colors[color] }, style]}
    />
  );
}

const { fonts, fontSizes } = theme;

const variantStyles = StyleSheet.create<Record<TextVariant, TextStyle>>({
  title: {
    fontFamily: fonts.display,
    fontSize: fontSizes.xxl,
    lineHeight: 42,
    letterSpacing: -0.8,
  },
  heading: {
    fontFamily: fonts.display,
    fontSize: fontSizes.lg,
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  body: { fontFamily: fonts.body, fontSize: fontSizes.md, lineHeight: 24 },
  label: { fontFamily: fonts.strong, fontSize: fontSizes.sm, lineHeight: 20 },
  caption: { fontFamily: fonts.body, fontSize: fontSizes.xs, lineHeight: 16 },
  number: { fontFamily: fonts.mono, fontSize: fontSizes.md, lineHeight: 24 },
  figure: {
    fontFamily: fonts.mono,
    fontSize: fontSizes.display,
    lineHeight: 96,
    letterSpacing: -5,
  },
});
