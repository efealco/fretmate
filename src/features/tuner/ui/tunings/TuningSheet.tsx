import { StyleSheet, View } from 'react-native';

import { theme, withAlpha } from '@/shared/theme';
import { BottomSheet, Radio, RadioGroup, Text } from '@/shared/ui';

import {
  formatStringLetters,
  GUITAR_TUNINGS,
  type GuitarTuning,
  type TuningId,
} from '../../domain/guitarTunings';
import { useTunerTranslation } from '../../strings';
import { TuningShape } from './TuningShape';

interface TuningSheetProps {
  isOpen: boolean;
  onClose: () => void;
  selectedId: TuningId;
  onSelect: (tuningId: TuningId) => void;
}

export function TuningSheet({ isOpen, onClose, selectedId, onSelect }: TuningSheetProps) {
  const t = useTunerTranslation();
  return (
    <BottomSheet title={t('tuningChoice')} isOpen={isOpen} onClose={onClose}>
      <Text variant="caption" color="muted" style={styles.hint}>
        {t('tuningChoiceHint')}
      </Text>
      <RadioGroup accessibilityLabel={t('tuningChoice')}>
        {GUITAR_TUNINGS.map((tuning) => (
          <TuningOption
            key={tuning.id}
            tuning={tuning}
            isSelected={tuning.id === selectedId}
            onSelect={() => onSelect(tuning.id)}
          />
        ))}
      </RadioGroup>
    </BottomSheet>
  );
}

interface TuningOptionProps {
  tuning: GuitarTuning;
  isSelected: boolean;
  onSelect: () => void;
}

function TuningOption({ tuning, isSelected, onSelect }: TuningOptionProps) {
  const t = useTunerTranslation();
  const name = t(`tuningName.${tuning.id}`);
  const letters = formatStringLetters(tuning);
  return (
    <Radio
      isSelected={isSelected}
      accessibilityLabel={`${name}, ${letters}`}
      onSelect={onSelect}
      style={[styles.option, isSelected && styles.selectedOption]}
    >
      <View style={[styles.mark, isSelected && styles.selectedMark]} />
      <View style={styles.names}>
        <Text style={styles.name}>{name}</Text>
        <Text variant="number" color="muted" style={styles.letters}>
          {letters}
        </Text>
      </View>
      <TuningShape tuning={tuning} />
    </Radio>
  );
}

const styles = StyleSheet.create({
  hint: { marginBottom: theme.spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    paddingRight: theme.spacing.md,
    borderRadius: theme.radii.md,
  },
  selectedOption: { backgroundColor: withAlpha('amber', 0.1) },
  mark: { alignSelf: 'stretch', width: 4, borderRadius: theme.radii.pill },
  selectedMark: { backgroundColor: theme.colors.amber },
  names: { flex: 1 },
  name: { fontFamily: theme.fonts.strong },
  letters: { fontSize: theme.fontSizes.sm, lineHeight: 20 },
});
