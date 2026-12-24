import { StyleSheet, View } from 'react-native';

import { useLayoutMode } from '@/shared/layout';
import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import type { Tuner } from '../../state/useTuner';
import { useTunerTranslation } from '../../strings';
import { isMicrophoneProblem } from '../tunerMessages';
import { tuningColors } from '../tuningColors';
import { useMeasuredSize } from '../useMeasuredSize';
import { BrokenLine } from './BrokenLine';
import { PitchWaves } from './PitchWaves';
import type { PitchWaveTarget } from './pitchWaves';

interface SoundLineProps {
  tuner: Pick<Tuner, 'status' | 'reading' | 'loudness' | 'lockedString'>;
  height: number;
}

const INITIAL_WIDTH = 390;
/** Keeps the player's wave visible while the string fades. */
const MIN_PLAYER_LEVEL = 0.55;
/** A calm ripple: the tuner listens, but there is nothing to hear yet. */
const LISTENING_LEVEL = 0.36;
const EXPECTING_LEVEL = 0.6;

function getWaves({
  status,
  reading,
  loudness,
  lockedString,
}: SoundLineProps['tuner']): PitchWaveTarget {
  if (reading) {
    const isInTune = reading.tuning === 'in-tune';
    const playerLevel = MIN_PLAYER_LEVEL + (1 - MIN_PLAYER_LEVEL) * loudness;
    return {
      cents: reading.cents,
      isInTune,
      targetLevel: 1,
      playerLevel: isInTune ? 1 : playerLevel,
    };
  }
  const silence = { cents: null, isInTune: false, targetLevel: 0, playerLevel: 0 };
  if (status !== 'listening') return silence;
  return lockedString
    ? { ...silence, targetLevel: EXPECTING_LEVEL }
    : { ...silence, playerLevel: LISTENING_LEVEL };
}

/** The line that carries the sound: still, listening, two waves on their way to one, or broken. */
export function SoundLine({ tuner, height }: SoundLineProps) {
  const t = useTunerTranslation();
  const layoutMode = useLayoutMode();
  const [{ width }, measure] = useMeasuredSize({ width: INITIAL_WIDTH, height });
  const { status, reading } = tuner;
  const isComparing = reading !== null && reading.tuning !== 'in-tune';
  return (
    <View onLayout={measure} style={[{ height }, layoutMode === 'tabs' && styles.fullWidth]}>
      {isMicrophoneProblem(status) ? (
        <BrokenLine reason={status} width={width} height={height} />
      ) : (
        <PitchWaves
          width={width}
          height={height}
          color={reading ? tuningColors[reading.tuning] : 'cream'}
          {...getWaves(tuner)}
        />
      )}
      {isComparing && (
        <View style={styles.legend} aria-hidden>
          <Text variant="caption">{t('wave.target')}</Text>
          <Text variant="caption" color={tuningColors[reading.tuning]}>
            {t('wave.player')}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fullWidth: { marginHorizontal: -theme.spacing.lg },
  legend: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
  },
});
