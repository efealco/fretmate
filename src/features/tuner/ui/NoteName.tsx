import { StyleSheet } from 'react-native';

import { theme, type ColorName } from '@/shared/theme';
import { Text } from '@/shared/ui';

import type { Note } from '../domain/note';

interface NoteNameProps {
  note: Note;
  size: number;
  color?: ColorName;
}

/** As a share of the size. */
export const NOTE_LINE_HEIGHT = 1.05;
const OCTAVE_SIZE_RATIO = 0.4;

export function NoteName({ note, size, color }: NoteNameProps) {
  const octaveSize = Math.max(size * OCTAVE_SIZE_RATIO, theme.fontSizes.xs);
  return (
    <Text
      color={color}
      style={[styles.letter, { fontSize: size, lineHeight: size * NOTE_LINE_HEIGHT }]}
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
