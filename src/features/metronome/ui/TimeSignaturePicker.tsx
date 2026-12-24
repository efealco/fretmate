import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { SegmentedControl, Text, type SegmentOption } from '@/shared/ui';

import { getMeter, TIME_SIGNATURES, type TimeSignature } from '../domain/timeSignature';
import { useMetronomeSettings } from '../state/useMetronomeSettings';
import { useMetronomeTranslation } from '../strings';

const options: SegmentOption<TimeSignature>[] = TIME_SIGNATURES.map((timeSignature) => ({
  value: timeSignature,
  label: timeSignature,
}));

export function TimeSignaturePicker() {
  const t = useMetronomeTranslation();
  const { timeSignature, setTimeSignature } = useMetronomeSettings();
  const { beatUnit } = getMeter(timeSignature);
  return (
    <View style={styles.picker}>
      <SegmentedControl
        accessibilityLabel={t('timeSignature')}
        options={options}
        value={timeSignature}
        onChange={setTimeSignature}
        style={styles.control}
      />
      <Text variant="caption" color="inkSoft">
        {t(beatUnit === 'eighth' ? 'eighthBeat' : 'quarterBeat')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  picker: { alignItems: 'center', gap: theme.spacing.sm },
  control: { alignSelf: 'center' },
});
