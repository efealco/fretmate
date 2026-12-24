import { useState } from 'react';
import {
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { getMeter } from '../domain/timeSignature';
import { useMetronomeSettings } from '../state/useMetronomeSettings';
import { BeatRing } from './BeatRing';
import { DialLight } from './DialLight';
import { FIELD_REACH } from './beatWaves';
import { StringField } from './StringField';
import { TempoReadout } from './TempoReadout';
import { TempoSlider } from './TempoSlider';

export interface DialBleed {
  top: number;
  bottom: number;
  side: number;
}

interface MetronomeDialProps {
  isPlaying: boolean;
  currentBeat: number | null;
  /** Free space around it that the strings may reach into. */
  bleed: DialBleed;
  style: StyleProp<ViewStyle>;
}

interface Size {
  width: number;
  height: number;
}

const AREA_ID = 'dial-area';
const MAX_RADIUS = 290;
/** The rest of the space shows the innermost strings. */
const DIAL_SHARE = 0.9;

/** As large as its container allows. */
export function MetronomeDial({ isPlaying, currentBeat, bleed, style }: MetronomeDialProps) {
  const { tempo, timeSignature } = useMetronomeSettings();
  const { beatsPerBar, beatUnit } = getMeter(timeSignature);
  const [area, setArea] = useState<Size | null>(null);
  const [isSliderFocused, setIsSliderFocused] = useState(false);

  const measure = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    // A screen behind the current one measures as empty; the dial keeps its size until it is back.
    if (layout.width === 0 || layout.height === 0) return;
    setArea({ width: layout.width, height: layout.height });
  };

  if (area === null) return <View testID={AREA_ID} style={style} onLayout={measure} />;

  const radius = Math.min(
    MAX_RADIUS,
    Math.floor((Math.min(area.width, area.height) * DIAL_SHARE) / 2),
  );
  const getRoom = (length: number, extra: number) =>
    Math.min(radius * FIELD_REACH, length / 2 + extra);
  return (
    <View testID={AREA_ID} style={[styles.area, style]} onLayout={measure}>
      <StringField
        dialRadius={radius}
        top={getRoom(area.height, bleed.top)}
        bottom={getRoom(area.height, bleed.bottom)}
        side={getRoom(area.width, bleed.side)}
        beatsPerBar={beatsPerBar}
        currentBeat={currentBeat}
      />
      <View style={{ width: 2 * radius, height: 2 * radius }}>
        <TempoSlider radius={radius} onFocusChange={setIsSliderFocused} />
        <DialLight radius={radius} isOn={isPlaying} />
        <BeatRing dialRadius={radius} beatsPerBar={beatsPerBar} currentBeat={currentBeat} />
        <TempoReadout
          dialRadius={radius}
          tempo={tempo}
          beatUnit={beatUnit}
          isAnnounced={!isSliderFocused}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { alignItems: 'center', justifyContent: 'center' },
});
