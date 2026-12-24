import { createTranslator, type Translate } from '@/shared/i18n';

const tr = {
  title: 'Çalışma',

  chords: 'Akorlar',
  scales: 'Gamlar',
  technique: 'Teknik',
  songs: 'Şarkılar',
  improvisation: 'Doğaçlama',

  minutes: '{minutes} dk',
  hours: '{hours} sa',
  hoursAndMinutes: '{hours} sa {minutes} dk',

  focusHeading: 'Ne çalışıyorsun?',
  elapsedTime: 'Geçen süre: {clock}',
  start: 'Başlat',
  pause: 'Duraklat',
  resume: 'Devam et',
  finish: 'Bitir ve kaydet',
  discard: 'Çalışmayı kaydetmeden sil',
  undo: 'Geri al',
  timerIdle: 'Gitarın hazırsa başlayalım.',
  timerRunning: 'Çalışma sürüyor.',
  timerPaused: 'Çalışma duraklatıldı.',
  timerSaved: '{duration} çalışma kaydedildi.',
  timerTooShort: 'Bir dakikadan kısa olduğu için kaydedilmedi.',
  timerDiscarded: 'Çalışma silindi.',

  quickLogHeading: 'Hızlı kayıt',
  quickLogHint: 'Sayaçsız çalıştıysan süreyi seç, bugüne ekleyelim. Odak: {focus}.',
  quickLogged: '{duration} çalışma bugüne eklendi.',

  todayHeading: 'Bugün',
  goalOf: '/ {goal}',
  goalProgress: 'Günlük hedefe ilerleme',
  goalProgressValue: '{practised}, hedef {goal}',
  goalReached: 'Bugünkü hedefine ulaştın.',
  goal: 'Günlük hedef',
  raiseGoal: 'Günlük hedefi artır',
  lowerGoal: 'Günlük hedefi azalt',
  streak: '{days} günlük seri',
  noStreak: 'Bugün çalış, yeni bir seri başlasın.',

  weekHeading: 'Bu hafta',
  weekSummary: 'Bu haftaki çalışma. {days}',

  sessionsHeading: 'Son çalışmalar',
  today: 'Bugün',
  yesterday: 'Dün',
  noSessions: 'Henüz kayıtlı çalışman yok. Sayacı başlat ya da hızlı kayıtla ilkini ekle.',
  deleteSession: 'Çalışmayı sil: {focus}, {duration}, {day}',
  sessionDeleted: 'Çalışma silindi.',
};

export type PracticeText = keyof typeof tr;

export type TranslatePractice = Translate<PracticeText>;

const en: Record<PracticeText, string> = {
  title: 'Practice',

  chords: 'Chords',
  scales: 'Scales',
  technique: 'Technique',
  songs: 'Songs',
  improvisation: 'Improvisation',

  minutes: '{minutes} min',
  hours: '{hours} h',
  hoursAndMinutes: '{hours} h {minutes} min',

  focusHeading: 'What are you practising?',
  elapsedTime: 'Elapsed time: {clock}',
  start: 'Start',
  pause: 'Pause',
  resume: 'Resume',
  finish: 'Finish and save',
  discard: 'Discard practice without saving',
  undo: 'Undo',
  timerIdle: 'Start whenever your guitar is ready.',
  timerRunning: 'Practice in progress.',
  timerPaused: 'Practice paused.',
  timerSaved: '{duration} of practice saved.',
  timerTooShort: 'Not saved: it was shorter than a minute.',
  timerDiscarded: 'Practice discarded.',

  quickLogHeading: 'Quick log',
  quickLogHint: 'Practised without the timer? Pick a length to add it to today. Focus: {focus}.',
  quickLogged: '{duration} of practice added to today.',

  todayHeading: 'Today',
  goalOf: '/ {goal}',
  goalProgress: 'Progress towards the daily goal',
  goalProgressValue: '{practised} of {goal}',
  goalReached: 'You reached today’s goal.',
  goal: 'Daily goal',
  raiseGoal: 'Raise the daily goal',
  lowerGoal: 'Lower the daily goal',
  streak: '{days}-day streak',
  noStreak: 'Practise today to start a new streak.',

  weekHeading: 'This week',
  weekSummary: 'Practice this week. {days}',

  sessionsHeading: 'Recent practice',
  today: 'Today',
  yesterday: 'Yesterday',
  noSessions: 'No practice saved yet. Start the timer or add your first one with quick log.',
  deleteSession: 'Delete practice: {focus}, {duration}, {day}',
  sessionDeleted: 'Practice deleted.',
};

export const usePracticeTranslation = createTranslator({ tr, en });
