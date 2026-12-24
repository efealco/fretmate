import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useLayoutMode, type LayoutMode } from '@/shared/layout';
import { theme } from '@/shared/theme';
import { Screen } from '@/shared/ui';

import { useSettledValue } from '../state/useSettledValue';
import { useTuner } from '../state/useTuner';
import { useTunerTranslation } from '../strings';
import { Announcement } from './Announcement';
import { MicrophoneButton } from './MicrophoneButton';
import { MicrophoneProblem } from './MicrophoneProblem';
import { StringPicker } from './StringPicker';
import { describeForScreenReader, describePrompt, isMicrophoneProblem } from './tunerMessages';
import { TuningDisplay } from './TuningDisplay';

const ANNOUNCEMENT_DELAY_MS = 1000;

export function TunerScreen() {
  const t = useTunerTranslation();
  const layoutMode = useLayoutMode();
  const tuner = useTuner();
  const { status, reading, lockedString, lockString, start, stop } = tuner;
  const announcement = useSettledValue(describeForScreenReader(tuner, t), ANNOUNCEMENT_DELAY_MS);

  return (
    <Screen title={t('title')}>
      <View style={layoutStyles[layoutMode]}>
        <View style={displayStyles[layoutMode]}>
          {isMicrophoneProblem(status) ? (
            <MicrophoneProblem reason={status} />
          ) : (
            <TuningDisplay
              reading={reading}
              lockedString={lockedString}
              prompt={describePrompt(tuner, t)}
            />
          )}
        </View>
        <View style={controlStyles[layoutMode]}>
          <MicrophoneButton status={status} start={start} stop={stop} />
          <StringPicker
            lockedString={lockedString}
            readString={reading?.string ?? null}
            onLock={lockString}
          />
        </View>
      </View>
      <Announcement message={announcement} />
    </Screen>
  );
}

// The phone spacing is tight so that the strings stay above the tab bar without scrolling.
const layoutStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.lg },
  tabs: { gap: theme.spacing.md },
});

const displayStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { flex: 3 },
  tabs: {},
});

const controlStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { flex: 2, gap: theme.spacing.lg },
  tabs: { gap: theme.spacing.md },
});
