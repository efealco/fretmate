import { useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useLayoutMode, type LayoutMode } from '@/shared/layout';
import { theme } from '@/shared/theme';
import { Screen } from '@/shared/ui';

import { useSettledValue } from '../state/useSettledValue';
import { useTuner } from '../state/useTuner';
import { useTuningChoice } from '../state/useTuningChoice';
import { useTunerTranslation } from '../strings';
import { Announcement } from './Announcement';
import { MicrophoneButton } from './MicrophoneButton';
import { GuitarNeck } from './neck/GuitarNeck';
import { Readout } from './Readout';
import {
  describeForScreenReader,
  describeHeadline,
  describePrompt,
  isMicrophoneProblem,
} from './tunerMessages';
import { getReadoutSizes } from './tunerSizes';
import { TuningButton } from './tunings/TuningButton';
import { TuningSheet } from './tunings/TuningSheet';
import { useMeasuredSize } from './useMeasuredSize';
import { SoundLine } from './waves/SoundLine';

const ANNOUNCEMENT_DELAY_MS = 1000;
const INITIAL_SIZE = { width: 342, height: 590 };

export function TunerScreen() {
  const t = useTunerTranslation();
  const layoutMode = useLayoutMode();
  const [size, measure] = useMeasuredSize(INITIAL_SIZE);
  const [isChoosingTuning, setIsChoosingTuning] = useState(false);
  const [tuning, chooseTuning] = useTuningChoice();
  const tuner = useTuner(tuning);
  const { status, reading, loudness, lockedString, lockString, start, stop } = tuner;
  const announcement = useSettledValue(describeForScreenReader(tuner, t), ANNOUNCEMENT_DELAY_MS);

  const { noteSize, waveHeight } = getReadoutSizes(layoutMode, size.height);
  const microphoneButton = <MicrophoneButton status={status} start={start} stop={stop} />;

  return (
    <Screen title={t('title')} isTitleHidden>
      <View onLayout={measure} style={[styles.tuner, tunerStyles[layoutMode]]}>
        <View style={soundStyles[layoutMode]}>
          <View style={styles.centered}>
            <TuningButton tuning={tuning} onPress={() => setIsChoosingTuning(true)} />
          </View>
          <Readout
            reading={reading}
            lockedString={isMicrophoneProblem(status) ? null : lockedString}
            headline={describeHeadline(status, t)}
            prompt={describePrompt(tuner, t)}
            noteSize={noteSize}
          />
          <SoundLine tuner={tuner} height={waveHeight} />
          {layoutMode === 'sidebar' && <View style={styles.centered}>{microphoneButton}</View>}
        </View>
        <View style={neckStyles[layoutMode]}>
          <GuitarNeck
            strings={tuning.strings}
            lockedString={lockedString}
            reading={reading}
            loudness={loudness}
            isDimmed={isMicrophoneProblem(status)}
            onLock={lockString}
          />
          {layoutMode === 'tabs' && (
            <View style={[styles.centered, styles.overNeck]}>{microphoneButton}</View>
          )}
        </View>
      </View>
      <TuningSheet
        isOpen={isChoosingTuning}
        onClose={() => setIsChoosingTuning(false)}
        selectedId={tuning.id}
        onSelect={chooseTuning}
      />
      <Announcement message={announcement} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  tuner: { flex: 1 },
  centered: { alignItems: 'center' },
  // The neck has faded into the dark down there, and the strings stay free to tap above it.
  overNeck: { position: 'absolute', left: 0, right: 0, bottom: 0, pointerEvents: 'box-none' },
});

const tunerStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  tabs: {},
  sidebar: { flexDirection: 'row', gap: theme.spacing.lg },
});

const soundStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  tabs: { gap: theme.spacing.xs },
  sidebar: { flex: 1, justifyContent: 'center', gap: theme.spacing.md },
});

const neckStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  // From edge to edge of the screen, across its padding.
  // The waves pass just behind the crown of the headstock.
  tabs: { flex: 1, minHeight: 270, marginTop: -20, marginHorizontal: -theme.spacing.lg },
  sidebar: { flex: 1, minHeight: 440 },
});
