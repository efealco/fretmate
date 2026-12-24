import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, type ViewStyle } from 'react-native';

import { useLayoutMode, type LayoutMode } from '@/shared/device';
import { theme } from '@/shared/theme';

import { useScreenInset } from './screenInset';
import { Text } from './Text';

export interface ScreenProps {
  title: string;
  /** Leaves the title to screen readers, for screens whose content says it all. */
  isTitleHidden?: boolean;
}

/**
 * Scrollable page on the open stage. The content is at least as high as the visible part, so a
 * child with `flex: 1` fills what is free above the navigation bar.
 */
export function Screen({ title, isTitleHidden = false, children }: PropsWithChildren<ScreenProps>) {
  const layoutMode = useLayoutMode();
  const inset = useScreenInset();
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        contentStyles[layoutMode],
        { paddingBottom: contentStyles[layoutMode].paddingBottom + inset },
      ]}
    >
      <Text variant="title" style={isTitleHidden && styles.visuallyHidden}>
        {title}
      </Text>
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
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  // Screen readers skip text that is fully hidden, hence one clipped pixel.
  visuallyHidden: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
});

/** The rail layout has room for two columns side by side. */
const contentStyles = {
  sidebar: { maxWidth: 1040, paddingTop: theme.spacing.lg, paddingBottom: theme.spacing.lg },
  tabs: { maxWidth: 640, paddingTop: theme.spacing.sm, paddingBottom: 0 },
} satisfies Record<LayoutMode, ViewStyle>;
