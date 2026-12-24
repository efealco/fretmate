import type { KeyboardEvent } from 'react';

const SELECT_KEY = ' ';

const ARROW_STEPS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

/** Position of the radio that `key` selects, or null when the key means nothing to the group. */
function getTargetIndex(key: string, focusedIndex: number, radioCount: number): number | null {
  if (key === SELECT_KEY) return focusedIndex;
  const step = ARROW_STEPS[key];
  return step === undefined ? null : (focusedIndex + step + radioCount) % radioCount;
}

/** Browser shortcuts such as Alt + Left must keep working. */
function hasModifier({ altKey, ctrlKey, metaKey }: KeyboardEvent): boolean {
  return altKey || ctrlKey || metaKey;
}

function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
  if (hasModifier(event)) return;

  const radios = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'));
  const focusedIndex = radios.findIndex((radio) => radio === event.target);
  if (focusedIndex === -1) return;

  const targetIndex = getTargetIndex(event.key, focusedIndex, radios.length);
  if (targetIndex === null) return;

  // The same keys would scroll the page.
  event.preventDefault();
  radios[targetIndex]?.focus();
  radios[targetIndex]?.click();
}

/** React Native Web presses a radio on Enter only; browsers give native radios these keys. */
export const radioGroupKeyboardProps = { onKeyDown: handleKeyDown };

/** Tab stops once per group, at the selected radio; the arrow keys reach the others. */
export function getRadioKeyboardProps(isSelected: boolean) {
  return { tabIndex: isSelected ? 0 : -1 };
}
