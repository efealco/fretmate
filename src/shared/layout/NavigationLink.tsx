import type { TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentType } from 'react';
import { Platform, Pressable, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import type { LayoutMode } from '@/shared/device';
import { theme } from '@/shared/theme';
import { Text, type IconProps } from '@/shared/ui';

interface NavigationLinkProps extends Omit<TabTriggerSlotProps, 'ref' | 'style'> {
  label: string;
  icon: ComponentType<IconProps>;
  layoutMode: LayoutMode;
}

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
  layoutMode,
  isFocused = false,
  ...triggerProps
}: NavigationLinkProps) {
  const color = isFocused ? 'blueDeep' : 'inkSoft';
  return (
    <Pressable
      {...triggerProps}
      {...currentPageProps(isFocused)}
      role="link"
      style={[linkStyles[layoutMode], isFocused && currentLinkStyles[layoutMode]]}
    >
      <LinkIcon color={color} />
      <Text variant="label" color={color} style={labelStyles[layoutMode]}>
        {label}
      </Text>
    </Pressable>
  );
}

const linkStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    minHeight: theme.minTouchTarget,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radii.md,
  },
  tabs: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
  },
});

const currentLinkStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { backgroundColor: theme.colors.sand },
  tabs: {},
});

const labelStyles = StyleSheet.create<Record<LayoutMode, TextStyle>>({
  sidebar: {},
  tabs: { fontSize: theme.fontSizes.xs, lineHeight: 16 },
});
