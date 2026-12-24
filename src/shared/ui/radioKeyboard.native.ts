import type { PressableProps, ViewProps } from 'react-native';

/** Native platforms already move between radios and select them. */
export const radioGroupKeyboardProps: Pick<ViewProps, 'onKeyDown'> = {};

export function getRadioKeyboardProps(_isSelected: boolean): Pick<PressableProps, 'tabIndex'> {
  return {};
}
