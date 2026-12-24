import { StyleSheet, View, type ViewProps } from 'react-native';

import { theme, withAlpha } from '@/shared/theme';

/** Groups content where the open stage is not enough. Screens need no panel by default. */
export function Panel({ style, ...props }: ViewProps) {
  return <View {...props} style={[styles.panel, style]} />;
}

const styles = StyleSheet.create({
  panel: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderRadius: theme.radii.lg,
    borderWidth: 1,
    borderColor: theme.colors.line,
    // Lets a little of the stage light through.
    backgroundColor: withAlpha('surface', 0.78),
  },
});
