import { StyleSheet } from 'react-native';

import { theme } from '@/shared/theme';
import { RadioGroup, RadioPill } from '@/shared/ui';

import { PRACTICE_FOCUSES } from '../domain/session';
import { chooseFocus } from '../state/practiceActions';
import { usePracticeLog } from '../state/practiceStore';
import { usePracticeTranslation } from '../strings';

/** Wraps onto several lines, unlike `SegmentedControl`: five names do not fit on a phone. */
export function FocusPicker() {
  const t = usePracticeTranslation();
  const chosenFocus = usePracticeLog((log) => log.focus);
  return (
    <RadioGroup accessibilityLabel={t('focusHeading')} style={styles.options}>
      {PRACTICE_FOCUSES.map((focus) => (
        <RadioPill
          key={focus}
          label={t(focus)}
          isSelected={focus === chosenFocus}
          onSelect={() => chooseFocus(focus)}
          style={styles.option}
        />
      ))}
    </RadioGroup>
  );
}

const styles = StyleSheet.create({
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  option: { backgroundColor: theme.colors.raised },
});
