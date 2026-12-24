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
  finishShort: 'Bitir',
  discard: 'Çalışmayı kaydetmeden sil',
  discardShort: 'Sil',
  undo: 'Geri al',
  timerIdle: 'Gitarın hazırsa başlayalım.',
  timerRunning: 'Çalışma sürüyor, tel titreşiyor.',
  timerPaused: 'Duraklatıldı. Hazır olunca devam et.',
  timerSaved: '{duration} çalışma kaydedildi.',
  timerTooShort: 'Bir dakikadan kısaydı, kaydedilmedi.',
  timerDiscarded: 'Çalışma silindi.',

  quickLogHeading: 'Hızlı kayıt',
  quickLogHint: 'Sayaçsız mı çalıştın? Odağı ve süreyi seç, bugüne ekleyelim.',
  quickLogDuration: 'Ne kadar sürdü?',
  quickLogged: '{duration} çalışma bugüne eklendi.',

  goalOf: '/ {goal}',
  goalProgress: 'Günlük hedefe ilerleme',
  goalProgressValue: '{practised}, hedef {goal}',
  goalReached: 'Hedef tamam',
  goal: 'Günlük hedef',
  changeGoal: 'Günlük hedef: {goal}. Değiştir',
  goalValue: 'Hedef {goal}',
  goalHint: 'Halka bu süreye doğru dolar. Her perde beş dakikadır.',
  raiseGoal: 'Günlük hedefi artır',
  lowerGoal: 'Günlük hedefi azalt',
  streak: '{days} günlük seri',
  noStreak: 'Bugün çalış, yeni bir seri başlasın.',

  weekHeading: 'Bu hafta',
  weekTotal: 'Toplam {duration}',
  weekDays: 'Bu haftanın günleri',
  dayPractice: '{day}: {duration}',
  todayNamed: 'Bugün, {day}',

  sessionsHeading: 'Son çalışmalar',
  today: 'Bugün',
  yesterday: 'Dün',
  firstSessionHeading: 'Teller seni bekliyor',
  firstSession:
    'İlk çalışman burada çınlayacak. Sayacı başlat ya da daha önce çaldığın süreyi ekle.',
  showMore: 'Daha fazla göster',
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
  improvisation: 'Improv',

  minutes: '{minutes} min',
  hours: '{hours} h',
  hoursAndMinutes: '{hours} h {minutes} min',

  focusHeading: 'What are you practising?',
  elapsedTime: 'Elapsed time: {clock}',
  start: 'Start',
  pause: 'Pause',
  resume: 'Resume',
  finish: 'Finish and save',
  finishShort: 'Finish',
  discard: 'Discard practice without saving',
  discardShort: 'Discard',
  undo: 'Undo',
  timerIdle: 'Start whenever your guitar is ready.',
  timerRunning: 'In session, the string is ringing.',
  timerPaused: 'Paused. Carry on when you are ready.',
  timerSaved: '{duration} of practice saved.',
  timerTooShort: 'Under a minute, so not saved.',
  timerDiscarded: 'Practice discarded.',

  quickLogHeading: 'Quick log',
  quickLogHint: 'Played without the timer? Pick a focus and a length to add it to today.',
  quickLogDuration: 'How long was it?',
  quickLogged: '{duration} of practice added to today.',

  goalOf: '/ {goal}',
  goalProgress: 'Progress towards the daily goal',
  goalProgressValue: '{practised} of {goal}',
  goalReached: 'Goal reached',
  goal: 'Daily goal',
  changeGoal: 'Daily goal: {goal}. Change',
  goalValue: 'Goal {goal}',
  goalHint: 'The ring fills towards this time. Every fret is five minutes.',
  raiseGoal: 'Raise the daily goal',
  lowerGoal: 'Lower the daily goal',
  streak: '{days}-day streak',
  noStreak: 'Practise today to start a new streak.',

  weekHeading: 'This week',
  weekTotal: 'Total {duration}',
  weekDays: 'Days of this week',
  dayPractice: '{day}: {duration}',
  todayNamed: 'Today, {day}',

  sessionsHeading: 'Recent practice',
  today: 'Today',
  yesterday: 'Yesterday',
  firstSessionHeading: 'The strings are waiting',
  firstSession:
    'Your first practice will ring here. Start the timer, or add time you have already played.',
  showMore: 'Show more',
  deleteSession: 'Delete practice: {focus}, {duration}, {day}',
  sessionDeleted: 'Practice deleted.',
};

export const usePracticeTranslation = createTranslator({ tr, en });
