import type { ColorName } from '@/shared/theme';

import type { Tuning } from '../domain/tuningReading';

export const tuningColors: Record<Tuning, ColorName> = {
  flat: 'flat',
  'in-tune': 'tuned',
  sharp: 'sharp',
};
