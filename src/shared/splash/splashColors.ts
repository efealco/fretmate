import { theme } from '@/shared/theme';

/** Cold to hot from left to right, the way pitch is coloured in the tuner. */
export const splashColors = [
  { offset: 0, color: theme.colors.deepBlue },
  { offset: 0.22, color: theme.colors.flat },
  { offset: 0.48, color: theme.colors.cream },
  { offset: 0.72, color: theme.colors.amber },
  { offset: 1, color: theme.colors.sharp },
] as const;

/** Wide faint strokes that make the lines glow, one for each string at first. */
export const HALO_COUNT = 6;
