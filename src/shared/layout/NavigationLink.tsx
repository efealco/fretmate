import type { TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentType } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { theme } from '@/shared/theme';
import { Text, type IconProps } from '@/shared/ui';

interface NavigationLinkProps extends Omit<TabTriggerSlotProps, 'ref' | 'style'> {
  label: string;
  icon: ComponentType<IconProps>;
}

const ICON_SIZE = 22;
const PRESSED_SCALE = 0.92;

/** Web links announce the current page with `aria-current`; native ones use the selected state. */
function currentPageProps(isCurrent: boolean) {
  return Platform.OS === 'web'
    ? { 'aria-current': isCurrent ? 'page' : undefined }
    : { 'aria-selected': isCurrent };
}

/** Rendered through `<TabTrigger asChild>`, which supplies `isFocused`, `href` and `onPress`. */
export function NavigationLink({
  label,
  icon: LinkIcon,
  isFocused = false,
  ...triggerProps
}: NavigationLinkProps) {
  return (
    <Pressable
      {...triggerProps}
      {...currentPageProps(isFocused)}
      role="link"
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      <LinkIcon size={ICON_SIZE} color={isFocused ? 'amber' : 'muted'} />
      <Text
        variant="caption"
        color={isFocused ? 'cream' : 'muted'}
        style={isFocused && styles.currentLabel}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    minHeight: theme.minTouchTarget,
    borderRadius: theme.radii.md,
  },
  pressed: { transform: [{ scale: PRESSED_SCALE }] },
  currentLabel: { fontFamily: theme.fonts.strong },
});
