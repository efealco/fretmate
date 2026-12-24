import { createTranslator } from '@/shared/i18n';

export const useTunerTranslation = createTranslator({
  tr: {
    title: 'Akort',
    start: 'Akort etmeye başla',
    stop: 'Durdur',
    retry: 'Tekrar dene',
    'prompt.idle': 'Mikrofonu aç, sonra bir tel çal',
    'prompt.starting': 'Mikrofon açılıyor…',
    'prompt.anyString': 'Bir tel çal',
    'prompt.lockedString': '{number}. teli çal',
    'tuning.flat': 'Pes: teli ger',
    'tuning.in-tune': 'Akortlu',
    'tuning.sharp': 'Tiz: teli gevşet',
    heardNote: 'Duyulan nota',
    frequency: 'Frekans',
    cents: 'Fark (sent)',
    stringNumber: '{number}. tel',
    stringName: '{number}. tel, {note}',
    stringSelection: 'Tel seçimi',
    automatic: 'Otomatik',
    stringSelectionHint: 'Çaldığın tel otomatik bulunur. Sabitlemek için bir tele dokun.',
    'permission-denied.title': 'Mikrofon izni yok',
    'permission-denied.advice':
      'Gitarını duyabilmek için mikrofon gerekiyor. Tarayıcı veya cihaz ayarlarından izin ver, sonra tekrar dene.',
    'unavailable.title': 'Mikrofona ulaşılamıyor',
    'unavailable.advice':
      'Mikrofonun bağlı olduğundan ve başka bir uygulamanın onu kullanmadığından emin ol, sonra tekrar dene.',
  },
  en: {
    title: 'Tuner',
    start: 'Start tuning',
    stop: 'Stop',
    retry: 'Try again',
    'prompt.idle': 'Turn on the microphone, then play a string',
    'prompt.starting': 'Turning on the microphone…',
    'prompt.anyString': 'Play a string',
    'prompt.lockedString': 'Play string {number}',
    'tuning.flat': 'Flat: tune up',
    'tuning.in-tune': 'In tune',
    'tuning.sharp': 'Sharp: tune down',
    heardNote: 'Heard note',
    frequency: 'Frequency',
    cents: 'Cents off',
    stringNumber: 'String {number}',
    stringName: 'String {number}, {note}',
    stringSelection: 'String',
    automatic: 'Auto',
    stringSelectionHint: 'Finds the string you play. Tap a string to lock onto it.',
    'permission-denied.title': 'No microphone access',
    'permission-denied.advice':
      'The tuner needs to hear your guitar. Allow the microphone in your browser or device settings, then try again.',
    'unavailable.title': 'Microphone not available',
    'unavailable.advice':
      'Make sure a microphone is connected and no other app is using it, then try again.',
  },
});

export type TunerTranslate = ReturnType<typeof useTunerTranslation>;
