import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  lang: 'csp.lang',
  level: 'csp.level',
  coins: 'csp.coins',
  lives: 'csp.lives',
  livesTs: 'csp.livesTs',
  theme: 'csp.theme',
  ownedThemes: 'csp.ownedThemes',
  removeAds: 'csp.removeAds',
  loginStreak: 'csp.loginStreak',
  loginLast: 'csp.loginLast',
  dailyHardDone: 'csp.dailyHardDone',
  quests: 'csp.quests',
  questsLast: 'csp.questsLast',
  league: 'csp.league',
  obsidianUnlocked: 'csp.obsidianUnlocked',
};

async function get<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function set(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable: silently ignore
  }
}

export const store = {
  getLang: () => get<string>(KEYS.lang, 'tr'),
  setLang: (v: string) => set(KEYS.lang, v),

  getLevel: () => get<number>(KEYS.level, 1),
  setLevel: (v: number) => set(KEYS.level, v),

  getCoins: () => get<number>(KEYS.coins, 100),
  setCoins: (v: number) => set(KEYS.coins, v),

  getLives: () => get<number>(KEYS.lives, 5),
  setLives: (v: number) => set(KEYS.lives, v),
  getLivesTs: () => get<number>(KEYS.livesTs, Date.now()),
  setLivesTs: (v: number) => set(KEYS.livesTs, v),

  getTheme: () => get<string>(KEYS.theme, 'night'),
  setTheme: (v: string) => set(KEYS.theme, v),

  getOwnedThemes: () => get<string[]>(KEYS.ownedThemes, ['night']),
  setOwnedThemes: (v: string[]) => set(KEYS.ownedThemes, v),

  getRemoveAds: () => get<boolean>(KEYS.removeAds, false),
  setRemoveAds: (v: boolean) => set(KEYS.removeAds, v),

  getLoginStreak: () => get<number>(KEYS.loginStreak, 0),
  setLoginStreak: (v: number) => set(KEYS.loginStreak, v),
  getLoginLast: () => get<string>(KEYS.loginLast, ''),
  setLoginLast: (v: string) => set(KEYS.loginLast, v),

  getDailyHardDone: () => get<boolean>(KEYS.dailyHardDone, false),
  setDailyHardDone: (v: boolean) => set(KEYS.dailyHardDone, v),

  getQuests: () =>
    get<{ p1: number; p2: number; p3: number; c1: boolean; c2: boolean; c3: boolean }>(
      KEYS.quests,
      { p1: 0, p2: 0, p3: 0, c1: false, c2: false, c3: false }
    ),
  setQuests: (v: { p1: number; p2: number; p3: number; c1: boolean; c2: boolean; c3: boolean }) =>
    set(KEYS.quests, v),
  getQuestsLast: () => get<string>(KEYS.questsLast, ''),
  setQuestsLast: (v: string) => set(KEYS.questsLast, v),

  getLeague: () => get<{ cups: number; tier: string }>(KEYS.league, { cups: 0, tier: 'bronze' }),
  setLeague: (v: { cups: number; tier: string }) => set(KEYS.league, v),

  getObsidianUnlocked: () => get<boolean>(KEYS.obsidianUnlocked, false),
  setObsidianUnlocked: (v: boolean) => set(KEYS.obsidianUnlocked, v),
};

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}
