import type { PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { radioGroupKeyboardProps } from './radioKeyboard';

export interface RadioGroupProps {
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
}

/** Holds `Radio`s, at any depth. One of them must be selected: that one takes the keyboard focus. */
export function RadioGroup({
  accessibilityLabel,
  style,
  children,
}: PropsWithChildren<RadioGroupProps>) {
  return (
    <View
      role="radiogroup"
      aria-label={accessibilityLabel}
      style={style}
      {...radioGroupKeyboardProps}
    >
      {children}
    </View>
  );
}
