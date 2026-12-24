import { createTranslator } from '@/shared/i18n';

export const useLayoutTranslation = createTranslator({
  tr: {
    mainNavigation: 'Ana menü',
    tuner: 'Akort',
    metronome: 'Metronom',
    practice: 'Çalışma',
    language: 'Dil',
  },
  en: {
    mainNavigation: 'Main menu',
    tuner: 'Tuner',
    metronome: 'Metronome',
    practice: 'Practice',
    language: 'Language',
  },
});
