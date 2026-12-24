import { StyleSheet, View } from 'react-native';

import { theme, withAlpha } from '@/shared/theme';
import { Radio, Text } from '@/shared/ui';

import type { GuitarString } from '../../domain/guitarStrings';
import { formatNote } from '../../domain/note';
import type { Tuning } from '../../domain/tuningReading';
import { useTunerTranslation } from '../../strings';
import { NoteName } from '../NoteName';
import { tuningColors } from '../tuningColors';
import { HALF_WIDTH, type NeckFit, type Peg } from './neckGeometry';

interface StringMarkerProps {
  string: GuitarString;
  peg: Peg;
  fit: NeckFit;
  isLocked: boolean;
  /** Null unless this string is heard. */
  tuning: Tuning | null;
  onLock: (stringNumber: number) => void;
}

const LABEL_WIDTH = 52;
const NOTE_SIZE = 21;
/** The peg belongs to the touch target: from the outer edge to where the headstock begins. */
const TARGET_WIDTH = 92;

/** The note of a string next to its peg, with a word for what to do while the string is heard. */
export function StringMarker({ string, peg, fit, isLocked, tuning, onLock }: StringMarkerProps) {
  const t = useTunerTranslation();
  const { number, note } = string;
  const { scale, origin } = fit;
  const outerEdge = origin.x - HALF_WIDTH * scale;
  const color = tuning ? tuningColors[tuning] : 'cream';
  return (
    <Radio
      isSelected={isLocked}
      accessibilityLabel={t('stringName', { number, note: formatNote(note) })}
      onSelect={() => onLock(number)}
      style={[
        styles.target,
        targetSides[peg.side],
        {
          [peg.side]: outerEdge,
          top: origin.y + peg.post.y * scale - theme.minTouchTarget / 2,
          width: TARGET_WIDTH * scale,
        },
      ]}
    >
      <View
        style={[
          styles.label,
          isLocked && styles.lockedLabel,
          tuning && { borderColor: withAlpha(color, 0.7) },
        ]}
      >
        <NoteName note={note} size={NOTE_SIZE} color={isLocked ? 'night' : color} />
        {tuning && (
          <Text variant="caption" color={isLocked ? 'night' : color} style={styles.word}>
            {t(`peg.${tuning}`)}
          </Text>
        )}
      </View>
    </Radio>
  );
}

const styles = StyleSheet.create({
  target: { position: 'absolute', height: theme.minTouchTarget, justifyContent: 'center' },
  label: {
    width: LABEL_WIDTH,
    height: theme.minTouchTarget - 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radii.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  lockedLabel: { backgroundColor: theme.colors.cream },
  word: { fontFamily: theme.fonts.strong, lineHeight: 13 },
});

const targetSides = StyleSheet.create({
  left: { alignItems: 'flex-start' },
  right: { alignItems: 'flex-end' },
});
