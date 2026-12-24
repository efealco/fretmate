import { StyleSheet } from 'react-native';

import { SegmentedControl, type SegmentOption } from '@/shared/ui';

import { getMeter, TIME_SIGNATURES, type TimeSignature } from '../domain/timeSignature';
import { useMetronomeSettings } from '../state/useMetronomeSettings';
import { useMetronomeTranslation } from '../strings';

export function TimeSignaturePicker() {
  const t = useMetronomeTranslation();
  const { timeSignature, setTimeSignature } = useMetronomeSettings();
  const options: SegmentOption<TimeSignature>[] = TIME_SIGNATURES.map((signature) => ({
    value: signature,
    label: signature,
    accessibilityLabel: t(
      getMeter(signature).beatUnit === 'eighth' ? 'eighthBeat' : 'quarterBeat',
      { signature },
    ),
  }));
  return (
    <SegmentedControl
      accessibilityLabel={t('timeSignature')}
      options={options}
      value={timeSignature}
      onChange={setTimeSignature}
      style={styles.control}
    />
  );
}

const styles = StyleSheet.create({
  control: { alignSelf: 'stretch' },
});
