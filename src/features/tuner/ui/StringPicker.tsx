import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useLayoutMode, type LayoutMode } from '@/shared/layout';
import { theme } from '@/shared/theme';
import { Radio, RadioGroup, RadioPill, Text } from '@/shared/ui';

import { STANDARD_TUNING, type GuitarString } from '../domain/guitarStrings';
import { formatNote } from '../domain/note';
import { useTunerTranslation } from '../strings';
import { NoteName } from './NoteName';

interface StringPickerProps {
  lockedString: GuitarString | null;
  /** The string that the current reading belongs to. */
  readString: GuitarString | null;
  onLock: (string: GuitarString | null) => void;
}

export function StringPicker({ lockedString, readString, onLock }: StringPickerProps) {
  const t = useTunerTranslation();
  const layoutMode = useLayoutMode();
  const isAutomatic = lockedString === null;
  return (
    <RadioGroup accessibilityLabel={t('stringSelection')} style={pickerStyles[layoutMode]}>
      <View style={styles.header}>
        <Text variant="label">{t('stringSelection')}</Text>
        <RadioPill
          label={t('automatic')}
          isSelected={isAutomatic}
          onSelect={() => onLock(null)}
          style={styles.surface}
        />
      </View>
      <View style={styles.strings}>
        {STANDARD_TUNING.map((string) => (
          <StringChoice
            key={string.number}
            string={string}
            isLocked={string === lockedString}
            isHeard={isAutomatic && string === readString}
            onLock={onLock}
            style={stringStyles[layoutMode]}
          />
        ))}
      </View>
      <Text variant="caption" color="muted">
        {t('stringSelectionHint')}
      </Text>
    </RadioGroup>
  );
}

interface StringChoiceProps {
  string: GuitarString;
  isLocked: boolean;
  isHeard: boolean;
  onLock: (string: GuitarString) => void;
  style: ViewStyle;
}

function StringChoice({ string, isLocked, isHeard, onLock, style }: StringChoiceProps) {
  const t = useTunerTranslation();
  const { number, note } = string;
  return (
    <Radio
      isSelected={isLocked}
      accessibilityLabel={t('stringName', { number, note: formatNote(note) })}
      onSelect={() => onLock(string)}
      style={[styles.surface, styles.string, isLocked && styles.lockedString, style]}
    >
      <NoteName note={note} size={theme.fontSizes.lg} color={isLocked ? 'night' : 'cream'} />
      {isHeard && <View style={styles.heardMark} />}
    </Radio>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  strings: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  surface: {
    borderWidth: 1,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.raised,
  },
  string: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: theme.minTouchTarget,
    borderRadius: theme.radii.md,
  },
  lockedString: { borderColor: theme.colors.cream, backgroundColor: theme.colors.cream },
  heardMark: {
    position: 'absolute',
    bottom: theme.spacing.xs,
    width: theme.spacing.lg,
    height: 3,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.amber,
  },
});

const pickerStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  tabs: { gap: theme.spacing.sm },
  sidebar: { gap: theme.spacing.md },
});

/** One row under the display on a phone, two rows of three in the narrow side column. */
const stringStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  tabs: { flex: 1 },
  sidebar: { flexGrow: 1, flexBasis: '30%', minHeight: 56 },
});
