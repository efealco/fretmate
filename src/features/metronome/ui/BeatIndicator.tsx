import { StyleSheet, View } from 'react-native';

import { theme, type ColorName } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { BeatPulse } from './BeatPulse';
import { useReducedMotion } from './useReducedMotion';

interface BeatIndicatorProps {
  count: number;
  isAccented: boolean;
  isCurrent: boolean;
}

interface BeatColors {
  ring: ColorName;
  fill: ColorName;
  content: ColorName;
}

const REGULAR_COLORS: BeatColors = { ring: 'blue', fill: 'blueDeep', content: 'paper' };
const ACCENT_COLORS: BeatColors = { ring: 'terracotta', fill: 'ochre', content: 'ink' };

/** The current beat is filled and underlined, so it stands out without relying on colour. */
export function BeatIndicator({ count, isAccented, isCurrent }: BeatIndicatorProps) {
  const isMotionReduced = useReducedMotion();
  const colors = isAccented ? ACCENT_COLORS : REGULAR_COLORS;
  const fill = isCurrent ? colors.fill : 'paper';

  return (
    <View style={styles.beat}>
      <View style={styles.discArea}>
        {isCurrent && !isMotionReduced && <BeatPulse color={colors.fill} />}
        <View
          style={[
            styles.disc,
            isAccented && styles.accentedDisc,
            { borderColor: theme.colors[colors.ring], backgroundColor: theme.colors[fill] },
          ]}
        >
          <Text variant="number" color={isCurrent ? colors.content : 'inkSoft'}>
            {count}
          </Text>
        </View>
      </View>
      <View style={[styles.underline, isCurrent && styles.currentUnderline]} />
    </View>
  );
}

const MAX_DISC_SIZE = 44;
const UNDERLINE_SIZE = { width: 16, height: 3 };

const styles = StyleSheet.create({
  beat: { flex: 1, maxWidth: MAX_DISC_SIZE, alignItems: 'center', gap: theme.spacing.sm },
  discArea: { width: '100%', aspectRatio: 1 },
  disc: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: theme.radii.pill,
  },
  accentedDisc: { borderWidth: 3 },
  underline: { ...UNDERLINE_SIZE, borderRadius: theme.radii.pill },
  currentUnderline: { backgroundColor: theme.colors.ink },
});
