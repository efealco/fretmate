import { Pressable, StyleSheet, View } from 'react-native';

import { theme, withAlpha } from '@/shared/theme';
import { BottomSheet, Text } from '@/shared/ui';

import { MS_PER_MINUTE } from '../domain/duration';
import { QUICK_LOG_MINUTES } from '../domain/session';
import { usePracticeTranslation } from '../strings';
import { FocusPicker } from './FocusPicker';
import { formatDuration } from './formatDuration';

interface QuickLogSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onLog: (minutes: number) => void;
}

const LONGEST = Math.max(...QUICK_LOG_MINUTES);

export function QuickLogSheet({ isOpen, onClose, onLog }: QuickLogSheetProps) {
  const t = usePracticeTranslation();
  const logAndClose = (minutes: number) => {
    onLog(minutes);
    onClose();
  };
  return (
    <BottomSheet title={t('quickLogHeading')} isOpen={isOpen} onClose={onClose}>
      <View style={styles.content}>
        <Text color="muted">{t('quickLogHint')}</Text>
        <FocusPicker />
        <View role="group" aria-label={t('quickLogDuration')}>
          <Text variant="label" color="muted">
            {t('quickLogDuration')}
          </Text>
          {QUICK_LOG_MINUTES.map((minutes) => (
            <Pressable
              key={minutes}
              role="button"
              onPress={() => logAndClose(minutes)}
              style={({ pressed }) => [styles.option, pressed && styles.pressedOption]}
            >
              <Text variant="number" style={styles.duration}>
                {formatDuration(t, minutes * MS_PER_MINUTE)}
              </Text>
              <View style={styles.string}>
                <View style={[styles.length, { width: `${(100 * minutes) / LONGEST}%` }]} />
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: theme.spacing.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    minHeight: 46,
    paddingHorizontal: theme.spacing.sm,
    marginHorizontal: -theme.spacing.sm,
    borderRadius: theme.radii.sm,
  },
  pressedOption: { backgroundColor: withAlpha('amber', 0.16) },
  duration: { width: 64 },
  string: { flex: 1, height: 1, justifyContent: 'center', backgroundColor: theme.colors.line },
  length: {
    height: 3,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.amber,
    boxShadow: `0px 0px 10px ${withAlpha('amber', 0.45)}`,
  },
});
