import { StyleSheet } from 'react-native';

import { theme, withAlpha } from '@/shared/theme';
import { Radio, Text } from '@/shared/ui';

import type { NeckFit } from './neckGeometry';

interface AutomaticPlateProps {
  fit: NeckFit;
  label: string;
  isSelected: boolean;
  onSelect: () => void;
}

/** Middle of the headstock's crown, in units above the nut. */
const CROWN_Y = -170;
const WIDTH = 104;

/** Sits where a guitar carries its maker's name: the choice to let the tuner find the string. */
export function AutomaticPlate({ fit, label, isSelected, onSelect }: AutomaticPlateProps) {
  const { origin, scale } = fit;
  return (
    <Radio
      isSelected={isSelected}
      onSelect={onSelect}
      style={[
        styles.plate,
        {
          left: origin.x - WIDTH / 2,
          top: origin.y + CROWN_Y * scale - theme.minTouchTarget / 2,
        },
      ]}
    >
      <Text
        variant="label"
        color={isSelected ? 'night' : 'cream'}
        style={[styles.label, isSelected && styles.selectedLabel]}
      >
        {label}
      </Text>
    </Radio>
  );
}

const styles = StyleSheet.create({
  plate: {
    position: 'absolute',
    width: WIDTH,
    height: theme.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 3,
    borderRadius: theme.radii.pill,
    borderWidth: 1,
    borderColor: withAlpha('cream', 0.4),
    backgroundColor: withAlpha('night', 0.6),
    overflow: 'hidden',
  },
  selectedLabel: { borderColor: theme.colors.cream, backgroundColor: theme.colors.cream },
});
