import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useLayoutMode, type LayoutMode } from '@/shared/layout';
import { theme } from '@/shared/theme';
import { Card, Text } from '@/shared/ui';

import type { GuitarString } from '../domain/guitarStrings';
import type { TuningReading } from '../domain/tuningReading';
import { useTunerTranslation } from '../strings';
import { NoteName } from './NoteName';
import { ReadingDetails } from './ReadingDetails';
import { MicrophoneIcon } from './tunerIcons';
import { TuningGauge } from './TuningGauge';
import { TuningVerdict } from './TuningVerdict';

interface TuningDisplayProps {
  reading: TuningReading | null;
  lockedString: GuitarString | null;
  /** Shown while there is no reading. */
  prompt: string;
}

export function TuningDisplay({ reading, lockedString, prompt }: TuningDisplayProps) {
  const layoutMode = useLayoutMode();
  const targetString = reading?.string ?? lockedString;
  return (
    <Card style={cardStyles[layoutMode]}>
      <TuningGauge reading={reading}>
        {targetString ? (
          <TargetString string={targetString} isHeard={reading !== null} />
        ) : (
          <MicrophoneIcon size={theme.spacing.xxl} color="ochre" />
        )}
      </TuningGauge>
      <View style={styles.message}>
        {reading ? (
          <TuningVerdict tuning={reading.tuning} />
        ) : (
          <Text color="inkSoft" style={styles.prompt}>
            {prompt}
          </Text>
        )}
      </View>
      <ReadingDetails reading={reading} />
    </Card>
  );
}

function TargetString({ string, isHeard }: { string: GuitarString; isHeard: boolean }) {
  const t = useTunerTranslation();
  return (
    <>
      <NoteName
        note={string.note}
        size={theme.fontSizes.display}
        color={isHeard ? 'ink' : 'inkSoft'}
      />
      <Text variant="label" color="inkSoft">
        {t('stringNumber', { number: string.number })}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  // One height for the prompt and the verdict, so the card does not jump.
  message: { alignItems: 'center', justifyContent: 'center', minHeight: theme.minTouchTarget },
  prompt: { textAlign: 'center' },
});

const cardStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: {},
  tabs: { gap: theme.spacing.sm },
});
