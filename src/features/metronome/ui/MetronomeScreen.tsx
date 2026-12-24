import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useLayoutMode, type LayoutMode } from '@/shared/layout';
import { theme } from '@/shared/theme';
import { Screen } from '@/shared/ui';

import { useMetronomePlayback } from '../state/useMetronomePlayback';
import { useMetronomeTranslation } from '../strings';
import { MetronomeDial, type DialBleed } from './MetronomeDial';
import { TapPad } from './TapPad';
import { TimeSignaturePicker } from './TimeSignaturePicker';
import { TransportControls } from './TransportControls';

export function MetronomeScreen() {
  const t = useMetronomeTranslation();
  const layoutMode = useLayoutMode();
  const { isPlaying, currentBeat, toggle } = useMetronomePlayback();
  const isWide = layoutMode === 'sidebar';
  return (
    <Screen title={t('title')} isTitleHidden>
      <View style={contentStyles[layoutMode]}>
        <MetronomeDial
          isPlaying={isPlaying}
          currentBeat={currentBeat}
          bleed={DIAL_BLEED[layoutMode]}
          style={dialStyles[layoutMode]}
        />
        <View style={controlsStyles[layoutMode]}>
          <TransportControls isPlaying={isPlaying} onToggle={toggle} isLarge={isWide} />
          <TimeSignaturePicker />
          <TapPad isLarge={isWide} />
        </View>
      </View>
    </Screen>
  );
}

/** Room for the strings: the page padding, and on a phone also the space behind the controls. */
const DIAL_BLEED: Record<LayoutMode, DialBleed> = {
  sidebar: { top: theme.spacing.lg, bottom: theme.spacing.lg, side: theme.spacing.lg },
  tabs: { top: theme.spacing.sm, bottom: Infinity, side: Infinity },
};

const MIN_DIAL_SIZE = 232;
const WIDE_CONTROLS_WIDTH = 340;
const MAX_CONTROLS_WIDTH = 400;

const contentStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { flex: 1, flexDirection: 'row', gap: theme.spacing.xxl },
  tabs: { flex: 1, gap: theme.spacing.sm },
});

const dialStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { flex: 1, minHeight: MIN_DIAL_SIZE },
  tabs: { flex: 1, minHeight: MIN_DIAL_SIZE, marginHorizontal: -theme.spacing.md },
});

const controlsStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  sidebar: { width: WIDE_CONTROLS_WIDTH, justifyContent: 'center', gap: theme.spacing.xl },
  tabs: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: MAX_CONTROLS_WIDTH,
    gap: theme.spacing.md,
  },
});
