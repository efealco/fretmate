import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Text, type IconProps } from '@/shared/ui';

import type { Tuning } from '../domain/tuningReading';
import { useTunerTranslation } from '../strings';
import { ArrowDownIcon, ArrowUpIcon, CheckIcon } from './tunerIcons';
import { tuningColors } from './tuningColors';

const ICON_SIZE = 18;

const verdictIcons: Record<Tuning, ComponentType<IconProps>> = {
  flat: ArrowUpIcon,
  'in-tune': CheckIcon,
  sharp: ArrowDownIcon,
};

/** Says in words, shape and colour whether to tighten or loosen the string. */
export function TuningVerdict({ tuning }: { tuning: Tuning }) {
  const t = useTunerTranslation();
  const VerdictIcon = verdictIcons[tuning];
  const isInTune = tuning === 'in-tune';
  return (
    <View style={[styles.verdict, isInTune && styles.inTune]}>
      <VerdictIcon size={ICON_SIZE} color={isInTune ? 'night' : tuningColors[tuning]} />
      <Text variant="label" color={isInTune ? 'night' : 'cream'}>
        {t(`tuning.${tuning}`)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  verdict: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.raised,
  },
  inTune: { backgroundColor: theme.colors.tuned },
});
