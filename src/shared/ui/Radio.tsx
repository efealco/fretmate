import type { PropsWithChildren } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { getRadioKeyboardProps } from './radioKeyboard';

export interface RadioProps {
  isSelected: boolean;
  onSelect: () => void;
  /** Spoken name when the content is not text or too short to stand alone. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** One choice of a `RadioGroup`, without a look of its own. */
export function Radio({
  isSelected,
  onSelect,
  accessibilityLabel,
  style,
  children,
}: PropsWithChildren<RadioProps>) {
  return (
    <Pressable
      role="radio"
      aria-checked={isSelected}
      aria-label={accessibilityLabel}
      onPress={onSelect}
      style={style}
      {...getRadioKeyboardProps(isSelected)}
    >
      {children}
    </Pressable>
  );
}
