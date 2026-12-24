import { useRef, type ComponentRef } from 'react';
import { StyleSheet, View, type AccessibilityActionEvent, type ViewStyle } from 'react-native';

import { theme } from '@/shared/theme';

import { MAX_TEMPO, MIN_TEMPO } from '../domain/tempo';
import { getTempoName } from '../domain/tempoName';
import { useDesktopTempoInput } from '../state/useDesktopTempoInput';
import { useDialDrag } from '../state/useDialDrag';
import { useMetronomeSettings } from '../state/useMetronomeSettings';
import { useMetronomeTranslation } from '../strings';
import { DialRing } from './DialRing';

interface TempoSliderProps {
  radius: number;
  onFocusChange: (isFocused: boolean) => void;
}

const ACCESSIBILITY_STEPS: Readonly<Record<string, number>> = { increment: 1, decrement: -1 };
const accessibilityActions = Object.keys(ACCESSIBILITY_STEPS).map((name) => ({ name }));

/** The whole dial can be grabbed and turned. */
export function TempoSlider({ radius, onFocusChange }: TempoSliderProps) {
  const t = useMetronomeTranslation();
  const dial = useRef<ComponentRef<typeof View>>(null);
  const { tempo, adjustTempo } = useMetronomeSettings();
  const { isDragging, handlers } = useDialDrag(radius);
  useDesktopTempoInput(dial);

  const handleAccessibilityAction = ({ nativeEvent }: AccessibilityActionEvent) =>
    adjustTempo(ACCESSIBILITY_STEPS[nativeEvent.actionName] ?? 0);

  return (
    <View
      ref={dial}
      accessible
      tabIndex={0}
      role="slider"
      aria-label={t('tempo')}
      aria-valuemin={MIN_TEMPO}
      aria-valuemax={MAX_TEMPO}
      aria-valuenow={tempo}
      aria-valuetext={t('tempoValue', { tempo, name: getTempoName(tempo) })}
      accessibilityActions={accessibilityActions}
      onAccessibilityAction={handleAccessibilityAction}
      onFocus={() => onFocusChange(true)}
      onBlur={() => onFocusChange(false)}
      style={[styles.dial, webDragStyle]}
      {...handlers}
    >
      <DialRing radius={radius} tempo={tempo} isDragging={isDragging} />
    </View>
  );
}

/** Keeps browsers from scrolling or selecting text during a drag; native ignores both. */
const webDragStyle = { touchAction: 'none', userSelect: 'none' } as ViewStyle;

const styles = StyleSheet.create({
  dial: { borderRadius: theme.radii.pill, cursor: 'pointer' },
});
