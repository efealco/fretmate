import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useLayoutMode, type LayoutMode } from '@/shared/layout';
import { theme } from '@/shared/theme';
import { Panel, Screen } from '@/shared/ui';

import { getMeter } from '../domain/timeSignature';
import { useMetronomePlayback } from '../state/useMetronomePlayback';
import { useMetronomeSettings } from '../state/useMetronomeSettings';
import { useMetronomeTranslation } from '../strings';
import { BeatRow } from './BeatRow';
import { TapTempo } from './TapTempo';
import { TempoDisplay } from './TempoDisplay';
import { TimeSignaturePicker } from './TimeSignaturePicker';
import { TransportControls } from './TransportControls';

export function MetronomeScreen() {
  const t = useMetronomeTranslation();
  const layoutMode = useLayoutMode();
  const SettingsPanel = layoutMode === 'sidebar' ? Panel : View;
  const { tempo, timeSignature } = useMetronomeSettings();
  const { isPlaying, currentBeat, toggle } = useMetronomePlayback();
  return (
    <Screen title={t('title')}>
      <View style={contentStyles[layoutMode]}>
        <Panel style={cardStyles[layoutMode]}>
          <BeatRow beatsPerBar={getMeter(timeSignature).beatsPerBar} currentBeat={currentBeat} />
          <TempoDisplay tempo={tempo} />
          <TransportControls isPlaying={isPlaying} onToggle={toggle} />
        </Panel>
        <SettingsPanel style={settingsStyles[layoutMode]}>
          <TimeSignaturePicker />
          <TapTempo />
        </SettingsPanel>
      </View>
    </Screen>
  );
}

const contentStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { flexDirection: 'row', gap: theme.spacing.lg },
  tabs: { gap: theme.spacing.lg },
});

const cardStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { flex: 1, gap: theme.spacing.lg },
  tabs: { paddingHorizontal: theme.spacing.md },
});

const settingsStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { justifyContent: 'center', gap: theme.spacing.xl },
  tabs: { gap: theme.spacing.md },
});
