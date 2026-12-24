import { Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';

import { theme } from '@/shared/theme';

import { buttonColors, type ButtonVariant } from './buttonColors';

interface PressableSurfaceProps extends Omit<PressableProps, 'style'> {
  variant: ButtonVariant;
  shape: ViewStyle;
}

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
  pressed: { opacity: theme.pressedOpacity },
  disabled: { opacity: theme.disabledOpacity },
});
