import { useCallback, useState, type PropsWithChildren } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { useSettleAnimation } from '@/shared/motion';

import { SplashOverlay } from './SplashOverlay';

const START_SCALE = 0.96;
const START_SHIFT = 40;
const LEAVING_SPLASH_SCALE = 1.08;

/** Shows the splash in front of the app once, when the app starts; the app then rises from behind. */
export function SplashGate({ children }: PropsWithChildren) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [isGone, setIsGone] = useState(false);
  const leave = useCallback(() => setIsLeaving(true), []);
  const removeOnceHidden = useCallback(() => setIsGone(isLeaving), [isLeaving]);
  const progress = useSettleAnimation(isLeaving ? 1 : 0, { onSettled: removeOnceHidden });

  const follow = (from: number, to: number) =>
    progress.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  const appTransform = [{ translateY: follow(START_SHIFT, 0) }, { scale: follow(START_SCALE, 1) }];
  const splashStyle = {
    opacity: follow(1, 0),
    transform: [{ scale: follow(1, LEAVING_SPLASH_SCALE) }],
  };

  return (
    <View style={styles.gate}>
      <Animated.View style={[styles.gate, { transform: appTransform }]}>{children}</Animated.View>
      {!isGone && (
        <Animated.View style={[StyleSheet.absoluteFill, splashStyle]}>
          <SplashOverlay onFinish={leave} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  gate: { flex: 1 },
});
