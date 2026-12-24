import type { ComponentType } from 'react';

import type { IconProps } from '@/shared/ui';

import { MetronomeIcon, PracticeLogIcon, TuningForkIcon } from './navigationIcons';

interface NavigationItem {
  /** Tab name and translation key. */
  name: 'tuner' | 'metronome' | 'practice';
  href: '/' | '/metronome' | '/practice';
  icon: ComponentType<IconProps>;
}

export const navigationItems: readonly NavigationItem[] = [
  { name: 'tuner', href: '/', icon: TuningForkIcon },
  { name: 'metronome', href: '/metronome', icon: MetronomeIcon },
  { name: 'practice', href: '/practice', icon: PracticeLogIcon },
];
