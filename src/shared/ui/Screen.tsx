import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { theme } from '@/shared/theme';

import { Text } from './Text';

export interface ScreenProps {
  title: string;
}

const MAX_CONTENT_WIDTH = 760;

/** Scrollable page with a title. `AppShell` already keeps it inside the safe area. */
export function Screen({ title, children }: PropsWithChildren<ScreenProps>) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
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
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
});
