import type { ComponentType } from 'react';
import { StyleSheet } from 'react-native';

import { theme } from '@/shared/theme';

import { buttonColors, type ButtonVariant } from './buttonColors';
import type { IconProps } from './Icon';
import { PressableSurface } from './PressableSurface';
import { Text } from './Text';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: ComponentType<IconProps>;
  disabled?: boolean;
}

const ICON_SIZE = 18;

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: ButtonIcon,
  disabled = false,
}: ButtonProps) {
  const contentColor = buttonColors[variant].content;
  return (
    <PressableSurface variant={variant} shape={styles.button} onPress={onPress} disabled={disabled}>
      {ButtonIcon && <ButtonIcon size={ICON_SIZE} color={contentColor} />}
      <Text variant="label" color={contentColor}>
        {label}
      </Text>
    </PressableSurface>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    minHeight: theme.minTouchTarget,
    paddingHorizontal: theme.spacing.lg,
  },
});
