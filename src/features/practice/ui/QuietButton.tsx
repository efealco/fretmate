import type { ComponentType } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { theme, withAlpha } from '@/shared/theme';
import { Text, type IconProps } from '@/shared/ui';

interface QuietButtonProps {
  icon: ComponentType<IconProps>;
  /** Left out where the icon says enough; the spoken name then carries it. */
  label?: string;
  accessibilityLabel?: string;
  onPress: () => void;
}

/** A button without a surface, for what must not compete with the practice itself. */
export function QuietButton({
  icon: ButtonIcon,
  label,
  accessibilityLabel = label,
  onPress,
}: QuietButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <ButtonIcon size={20} color={label ? 'amber' : 'muted'} />
      {label && <Text variant="label">{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    minWidth: theme.minTouchTarget,
    minHeight: theme.minTouchTarget,
    paddingHorizontal: theme.spacing.sm,
    // The icon or label lines up with the edge of the text column.
    marginHorizontal: -theme.spacing.sm,
    borderRadius: theme.radii.pill,
  },
  pressed: { backgroundColor: withAlpha('cream', 0.1) },
});
