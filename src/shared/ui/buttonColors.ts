import type { ColorName } from '@/shared/theme';

export type ButtonVariant = 'primary' | 'secondary';

interface ButtonColors {
  background: ColorName;
  border: ColorName;
  content: ColorName;
}

export const buttonColors: Record<ButtonVariant, ButtonColors> = {
  primary: { background: 'blueDeep', border: 'blueDeep', content: 'paper' },
  secondary: { background: 'paper', border: 'line', content: 'ink' },
};
