import type { ComponentType } from 'react';

import { theme } from '@/shared/theme';

import { buttonColors, type ButtonVariant } from './buttonColors';
import type { IconProps } from './Icon';
import { PressableSurface } from './PressableSurface';

export interface IconButtonProps {
  icon: ComponentType<IconProps>;
  accessibilityLabel: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** Diameter in points; the icon takes half of it. */
  size?: number;
  disabled?: boolean;
}

export function IconButton({
  icon: ButtonIcon,
  accessibilityLabel,
  onPress,
  variant = 'secondary',
  size = theme.minTouchTarget,
  disabled = false,
}: IconButtonProps) {
  return (
    <PressableSurface
      variant={variant}
      shape={{ width: size, height: size }}
      aria-label={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
    >
      <ButtonIcon size={size / 2} color={buttonColors[variant].content} />
    </PressableSurface>
  );
}
