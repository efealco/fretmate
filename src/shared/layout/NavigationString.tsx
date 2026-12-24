import { useState } from 'react';
import { Animated, StyleSheet, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';

import type { LayoutMode } from '@/shared/device';
import { StringWave, useSettleAnimation } from '@/shared/motion';
import { theme } from '@/shared/theme';

import { navigationItems } from './navigationItems';

interface NavigationStringProps {
  layoutMode: LayoutMode;
  currentIndex: number;
}

const LIGHT = { width: 72, height: 58, slideWidth: 34, slideHeight: 5 } as const;
/** Room for the string to swing on either side. */
const STRING_ROOM = 12;
const STRING_SWING = 5;

/**
 * Marks the current screen: a guitar slide that glides along a string and lights the item below.
 * It lies along the top of the floating bar and, turned by a quarter, down the edge of the rail.
 */
export function NavigationString({ layoutMode, currentIndex }: NavigationStringProps) {
  const [length, setLength] = useState(0);
  const position = useSettleAnimation(currentIndex);
  const isVertical = layoutMode === 'sidebar';

  const measure = ({ nativeEvent }: LayoutChangeEvent) =>
    setLength(isVertical ? nativeEvent.layout.height : nativeEvent.layout.width);
  const itemLength = length / navigationItems.length;
  const offset = Animated.add(Animated.multiply(position, itemLength), itemLength / 2);

  return (
    <View style={containerStyles[layoutMode]} onLayout={measure} aria-hidden>
      {length > 0 && (
        <>
          <RestingString length={length} isVertical={isVertical} pluckKey={currentIndex} />
          <Animated.View
            style={[
              slideStyles[layoutMode],
              { transform: [isVertical ? { translateY: offset } : { translateX: offset }] },
            ]}
          >
            <Slide isVertical={isVertical} />
          </Animated.View>
        </>
      )}
    </View>
  );
}

interface RestingStringProps {
  length: number;
  isVertical: boolean;
  pluckKey: number;
}

function RestingString({ length, isVertical, pluckKey }: RestingStringProps) {
  const start = { x: isVertical ? STRING_ROOM : 0, y: isVertical ? 0 : STRING_ROOM };
  const end = isVertical ? { ...start, y: length } : { ...start, x: length };
  return (
    <Svg
      width={isVertical ? 2 * STRING_ROOM : length}
      height={isVertical ? length : 2 * STRING_ROOM}
      style={isVertical ? styles.verticalString : styles.horizontalString}
    >
      <StringWave
        from={start}
        to={end}
        color="muted"
        strokeWidth={1}
        amplitude={STRING_SWING}
        pluckKey={pluckKey}
      />
    </Svg>
  );
}

/** Drawn for the bar, with the light falling downwards, and turned for the rail. */
function Slide({ isVertical }: { isVertical: boolean }) {
  const { width, height, slideWidth, slideHeight } = LIGHT;
  const slideLeft = (width - slideWidth) / 2;
  const lightCone = `${slideLeft},0 ${slideLeft + slideWidth},0 ${width},${height} 0,${height}`;
  return (
    <Svg width={width} height={height} style={[styles.slide, isVertical && styles.turnedSlide]}>
      <Defs>
        <LinearGradient id="slide-light" x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={theme.colors.amber} stopOpacity={0.34} />
          <Stop offset={1} stopColor={theme.colors.amber} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Polygon points={lightCone} fill="url(#slide-light)" />
      <Rect
        x={slideLeft}
        width={slideWidth}
        height={slideHeight}
        rx={slideHeight / 2}
        fill={theme.colors.amber}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  horizontalString: { position: 'absolute', left: 0, top: -STRING_ROOM },
  verticalString: { position: 'absolute', top: 0, left: -STRING_ROOM },
  // The slide straddles the string; its middle marks the position.
  slide: {
    position: 'absolute',
    left: -LIGHT.width / 2,
    top: -LIGHT.slideHeight / 2,
    transformOrigin: `50% ${LIGHT.slideHeight / 2}px`,
  },
  turnedSlide: { transform: [{ rotate: '90deg' }] },
});

const containerStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  tabs: { position: 'absolute', top: 0, left: 0, right: 0, height: 0 },
  sidebar: { position: 'absolute', top: 0, bottom: 0, right: 0, width: 0 },
});

const slideStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  tabs: { position: 'absolute', left: 0, top: 0 },
  sidebar: { position: 'absolute', left: 0, top: 0 },
});
