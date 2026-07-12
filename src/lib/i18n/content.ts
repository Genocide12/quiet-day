// UI strings for Quiet Day — bilingual RU/EN
import type { Localized } from '@/lib/wellness/types';

export const UI = {
  appName: { ru: 'Тихий день', en: 'Quiet Day' } as Localized,
  tagline: { ru: 'Дыхание, вода и тихие минуты — в одном дне', en: 'Breath, water and quiet minutes — in one day' } as Localized,

  // Navigation
  today: { ru: 'Сегодня', en: 'Today' } as Localized,
  stats: { ru: 'Статистика', en: 'Stats' } as Localized,
  settings: { ru: 'Настройки', en: 'Settings' } as Localized,
  reflection: { ru: 'Рефлексия', en: 'Reflection' } as Localized,

  // Modules
  water: { ru: 'Вода', en: 'Water' } as Localized,
  breathing: { ru: 'Дыхание', en: 'Breathing' } as Localized,
  mood: { ru: 'Настроение', en: 'Mood' } as Localized,
  sleep: { ru: 'Сон', en: 'Sleep' } as Localized,
  movement: { ru: 'Движение', en: 'Movement' } as Localized,

  // Water
  waterGlasses: { ru: 'стаканов', en: 'glasses' } as Localized,
  waterGoal: { ru: 'цель', en: 'goal' } as Localized,
  addGlass: { ru: '+1 стакан', en: '+1 glass' } as Localized,
  removeGlass: { ru: '−1', en: '−1' } as Localized,
  waterProgress: { ru: 'Прогресс воды', en: 'Water progress' } as Localized,
  waterReminder: { ru: 'Пора выпить воды', en: 'Time for water' } as Localized,
  waterDone: { ru: 'Норма выполнена!', en: 'Goal reached!' } as Localized,

  // Breathing
  startBreathing: { ru: 'Начать сессию', en: 'Start session' } as Localized,
  stopBreathing: { ru: 'Остановить', en: 'Stop' } as Localized,
  choosePattern: { ru: 'Выберите паттерн', en: 'Choose pattern' } as Localized,
  inhale: { ru: 'Вдох', en: 'Inhale' } as Localized,
  exhale: { ru: 'Выдох', en: 'Exhale' } as Localized,
  hold: { ru: 'Задержка', en: 'Hold' } as Localized,
  pause: { ru: 'Пауза', en: 'Pause' } as Localized,
  cycle: { ru: 'Цикл', en: 'Cycle' } as Localized,
  cycles: { ru: 'циклов', en: 'cycles' } as Localized,
  of: { ru: 'из', en: 'of' } as Localized,
  sessionsToday: { ru: 'сессий сегодня', en: 'sessions today' } as Localized,
  breatheIn: { ru: 'Вдохните', en: 'Breathe in' } as Localized,
  breatheOut: { ru: 'Выдыхайте', en: 'Breathe out' } as Localized,
  holdBreath: { ru: 'Задержите дыхание', en: 'Hold your breath' } as Localized,
  breatheNormally: { ru: 'Дышите нормально', en: 'Breathe normally' } as Localized,
  sessionDone: { ru: 'Сессия завершена', en: 'Session complete' } as Localized,
  ambient: { ru: 'Эмбиент', en: 'Ambient' } as Localized,

  // Mood
  moodMorning: { ru: 'Утро', en: 'Morning' } as Localized,
  moodEvening: { ru: 'Вечер', en: 'Evening' } as Localized,
  moodHowToday: { ru: 'Как вам сегодня?', en: 'How are you today?' } as Localized,
  moodNote: { ru: 'Пара слов (необязательно)', en: 'A few words (optional)' } as Localized,
  moodSave: { ru: 'Сохранить', en: 'Save' } as Localized,

  // Sleep
  sleepHours: { ru: 'Часов сна', en: 'Hours of sleep' } as Localized,
  sleepQuality: { ru: 'Качество (1-5)', en: 'Quality (1-5)' } as Localized,
  bedTime: { ru: 'Лёг спать', en: 'Went to bed' } as Localized,
  wakeTime: { ru: 'Проснулся', en: 'Woke up' } as Localized,

  // Movement
  movementSteps: { ru: 'Шаги', en: 'Steps' } as Localized,
  movementMinutes: { ru: 'Активные минуты', en: 'Active minutes' } as Localized,
  movementKind: { ru: 'Тип активности', en: 'Activity kind' } as Localized,

  // Reflection
  reflectionPrompt: { ru: 'Сегодняшний вопрос', en: 'Today\'s prompt' } as Localized,
  reflectionAnswer: { ru: 'Ваш ответ', en: 'Your answer' } as Localized,
  reflectionSaved: { ru: 'Сохранено в журнал', en: 'Saved to journal' } as Localized,
  reflectionListen: { ru: 'Слушать вопрос', en: 'Listen to prompt' } as Localized,
  reflectionHistory: { ru: 'Журнал рефлексий', en: 'Reflection journal' } as Localized,

  // Stats
  weeklyTrend: { ru: 'Тренд за 7 дней', en: '7-day trend' } as Localized,
  monthlyHeatmap: { ru: 'Тепловая карта месяца', en: 'Monthly heatmap' } as Localized,
  exportData: { ru: 'Экспорт данных (JSON)', en: 'Export data (JSON)' } as Localized,
  insights: { ru: 'Инсайты', en: 'Insights' } as Localized,
  correlationMeditationMood: {
    ru: 'В дни с медитацией настроение в среднем на {x}% выше',
    en: 'On meditation days mood is on average {x}% higher',
  } as Localized,
  correlationWaterMood: {
    ru: 'В дни с ≥{x} стаканами воды настроение выше на {y}%',
    en: 'On days with ≥{x} water glasses mood is {y}% higher',
  } as Localized,
  correlationSleepMood: {
    ru: 'При сне ≥7ч настроение выше на {x}%',
    en: 'With ≥7h sleep mood is {x}% higher',
  } as Localized,
  noDataYet: { ru: 'Пока недостаточно данных для инсайтов', en: 'Not enough data for insights yet' } as Localized,
  average: { ru: 'Среднее', en: 'Avg' } as Localized,
  best: { ru: 'Лучшее', en: 'Best' } as Localized,
  streak: { ru: 'Серия дней', en: 'Streak' } as Localized,

  // Settings
  language: { ru: 'Язык', en: 'Language' } as Localized,
  theme: { ru: 'Тема', en: 'Theme' } as Localized,
  themeAuto: { ru: 'Авто (по времени)', en: 'Auto (by time)' } as Localized,
  themeMorning: { ru: 'Утро', en: 'Morning' } as Localized,
  themeDay: { ru: 'День', en: 'Day' } as Localized,
  themeDusk: { ru: 'Закат', en: 'Dusk' } as Localized,
  themeNight: { ru: 'Ночь', en: 'Night' } as Localized,
  ttsEnabled: { ru: 'Озвучка TTS', en: 'TTS voice' } as Localized,
  ttsGender: { ru: 'Голос TTS', en: 'TTS voice gender' } as Localized,
  female: { ru: 'Женский', en: 'Female' } as Localized,
  male: { ru: 'Мужской', en: 'Male' } as Localized,
  ambientEnabled: { ru: 'Эмбиент-звук', en: 'Ambient sound' } as Localized,
  hapticsEnabled: { ru: 'Вибро-отклик', en: 'Haptics' } as Localized,
  reminders: { ru: 'Напоминания', en: 'Reminders' } as Localized,
  reminderWater: { ru: 'Напоминать о воде', en: 'Water reminders' } as Localized,
  reminderMood: { ru: 'Напоминать о настроении', en: 'Mood reminders' } as Localized,
  reminderReflection: { ru: 'Напоминать о рефлексии', en: 'Reflection reminders' } as Localized,
  waterGoalLabel: { ru: 'Цель воды (стаканов)', en: 'Water goal (glasses)' } as Localized,

  // PWA
  installApp: { ru: 'Установить приложение', en: 'Install app' } as Localized,
  installed: { ru: 'Установлено', en: 'Installed' } as Localized,

  // Errors
  somethingWrong: { ru: 'Что-то пошло не так', en: 'Something went wrong' } as Localized,
  tryAgain: { ru: 'Попробовать снова', en: 'Try again' } as Localized,
  resetState: { ru: 'Сбросить данные', en: 'Reset data' } as Localized,

  // Bot
  botGreeting: {
    ru: 'Тихий день 🌿\nВаш дневной ритм — дыхание, вода, настроение, сон. Жмите /menu или кнопку ниже.',
    en: 'Quiet Day 🌿\nYour daily rhythm — breath, water, mood, sleep. Type /menu or use the button below.',
  } as Localized,
  botMenu: { ru: 'Меню', en: 'Menu' } as Localized,
  botStartSession: { ru: 'Дыхательная сессия', en: 'Breathing session' } as Localized,
  botAddWater: { ru: '+1 стакан воды', en: '+1 water glass' } as Localized,
  botMood: { ru: 'Настроение', en: 'Mood' } as Localized,
  botStats: { ru: 'Статистика', en: 'Stats' } as Localized,
  botReflection: { ru: 'Вечерний вопрос', en: 'Evening prompt' } as Localized,
  botLang: { ru: 'Язык / Language', en: 'Язык / Language' } as Localized,
  botHelp: { ru: 'Помощь', en: 'Help' } as Localized,
  botToday: { ru: 'Сегодня', en: 'Today' } as Localized,
  botWeek: { ru: 'Неделя', en: 'Week' } as Localized,
  botDone: { ru: 'Готово ✓', en: 'Done ✓' } as Localized,
  botHelpText: {
    ru: 'Команды:\n/start — приветствие\n/menu — главное меню\n/play — дыхательная сессия\n/water N — добавить N стаканов\n/mood 1-5 — отметить настроение\n/stats — статистика за сегодня\n/week — за неделю\n/reflection — вечерний вопрос\n/lang — сменить язык\n/help — эта справка',
    en: 'Commands:\n/start — greeting\n/menu — main menu\n/play — breathing session\n/water N — add N glasses\n/mood 1-5 — log mood\n/stats — today stats\n/week — weekly stats\n/reflection — evening prompt\n/lang — switch language\n/help — this help',
  } as Localized,
} as const;

export type UIKey = keyof typeof UI;
