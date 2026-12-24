import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { getTempoName } from '../domain/tempoName';
import type { BeatUnit } from '../domain/timeSignature';
import { useMetronomeTranslation } from '../strings';
import { DIAL } from './dialProportions';
import { EighthNoteIcon, QuarterNoteIcon } from './metronomeIcons';

interface TempoReadoutProps {
  dialRadius: number;
  tempo: number;
  beatUnit: BeatUnit;
  /** Off while the dial itself speaks its value. */
  isAnnounced: boolean;
}

const BEAT_UNIT_ICONS = { quarter: QuarterNoteIcon, eighth: EighthNoteIcon };
const NOTE_SIZE = 18;

export function TempoReadout({ dialRadius, tempo, beatUnit, isAnnounced }: TempoReadoutProps) {
  const t = useMetronomeTranslation();
  const name = getTempoName(tempo);
  const NoteIcon = BEAT_UNIT_ICONS[beatUnit];
  const figureSize = dialRadius * DIAL.figureSize;
  const nameSize = Math.max(theme.fontSizes.md, dialRadius * DIAL.nameSize);
  return (
    <View
      accessible
      role="group"
      aria-live={isAnnounced ? 'polite' : 'off'}
      aria-label={t('tempoValue', { tempo, name })}
      style={styles.readout}
    >
      <View style={styles.unit}>
        <NoteIcon size={NOTE_SIZE} color="muted" />
        <Text variant="label" color="muted">
          {t('bpm')}
        </Text>
      </View>
      <Text
        variant="figure"
        style={{
          fontSize: figureSize,
          lineHeight: figureSize * FIGURE_LINE_HEIGHT,
          letterSpacing: figureSize * FIGURE_TRACKING,
          // Tracking also follows the last digit; this puts the digits back in the middle.
          marginLeft: figureSize * FIGURE_TRACKING,
        }}
      >
        {tempo}
      </Text>
      <Text style={[styles.name, { fontSize: nameSize, lineHeight: nameSize * NAME_LINE_HEIGHT }]}>
        {name}
      </Text>
    </View>
  );
}

const FIGURE_LINE_HEIGHT = 1.04;
const FIGURE_TRACKING = -0.06;
const NAME_LINE_HEIGHT = 1.25;

const styles = StyleSheet.create({
  readout: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  unit: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs },
  name: { fontFamily: theme.fonts.display },
});
