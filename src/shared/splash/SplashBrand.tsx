import { Animated, StyleSheet, View } from 'react-native';

import { LOGO_BOX, LogoMark, WORDMARK_BOX, Wordmark } from '@/shared/brand';

import type { SplashTimeline } from './splashTimeline';

interface SplashBrandProps {
  layout: ReturnType<SplashTimeline['layOut']>;
  /** 0 hides the logo and the name, 1 shows them in place. */
  progress: Animated.Value;
}

const RISE = 34;

export function SplashBrand({ layout: { mark, name }, progress }: SplashBrandProps) {
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [RISE, 0] });
  const markHeight = LOGO_BOX.height * mark.scale;
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { opacity: progress, transform: [{ translateY }] }]}
    >
      <View style={[styles.part, { top: mark.y - markHeight / 2 }]}>
        <LogoMark height={markHeight} />
      </View>
      <View style={[styles.part, { top: name.y + WORDMARK_BOX.y * name.scale }]}>
        <Wordmark height={WORDMARK_BOX.height * name.scale} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  part: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
