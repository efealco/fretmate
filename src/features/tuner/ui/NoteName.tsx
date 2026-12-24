import { StyleSheet } from 'react-native';

import { theme, type ColorName } from '@/shared/theme';
import { Text } from '@/shared/ui';

import type { Note } from '../domain/note';

interface NoteNameProps {
  note: Note;
  size: number;
  color?: ColorName;
}

const LINE_HEIGHT_RATIO = 1.2;
const OCTAVE_SIZE_RATIO = 0.45;

export function NoteName({ note, size, color }: NoteNameProps) {
  const octaveSize = Math.max(size * OCTAVE_SIZE_RATIO, theme.fontSizes.xs);
  return (
    <Text
      color={color}
      style={[styles.letter, { fontSize: size, lineHeight: size * LINE_HEIGHT_RATIO }]}
    >
      {note.letter}
      <Text color={color} style={[styles.octave, { fontSize: octaveSize }]}>
        {note.octave}
      </Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  letter: { fontFamily: theme.fonts.display },
  octave: { fontFamily: theme.fonts.mono },
});
