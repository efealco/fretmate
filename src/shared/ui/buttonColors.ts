import type { ColorName } from '@/shared/theme';

export type ButtonVariant = 'primary' | 'secondary';

interface ButtonColors {
  background: ColorName;
  border: ColorName;
  content: ColorName;
}

export const buttonColors: Record<ButtonVariant, ButtonColors> = {
  primary: { background: 'amber', border: 'amber', content: 'night' },
  secondary: { background: 'raised', border: 'line', content: 'cream' },
};
