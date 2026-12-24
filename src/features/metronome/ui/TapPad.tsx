import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { StringWave } from '@/shared/motion';
import { theme, withAlpha } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { useTapTempo } from '../state/useTapTempo';
import { useMetronomeTranslation } from '../strings';

interface TapPadProps {
  /** Stretches the strings over the whole pad, below the words. */
  isLarge: boolean;
}

/** Each touch plucks the strings on the pad. */
export function TapPad({ isLarge }: TapPadProps) {
  const t = useMetronomeTranslation();
  const tap = useTapTempo();
  const [pluckCount, setPluckCount] = useState(0);
  return (
    <Pressable
      role="button"
      aria-label={t('tapTempo')}
      onPressIn={() => setPluckCount((count) => count + 1)}
      onPress={tap}
      style={({ pressed }) => [
        styles.pad,
        isLarge ? styles.largePad : styles.smallPad,
        pressed && styles.pressedPad,
      ]}
    >
      <View style={!isLarge && styles.wordsBesideStrings}>
        <Text variant="label">{t('tapTempo')}</Text>
        <Text variant="caption" color="muted">
          {t('tapTempoHint')}
        </Text>
      </View>
      <PadStrings pluckKey={pluckCount} {...(isLarge ? LARGE_STRINGS : SMALL_STRINGS)} />
    </Pressable>
  );
}

const SMALL_STRINGS = { width: 84, spacing: 12, swing: 7 };
const LARGE_STRINGS = { width: 290, spacing: 20, swing: 12 };
const PEG_RADIUS = 2.5;
/** From the thickest string to the thinnest. */
const STRING_WIDTHS = [2.5, 1.75, 1.25];

interface PadStringsProps {
  width: number;
  /** Distance between two strings. */
  spacing: number;
  swing: number;
  pluckKey: number;
}

function PadStrings({ width, spacing, swing, pluckKey }: PadStringsProps) {
  const [left, right] = [PEG_RADIUS, width - PEG_RADIUS];
  const strings = STRING_WIDTHS.map((strokeWidth, index) => ({
    y: (index + 0.5) * spacing,
    strokeWidth,
  }));
  return (
    <Svg width={width} height={strings.length * spacing} style={styles.strings} aria-hidden>
      {strings.map(({ y, strokeWidth }) => (
        <StringWave
          key={y}
          from={{ x: left, y }}
          to={{ x: right, y }}
          color="amber"
          strokeWidth={strokeWidth}
          amplitude={swing}
          pluckKey={pluckKey}
        />
      ))}
      {strings.flatMap(({ y }) =>
        [left, right].map((x) => (
          <Circle key={`${x} ${y}`} cx={x} cy={y} r={PEG_RADIUS} fill={theme.colors.cream} />
        )),
      )}
    </Svg>
  );
}

const PRESSED_SCALE = 0.98;

const styles = StyleSheet.create({
  pad: {
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radii.lg,
    borderWidth: 1,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.surface,
    userSelect: 'none',
  },
  smallPad: { flexDirection: 'row', alignItems: 'center', paddingVertical: theme.spacing.sm },
  largePad: { paddingVertical: theme.spacing.lg },
  // The outer strings swing past their share of the height.
  strings: { overflow: 'visible' },
  pressedPad: {
    borderColor: withAlpha('amber', 0.7),
    backgroundColor: theme.colors.raised,
    transform: [{ scale: PRESSED_SCALE }],
  },
  wordsBesideStrings: { flex: 1 },
});
