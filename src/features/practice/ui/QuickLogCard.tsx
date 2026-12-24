import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Button, Panel, Text } from '@/shared/ui';

import { MS_PER_MINUTE } from '../domain/duration';
import { QUICK_LOG_MINUTES } from '../domain/session';
import { logSession } from '../state/practiceActions';
import { usePracticeLog } from '../state/practiceStore';
import { usePracticeTranslation } from '../strings';
import { formatDuration } from './formatDuration';

export function QuickLogCard() {
  const t = usePracticeTranslation();
  const focus = usePracticeLog((log) => log.focus);
  const [lastLoggedMinutes, setLastLoggedMinutes] = useState<number | null>(null);

  const describeMinutes = (minutes: number) => formatDuration(t, minutes * MS_PER_MINUTE);
  const log = async (minutes: number) => {
    await logSession(minutes);
    setLastLoggedMinutes(minutes);
  };

  return (
    <Panel>
      <Text variant="heading">{t('quickLogHeading')}</Text>
      <Text variant="label" color="muted" aria-live="polite">
        {lastLoggedMinutes === null
          ? t('quickLogHint', { focus: t(focus) })
          : t('quickLogged', { duration: describeMinutes(lastLoggedMinutes) })}
      </Text>
      <View role="group" aria-label={t('quickLogHeading')} style={styles.options}>
        {QUICK_LOG_MINUTES.map((minutes) => (
          <View key={minutes} style={styles.option}>
            <Button
              label={describeMinutes(minutes)}
              variant="secondary"
              onPress={() => log(minutes)}
            />
          </View>
        ))}
      </View>
    </Panel>
  );
}

/** Keeps the longest label on one line. */
const MIN_OPTION_WIDTH = 104;

const styles = StyleSheet.create({
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  // Three to a row, because four times 28% does not fit; two where three would be too narrow.
  option: { flexGrow: 1, flexBasis: '28%', minWidth: MIN_OPTION_WIDTH },
});
