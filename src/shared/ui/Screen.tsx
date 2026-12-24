import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, type ViewStyle } from 'react-native';

import { useLayoutMode, type LayoutMode } from '@/shared/device';
import { theme } from '@/shared/theme';

import { Text } from './Text';

export interface ScreenProps {
  title: string;
}

/** Scrollable page with a title. `AppShell` already keeps it inside the safe area. */
export function Screen({ title, children }: PropsWithChildren<ScreenProps>) {
  const layoutMode = useLayoutMode();
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, widthStyles[layoutMode]]}
    >
      <Text variant="title">{title}</Text>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    flexGrow: 1,
    width: '100%',
    alignSelf: 'center',
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
});

/** The sidebar layout has room for two columns side by side. */
const widthStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { maxWidth: 880 },
  tabs: { maxWidth: 760 },
});
