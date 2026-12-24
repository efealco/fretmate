import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { theme, withAlpha } from '@/shared/theme';

import { Navigation } from './Navigation';

const BAR_HEIGHT = 66;
const MAX_BAR_WIDTH = 440;
const EDGE_GAP = theme.spacing.md;
/** The dusk behind the bar starts where the content of a screen ends at the latest. */
const DUSK_RISE = EDGE_GAP;

/** Height that the floating bar and the gaps around it take from the bottom of the screens. */
export function useTabBarInset(): number {
  const { bottom } = useSafeAreaInsets();
  return BAR_HEIGHT + 2 * EDGE_GAP + bottom;
}

/** Floats above the screens, which scroll behind it. */
export function TabBar() {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[styles.dock, { paddingBottom: EDGE_GAP + bottom }]}>
      <Dusk />
      <View style={styles.bar}>
        <Navigation layoutMode="tabs" />
      </View>
    </View>
  );
}

/** Lets what scrolls behind the bar sink into the dark instead of being cut off by it. */
function Dusk() {
  return (
    <View style={styles.dusk} aria-hidden>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
            <Stop offset={0} stopColor={theme.colors.night} stopOpacity={0} />
            <Stop offset={0.65} stopColor={theme.colors.night} stopOpacity={0.9} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#dusk)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: EDGE_GAP,
    pointerEvents: 'box-none',
  },
  dusk: { ...StyleSheet.absoluteFill, top: -DUSK_RISE, pointerEvents: 'none' },
  bar: {
    width: '100%',
    maxWidth: MAX_BAR_WIDTH,
    height: BAR_HEIGHT,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radii.lg,
    backgroundColor: theme.colors.surface,
    boxShadow: `0px 14px 34px ${withAlpha('night', 0.8)}`,
  },
});
