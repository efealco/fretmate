import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';

import { isAccented } from '../domain/timeSignature';
import { useMetronomeTranslation } from '../strings';
import { BeatIndicator } from './BeatIndicator';

interface BeatRowProps {
  beatsPerBar: number;
  currentBeat: number | null;
}

/**
 * Read as one image. It is not a live region: a screen reader announcing every beat would talk
 * over the clicks.
 */
export function BeatRow({ beatsPerBar, currentBeat }: BeatRowProps) {
  const t = useMetronomeTranslation();
  const label =
    currentBeat === null
      ? t('beatsPerBar', { total: beatsPerBar })
      : t('currentBeat', { current: currentBeat + 1, total: beatsPerBar });

  return (
    <View accessible role="img" aria-label={label} style={styles.row}>
      {Array.from({ length: beatsPerBar }, (_, index) => (
        <BeatIndicator
          key={index}
          count={index + 1}
          isAccented={isAccented(index)}
          isCurrent={index === currentBeat}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: theme.spacing.sm },
});
