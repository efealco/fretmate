import type { KeyboardEvent } from 'react';

import { getRadioKeyboardProps, radioGroupKeyboardProps } from './radioKeyboard.web';

const RADIO_COUNT = 3;

/** Presses a key while the radio at `focusedIndex` has the focus. */
function pressKey(key: string, focusedIndex: number, modifiers: Partial<KeyboardEvent> = {}) {
  const radios = Array.from({ length: RADIO_COUNT }, () => ({
    focus: jest.fn(),
    click: jest.fn(),
  }));
  const preventDefault = jest.fn();
  const event = {
    key,
    ...modifiers,
    target: radios[focusedIndex],
    currentTarget: { querySelectorAll: () => radios },
    preventDefault,
  };
  radioGroupKeyboardProps.onKeyDown(event as unknown as KeyboardEvent<HTMLElement>);

  const indexesOf = (method: 'focus' | 'click') =>
    radios.flatMap((radio, index) => (radio[method].mock.calls.length > 0 ? [index] : []));
  return { focused: indexesOf('focus'), selected: indexesOf('click'), preventDefault };
}

describe('radio group keyboard on the web', () => {
  it.each([
    ['Space', ' ', 1, 1],
    ['ArrowRight', 'ArrowRight', 0, 1],
    ['ArrowDown', 'ArrowDown', 1, 2],
    ['ArrowLeft', 'ArrowLeft', 2, 1],
    ['ArrowUp', 'ArrowUp', 1, 0],
    ['ArrowRight on the last radio', 'ArrowRight', 2, 0],
    ['ArrowLeft on the first radio', 'ArrowLeft', 0, 2],
  ])('%s focuses and selects the right radio', (_name, key, focusedIndex, expectedIndex) => {
    const { focused, selected, preventDefault } = pressKey(key, focusedIndex);

    expect(focused).toEqual([expectedIndex]);
    expect(selected).toEqual([expectedIndex]);
    expect(preventDefault).toHaveBeenCalled();
  });

  it.each([
    ['other keys', 'Tab', {}],
    ['browser shortcuts', 'ArrowLeft', { altKey: true }],
  ])('leaves %s to the browser', (_name, key, modifiers) => {
    const { selected, preventDefault } = pressKey(key, 1, modifiers);

    expect(selected).toEqual([]);
    expect(preventDefault).not.toHaveBeenCalled();
  });

  it('makes only the selected radio a tab stop', () => {
    expect(getRadioKeyboardProps(true).tabIndex).toBe(0);
    expect(getRadioKeyboardProps(false).tabIndex).toBe(-1);
  });
});
