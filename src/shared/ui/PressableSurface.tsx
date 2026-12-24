import { Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';

import { theme, withAlpha } from '@/shared/theme';

import { buttonColors, type ButtonVariant } from './buttonColors';

interface PressableSurfaceProps extends Omit<PressableProps, 'style'> {
  variant: ButtonVariant;
  shape: ViewStyle;
}

/** A key that gives way under the finger. */
const PRESSED_SCALE = 0.95;
const PRESSED_BRIGHTNESS = 1.15;

/** The look and press feedback that `Button` and `IconButton` have in common. */
export function PressableSurface({ variant, shape, disabled, ...props }: PressableSurfaceProps) {
  const colors = buttonColors[variant];
  return (
    <Pressable
      role="button"
      disabled={disabled}
      {...props}
      style={({ pressed }) => [
        styles.surface,
        shape,
        {
          backgroundColor: theme.colors[colors.background],
          borderColor: theme.colors[colors.border],
        },
        variant === 'primary' && !disabled && styles.glow,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  surface: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: theme.radii.pill,
  },
  glow: { boxShadow: `0px 6px 26px ${withAlpha('amber', 0.28)}` },
  pressed: { transform: [{ scale: PRESSED_SCALE }], filter: [{ brightness: PRESSED_BRIGHTNESS }] },
  disabled: { opacity: theme.disabledOpacity },
});
