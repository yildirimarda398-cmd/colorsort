import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as Localization from 'expo-localization';
import { store, todayKey } from './storage';
import { Lang } from './i18n';

export interface QuestState {
  p1: number; p2: number; p3: number;
  c1: boolean; c2: boolean; c3: boolean;
}

export interface LeagueState {
  cups: number;
  tier: string;
}

interface GameState {
  ready: boolean;
  lang: Lang;
  setLang: (l: Lang) => void;
  level: number;
  coins: number;
  lives: number;
  nextLifeMs: number;
  themeId: string;
  ownedThemes: string[];
  removeAds: boolean;
  loginStreak: number;
  loginLast: string;
  dailyHardDone: boolean;
  obsidianUnlocked: boolean;
  quests: QuestState;
  questsLast: string;
  league: LeagueState;
  // actions
  addCoins: (n: number) => void;
  spendCoins: (n: number) => boolean;
  loseLife: () => void;
  gainLife: () => void;
  refillLives: (n: number) => void;
  setThemeId: (id: string) => void;
  buyTheme: (id: string, price: number) => boolean;
  markLevelComplete: () => void;
  markDailyHardDone: () => void;
  markPowerupUsed: () => void;
  markUndoUsed: () => void;
  completeNoUndoLevel: () => void;
  claimQuest: (idx: number, reward: number) => void;
  bumpLoginStreak: () => number;
  addLeagueCups: (n: number) => void;
  setRemoveAds: (v: boolean) => void;
  setObsidianUnlocked: (v: boolean) => void;
}

const GameCtx = createContext<GameState | null>(null);

const LIFE_REGEN_MS = 20 * 60 * 1000;

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [lang, setLangState] = useState<Lang>('tr');
  const [level, setLevel] = useState(1);
  const [coins, setCoins] = useState(100);
  const [lives, setLives] = useState(5);
  const [nextLifeTs, setNextLifeTs] = useState<number>(Date.now() + LIFE_REGEN_MS);
  const [themeId, setThemeIdState] = useState('night');
  const [ownedThemes, setOwnedThemes] = useState<string[]>(['night']);
  const [removeAds, setRemoveAdsState] = useState(false);
  const [loginStreak, setLoginStreak] = useState(0);
  const [loginLast, setLoginLast] = useState('');
  const [dailyHardDone, setDailyHardDone] = useState(false);
  const [obsidianUnlocked, setObsidianUnlockedState] = useState(false);
  const [quests, setQuests] = useState<QuestState>({ p1: 0, p2: 0, p3: 0, c1: false, c2: false, c3: false });
  const [questsLast, setQuestsLast] = useState('');
  const [league, setLeague] = useState<LeagueState>({ cups: 0, tier: 'bronze' });
  const [, forceTick] = useState(0);

  // initial load
  useEffect(() => {
    (async () => {
      const [savedLang, lv, cn, li, ts, th, ot, ra, st, sl, dh, qu, ql, lg, ob] =
        await Promise.all([
          store.getLang(),
          store.getLevel(),
          store.getCoins(),
          store.getLives(),
          store.getLivesTs(),
          store.getTheme(),
          store.getOwnedThemes(),
          store.getRemoveAds(),
          store.getLoginStreak(),
          store.getLoginLast(),
          store.getDailyHardDone(),
          store.getQuests(),
          store.getQuestsLast(),
          store.getLeague(),
          store.getObsidianUnlocked(),
        ]);

      let l: Lang = 'tr';
      if (savedLang === 'en' || savedLang === 'tr') l = savedLang;
      else {
        const dev = Localization.getLocales?.()[0]?.languageCode;
        l = dev === 'en' ? 'en' : 'tr';
      }

      // catch up on lives regen (20 min each)
      let newLives = li;
      let newTs = ts;
      if (newLives < 5 && ts > 0) {
        const elapsed = Date.now() - ts;
        const gained = Math.floor(elapsed / LIFE_REGEN_MS);
        if (gained > 0) {
          newLives = Math.min(5, li + gained);
          if (newLives < 5) newTs = ts + gained * LIFE_REGEN_MS;
          else newTs = Date.now();
        }
      } else if (newLives >= 5) {
        newTs = Date.now() + LIFE_REGEN_MS;
      }

      setLangState(l);
      setLevel(lv);
      setCoins(cn);
      setLives(newLives);
      setNextLifeTs(newTs);
      setThemeIdState(th);
      setOwnedThemes(ot);
      setRemoveAdsState(ra);
      setLoginStreak(st);
      setLoginLast(sl);
      setDailyHardDone(dh);
      // quest reset on new day
      if (ql !== todayKey()) {
        const fresh: QuestState = { p1: 0, p2: 0, p3: 0, c1: false, c2: false, c3: false };
        setQuests(fresh);
        store.setQuests(fresh);
        store.setQuestsLast(todayKey());
        setQuestsLast(todayKey());
      } else {
        setQuests(qu);
        setQuestsLast(ql);
      }
      setLeague(lg);
      setObsidianUnlockedState(ob);
      setReady(true);
    })();
  }, []);

  // life regen ticker
  useEffect(() => {
    if (!ready) return;
    const iv = setInterval(() => {
      setLives((cur) => {
        if (cur >= 5) {
          setNextLifeTs(Date.now() + LIFE_REGEN_MS);
          return cur;
        }
        if (Date.now() >= nextLifeTs) {
          const nl = cur + 1;
          setNextLifeTs(nl >= 5 ? Date.now() + LIFE_REGEN_MS : nextLifeTs + LIFE_REGEN_MS);
          store.setLives(nl);
          store.setLivesTs(nl >= 5 ? Date.now() : nextLifeTs + LIFE_REGEN_MS);
          return nl;
        }
        return cur;
      });
      forceTick((n) => n + 1);
    }, 1000);
    return () => clearInterval(iv);
  }, [ready, nextLifeTs]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    store.setLang(l);
  }, []);

  const addCoins = useCallback((n: number) => {
    setCoins((c) => {
      const v = c + n;
      store.setCoins(v);
      return v;
    });
  }, []);

  const spendCoins = useCallback((n: number) => {
    let ok = false;
    setCoins((c) => {
      if (c >= n) {
        ok = true;
        store.setCoins(c - n);
        return c - n;
      }
      return c;
    });
    return ok;
  }, []);

  const loseLife = useCallback(() => {
    setLives((l) => {
      const v = Math.max(0, l - 1);
      store.setLives(v);
      return v;
    });
    setNextLifeTs((ts) => {
      const v = Date.now() + LIFE_REGEN_MS;
      store.setLivesTs(v);
      return v;
    });
  }, []);

  const gainLife = useCallback(() => {
    setLives((l) => {
      const v = Math.min(5, l + 1);
      store.setLives(v);
      return v;
    });
  }, []);

  const refillLives = useCallback((n: number) => {
    setLives(() => {
      store.setLives(n);
      return n;
    });
  }, []);

  const setThemeId = useCallback((id: string) => {
    setThemeIdState(id);
    store.setTheme(id);
  }, []);

  const buyTheme = useCallback((id: string, price: number) => {
    let ok = false;
    setCoins((c) => {
      if (c >= price) {
        ok = true;
        store.setCoins(c - price);
        return c - price;
      }
      return c;
    });
    if (ok) {
      setOwnedThemes((prev) => {
        const v = prev.includes(id) ? prev : [...prev, id];
        store.setOwnedThemes(v);
        return v;
      });
    }
    return ok;
  }, []);

  const markLevelComplete = useCallback(() => {
    setLevel((l) => {
      const v = l + 1;
      store.setLevel(v);
      return v;
    });
    setQuests((q) => {
      const nq = { ...q, p1: Math.min(3, q.p1 + 1) };
      store.setQuests(nq);
      return nq;
    });
  }, []);

  const markDailyHardDone = useCallback(() => {
    setDailyHardDone(true);
    store.setDailyHardDone(true);
    setQuests((q) => {
      const nq = { ...q, p1: Math.min(3, q.p1 + 1) };
      store.setQuests(nq);
      return nq;
    });
  }, []);

  const markPowerupUsed = useCallback(() => {
    setQuests((q) => {
      const nq = { ...q, p2: Math.min(1, q.p2 + 1) };
      store.setQuests(nq);
      return nq;
    });
  }, []);

  const markUndoUsed = useCallback(() => {
    setQuests((q) => {
      const nq = { ...q, p3: 0 };
      store.setQuests(nq);
      return nq;
    });
  }, []);

  const completeNoUndoLevel = useCallback(() => {
    setQuests((q) => {
      const nq = { ...q, p3: Math.min(1, q.p3 + 1) };
      store.setQuests(nq);
      return nq;
    });
  }, []);

  const claimQuest = useCallback((idx: number, reward: number) => {
    setQuests((q) => {
      const nq = { ...q };
      if (idx === 0) nq.c1 = true;
      if (idx === 1) nq.c2 = true;
      if (idx === 2) nq.c3 = true;
      store.setQuests(nq);
      return nq;
    });
    setCoins((c) => {
      store.setCoins(c + reward);
      return c + reward;
    });
  }, []);

  const bumpLoginStreak = useCallback(() => {
    const today = todayKey();
    if (loginLast === today) return loginStreak;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    let next: number;
    if (loginLast === yesterday) next = loginStreak + 1;
    else next = 1;
    if (next > 7) next = 7;
    setLoginStreak(next);
    setLoginLast(today);
    store.setLoginStreak(next);
    store.setLoginLast(today);
    return next;
  }, [loginLast, loginStreak]);

  const setRemoveAds = useCallback((v: boolean) => {
    setRemoveAdsState(v);
    store.setRemoveAds(v);
  }, []);

  const setObsidianUnlocked = useCallback((v: boolean) => {
    setObsidianUnlockedState(v);
    store.setObsidianUnlocked(v);
  }, []);

  const addLeagueCups = useCallback((n: number) => {
    setLeague((l) => {
      const v = { cups: l.cups + n, tier: l.tier };
      store.setLeague(v);
      return v;
    });
  }, []);

  const value = useMemo<GameState>(
    () => ({
      ready,
      lang,
      setLang,
      level,
      coins,
      lives,
      nextLifeMs: Math.max(0, nextLifeTs - Date.now()),
      themeId,
      ownedThemes,
      removeAds,
      loginStreak,
      loginLast,
      dailyHardDone,
      obsidianUnlocked,
      quests,
      questsLast,
      league,
      addCoins,
      spendCoins,
      loseLife,
      gainLife,
      refillLives,
      setThemeId,
      buyTheme,
      markLevelComplete,
      markDailyHardDone,
      markPowerupUsed,
      markUndoUsed,
      completeNoUndoLevel,
      claimQuest,
      bumpLoginStreak,
      addLeagueCups,
      setRemoveAds,
      setObsidianUnlocked,
    }),
    [
      ready, lang, setLang, level, coins, lives, nextLifeTs, themeId, ownedThemes,
      removeAds, loginStreak, loginLast, dailyHardDone, obsidianUnlocked, quests,
      questsLast, league, addCoins, spendCoins, loseLife, gainLife, refillLives,
      setThemeId, buyTheme, markLevelComplete, markDailyHardDone, markPowerupUsed,
      markUndoUsed, completeNoUndoLevel, claimQuest, bumpLoginStreak, addLeagueCups,
      setRemoveAds, setObsidianUnlocked,
    ]
  );

  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export function useGame(): GameState {
  const ctx = useContext(GameCtx);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}