import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import {
  pathAlong,
  pluckEnvelope,
  setPathData,
  smoothStep,
  useFrameLoop,
  useReducedMotion,
} from '@/shared/motion';
import { Stage } from '@/shared/stage';
import { theme } from '@/shared/theme';

import { SplashBrand } from './SplashBrand';
import { splashColors } from './splashColors';
import { splashConfig } from './splashConfig';
import { createSplashTimeline } from './splashTimeline';

interface SplashOverlayProps {
  onFinish: () => void;
}

const REDUCED_MOTION_MS = 800;
const LINE_WIDTH = 1.4;
const GRADIENT_ID = 'splash-string';

const timeline = createSplashTimeline(splashConfig, { pathAlong, pluckEnvelope, smoothStep });

/** The splash of the native apps, drawn from the same timeline as the one in the static page. */
export function SplashOverlay({ onFinish }: SplashOverlayProps) {
  const { width, height } = useWindowDimensions();
  const isMotionReduced = useReducedMotion();
  const lines = useRef<(Path | null)[]>([]);
  const startedAt = useRef<number | null>(null);
  const [light] = useState(() => new Animated.Value(0));
  const [brandProgress] = useState(() => new Animated.Value(0));

  const drawFrame = useCallback(
    (seconds: number) => {
      startedAt.current ??= seconds;
      const elapsed = seconds - startedAt.current;
      const frame = timeline.getFrame(elapsed, width, height);
      frame.lines.forEach((data, index) => setPathData(lines.current[index] ?? null, data));
      light.setValue(frame.light);
      brandProgress.setValue(frame.mark.opacity);
      if (elapsed < timeline.restSeconds) return true;
      onFinish();
      return false;
    },
    [width, height, light, brandProgress, onFinish],
  );
  useFrameLoop(drawFrame);

  useEffect(() => {
    if (!isMotionReduced) return;
    brandProgress.setValue(1);
    const timer = setTimeout(onFinish, REDUCED_MOTION_MS);
    return () => clearTimeout(timer);
  }, [isMotionReduced, brandProgress, onFinish]);

  const stillSeconds = isMotionReduced ? 2 * timeline.restSeconds : 0;
  const stillFrame = timeline.getFrame(stillSeconds, width, height);

  return (
    <Pressable
      onPress={onFinish}
      style={styles.overlay}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: light }]}>
        <Stage />
      </Animated.View>
      <Svg width={width} height={height} fill="none">
        <Defs>
          <LinearGradient
            id={GRADIENT_ID}
            gradientUnits="userSpaceOnUse"
            x1={0}
            y1={0}
            x2={width}
            y2={0}
          >
            {splashColors.map(({ offset, color }) => (
              <Stop key={offset} offset={offset} stopColor={color} />
            ))}
          </LinearGradient>
        </Defs>
        {stillFrame.lines.map((line, index) => (
          <Path
            key={index}
            ref={(path) => {
              lines.current[index] = path;
            }}
            d={line}
            stroke={`url(#${GRADIENT_ID})`}
            strokeWidth={LINE_WIDTH}
          />
        ))}
      </Svg>
      <SplashBrand layout={timeline.layOut(width, height)} progress={brandProgress} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: theme.colors.night },
});
