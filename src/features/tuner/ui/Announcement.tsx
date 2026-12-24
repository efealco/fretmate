import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet } from 'react-native';

import { Text } from '@/shared/ui';

/**
 * Speaks `message` to screen readers when it changes. The web needs a live region; on native,
 * iOS has none, so the message is posted instead (which does nothing on the web).
 */
export function Announcement({ message }: { message: string }) {
  useEffect(() => {
    if (message) AccessibilityInfo.announceForAccessibility(message);
  }, [message]);

  if (Platform.OS !== 'web') return null;
  return (
    <Text aria-live="polite" style={styles.visuallyHidden}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  // Browsers skip live regions that are fully hidden, hence one clipped pixel.
  visuallyHidden: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
});
