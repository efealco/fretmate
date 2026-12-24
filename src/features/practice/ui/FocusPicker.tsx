import { Animated, StyleSheet, View } from 'react-native';

import { useSettleAnimation } from '@/shared/motion';
import { theme, withAlpha } from '@/shared/theme';
import { Radio, RadioGroup, Text } from '@/shared/ui';

import { PRACTICE_FOCUSES } from '../domain/session';
import { chooseFocus } from '../state/practiceActions';
import { usePracticeLog } from '../state/practiceStore';
import { usePracticeTranslation } from '../strings';
import { FocusFigure } from './FocusFigure';

const FOCUS_SHARE = 100 / PRACTICE_FOCUSES.length;

/** Five figures on one string; a slide moves along it to the chosen one. */
export function FocusPicker() {
  const t = usePracticeTranslation();
  const chosenFocus = usePracticeLog((log) => log.focus);
  const slidePosition = useSettleAnimation(PRACTICE_FOCUSES.indexOf(chosenFocus));
  const slideLeft = slidePosition.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', `${FOCUS_SHARE}%`],
  });

  return (
    <RadioGroup accessibilityLabel={t('focusHeading')} style={styles.picker}>
      <View style={styles.focuses}>
        {PRACTICE_FOCUSES.map((focus) => {
          const isSelected = focus === chosenFocus;
          return (
            <Radio
              key={focus}
              isSelected={isSelected}
              onSelect={() => chooseFocus(focus)}
              style={styles.focus}
            >
              <FocusFigure
                focus={focus}
                color={isSelected ? 'amber' : 'muted'}
                size={42}
                isPlucked={isSelected}
              />
              <Text variant="caption" color={isSelected ? 'cream' : 'muted'} style={styles.name}>
                {t(focus)}
              </Text>
            </Radio>
          );
        })}
      </View>
      <View style={styles.string} aria-hidden>
        <Animated.View style={[styles.slot, { left: slideLeft }]}>
          <View style={styles.slide} />
        </Animated.View>
      </View>
    </RadioGroup>
  );
}

export const FOCUS_PICKER_HEIGHT = 66;

const styles = StyleSheet.create({
  // Wider than the text column, so five names fit on the smallest phones.
  picker: { height: FOCUS_PICKER_HEIGHT, marginHorizontal: -20 },
  focuses: { flex: 1, flexDirection: 'row' },
  focus: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: theme.spacing.xs },
  name: { fontFamily: theme.fonts.strong, letterSpacing: -0.2 },
  string: { height: 1, backgroundColor: theme.colors.line },
  slot: { position: 'absolute', top: -1, width: `${FOCUS_SHARE}%`, alignItems: 'center' },
  slide: {
    width: 32,
    height: 3,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.amber,
    boxShadow: `0px 0px 12px ${withAlpha('amber', 0.7)}`,
  },
});
