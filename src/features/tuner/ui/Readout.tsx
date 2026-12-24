import { StyleSheet, View } from 'react-native';

import { useLanguage, type Language } from '@/shared/i18n';
import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import type { GuitarString } from '../domain/guitarStrings';
import { formatNote } from '../domain/note';
import type { TuningReading } from '../domain/tuningReading';
import { useTunerTranslation } from '../strings';
import { formatCents } from './formatCents';
import { NOTE_LINE_HEIGHT, NoteName } from './NoteName';
import { tuningColors } from './tuningColors';
import { ArrowDownIcon, ArrowUpIcon, CheckIcon } from './tunerIcons';

export interface ReadoutProps {
  reading: TuningReading | null;
  lockedString: GuitarString | null;
  headline: string;
  /** Explains the headline while there is no reading. */
  prompt: string;
  noteSize: number;
}

const FREQUENCY_FORMAT = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
const verdictIcons = { flat: ArrowUpIcon, 'in-tune': CheckIcon, sharp: ArrowDownIcon } as const;

function formatFrequency(frequency: number, language: Language): string {
  return `${frequency.toLocaleString(language, FREQUENCY_FORMAT)} Hz`;
}

/** The answer in the largest type: which note, how far off, what to do. */
export function Readout({ reading, lockedString, headline, prompt, noteSize }: ReadoutProps) {
  if (reading) return <ReadingView reading={reading} noteSize={noteSize} />;
  return (
    <View style={[styles.readout, { minHeight: getReadingHeight(noteSize) }]}>
      {lockedString ? (
        <NoteName note={lockedString.note} size={noteSize} color="muted" />
      ) : (
        <Text style={[styles.headline, getHeadlineSize(noteSize)]}>{headline}</Text>
      )}
      <Text color="muted" style={styles.prompt}>
        {prompt}
      </Text>
    </View>
  );
}

function ReadingView({ reading, noteSize }: { reading: TuningReading; noteSize: number }) {
  const t = useTunerTranslation();
  const language = useLanguage();
  const { string, heardNote, frequency, cents, tuning } = reading;
  const color = tuningColors[tuning];
  const VerdictIcon = verdictIcons[tuning];
  return (
    <View style={[styles.readout, { minHeight: getReadingHeight(noteSize) }]}>
      <View style={styles.figures}>
        <View style={[styles.side, styles.leftSide]}>
          <Text variant="number" color={color} style={styles.cents}>
            {formatCents(cents)}
          </Text>
          <Text variant="caption" color="muted">
            {t(`cents.${tuning}`)}
          </Text>
        </View>
        <NoteName note={string.note} size={noteSize} />
        <View style={styles.side}>
          <Text variant="number" color="muted">
            {formatFrequency(frequency, language)}
          </Text>
          <Text variant="caption" color="muted">
            {t('heardNote', { note: formatNote(heardNote) })}
          </Text>
        </View>
      </View>
      <View style={styles.verdict}>
        <VerdictIcon size={22} color={color} />
        <Text variant="heading" color={color}>
          {t(`tuning.${tuning}`)}
        </Text>
      </View>
    </View>
  );
}

/** The same height for every state, so that the guitar below stays where it is. */
function getReadingHeight(noteSize: number): number {
  return noteSize * NOTE_LINE_HEIGHT + theme.spacing.xs + VERDICT_HEIGHT;
}

const VERDICT_HEIGHT = 28;
const HEADLINE_RATIO = 0.46;

/** Two lines of headline take about as much room as the note they make way for. */
function getHeadlineSize(noteSize: number) {
  const fontSize = Math.round(noteSize * HEADLINE_RATIO);
  return { fontSize, lineHeight: Math.round(fontSize * 1.08) };
}

const styles = StyleSheet.create({
  readout: { alignItems: 'center', justifyContent: 'center', gap: theme.spacing.xs },
  figures: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  // Equal sides keep the note in the middle while the numbers change.
  side: { flex: 1, paddingLeft: theme.spacing.md },
  leftSide: { alignItems: 'flex-end', paddingLeft: 0, paddingRight: theme.spacing.md },
  cents: { fontSize: theme.fontSizes.xxl, lineHeight: 40, letterSpacing: -1.5 },
  verdict: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  headline: { fontFamily: theme.fonts.display, letterSpacing: -1, textAlign: 'center' },
  prompt: { textAlign: 'center', maxWidth: 420 },
});
