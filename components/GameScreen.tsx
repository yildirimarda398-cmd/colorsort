import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  Modal,
  Animated,
  Platform,
} from 'react-native';
import { Undo2, Shuffle, Plus, Heart, Coins, Zap, Trophy, RotateCcw } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ConfettiCannon from 'react-native-confetti-cannon';
import Tube from './Tube';
import BottomSheet from './BottomSheet';
import AdOverlay from './AdOverlay';
import RewardsSheet from './sheets/RewardsSheet';
import QuestsSheet from './sheets/QuestsSheet';
import LeagueSheet from './sheets/LeagueSheet';
import ShopSheet from './sheets/ShopSheet';
import { useGame } from '../game/GameContext';
import { t } from '../game/i18n';
import { getTheme } from '../game/themes';
import {
  generateLevel,
  isWin,
  canPour,
  pour,
  isComplete,
  shuffleTubes,
} from '../game/levelGenerator';
import { showRewardedAd } from '../game/adService';
import { playSound } from '../game/soundService';

type SheetId = 'rewards' | 'quests' | 'league' | 'shop' | null;

let Haptics: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Haptics = require('expo-haptics');
} catch {
  Haptics = null;
}

const triggerHaptic = (type: 'light' | 'medium' | 'success' | 'error') => {
  if (!Haptics || Platform.OS === 'web') return;
  try {
    if (type === 'light') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (type === 'medium') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else if (type === 'success') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (type === 'error') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  } catch {
    // sessizce geç
  }
};

function hasAnyValidMove(tubes: number[][]): boolean {
  for (let i = 0; i < tubes.length; i++) {
    if (tubes[i].length === 0 || isComplete(tubes[i])) continue;
    for (let j = 0; j < tubes.length; j++) {
      if (i === j || isComplete(tubes[j])) continue;
      if (canPour(tubes[i], tubes[j])) return true;
    }
  }
  return false;
}

export default function GameScreen() {
  const g = useGame();
  const { lang, level, coins, lives, nextLifeMs } = g;
  const theme = useMemo(() => getTheme(g.themeId), [g.themeId]);

  const [tubes, setTubes] = useState<number[][]>(() => generateLevel(1));
  const [selected, setSelected] = useState<number | null>(null);
  const [extraTubes, setExtraTubes] = useState(0);
  const [history, setHistory] = useState<{ tubes: number[][]; extra: number }[]>([]);
  const [usedUndo, setUsedUndo] = useState(false);
  const [sheet, setSheet] = useState<SheetId>(null);
  const [adRemaining, setAdRemaining] = useState<number | null>(null);
  const [winOpen, setWinOpen] = useState(false);
  const [livesOpen, setLivesOpen] = useState(false);
  const [stuckOpen, setStuckOpen] = useState(false);
  const [rewardCoins, setRewardCoins] = useState(0);
  const [doubled, setDoubled] = useState(false);
  const [noUndoBonus, setNoUndoBonus] = useState(false);
  const [pourKey, setPourKey] = useState(0);
  const [toast, setToast] = useState('');
  const [hardMode, setHardMode] = useState(false);
  const pourAnim = useRef(new Animated.Value(0)).current;
  const boardScale = useRef(new Animated.Value(1)).current;

  const resetCurrentLevel = useCallback(() => {
    if (hardMode) {
      const next = generateLevel(Math.max(12, level + 10));
      setTubes([...next, []]);
      setExtraTubes(1);
    } else {
      setTubes(generateLevel(level));
      setExtraTubes(0);
    }
    setSelected(null);
    setHistory([]);
    setUsedUndo(false);
    setWinOpen(false);
    setStuckOpen(false);
    setDoubled(false);
  }, [level, hardMode]);

  useEffect(() => {
    resetCurrentLevel();
  }, [resetCurrentLevel]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 1600);
  }, []);

  const startAd = useCallback(
    async (onReward: () => void) => {
      if (g.removeAds) {
        onReward();
        return;
      }
      await showRewardedAd((ms) => setAdRemaining(ms));
      setAdRemaining(null);
      onReward();
    },
    [g.removeAds]
  );

  const pulseBoard = () => {
    Animated.sequence([
      Animated.timing(boardScale, { toValue: 1.018, duration: 90, useNativeDriver: true }),
      Animated.spring(boardScale, { toValue: 1, friction: 6, tension: 120, useNativeDriver: true }),
    ]).start();
  };

  const onTubePress = (idx: number) => {
    if (winOpen || stuckOpen || adRemaining != null) return;
    if (!tubes[idx]) return;
    if (isComplete(tubes[idx])) return;

    if (selected == null) {
      if (tubes[idx].length > 0) {
        setSelected(idx);
        triggerHaptic('light');
        playSound('tap');
      }
      return;
    }
    if (selected === idx) {
      setSelected(null);
      triggerHaptic('light');
      playSound('tap');
      return;
    }
    if (canPour(tubes[selected], tubes[idx])) {
      const before = [...tubes.map((tt) => [...tt])];
      const beforeExtra = extraTubes;
      const next = tubes.map((tt) => [...tt]);
      const res = pour(next[selected], next[idx]);
      next[selected] = res.from;
      next[idx] = res.to;

      setHistory((h) => [...h, { tubes: before, extra: beforeExtra }]);
      setTubes(next);
      setPourKey((k) => k + 1);
      setSelected(null);
      playSound('pour');

      if (isComplete(next[idx])) {
        triggerHaptic('success');
        pulseBoard();
      } else {
        triggerHaptic('medium');
      }

      Animated.sequence([
        Animated.timing(pourAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(pourAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]).start();

      if (isWin(next)) {
        triggerHaptic('success');
        setTimeout(() => finishLevel(), 480);
      } else if (!hasAnyValidMove(next)) {
        triggerHaptic('error');
        setTimeout(() => setStuckOpen(true), 320);
      }
    } else if (tubes[idx].length > 0) {
      setSelected(idx);
      triggerHaptic('light');
      playSound('tap');
    } else {
      setSelected(null);
      triggerHaptic('error');
    }
  };

  const finishLevel = () => {
    playSound('win');
    const base = hardMode ? 200 : 40 + Math.floor(level / 2) * 5;
    const bonus = !usedUndo ? 15 : 0;
    setRewardCoins(base + bonus);
    setNoUndoBonus(bonus > 0);
    setWinOpen(true);
    g.addCoins(base + bonus);
    g.addLeagueCups(hardMode ? 30 : 10 + Math.floor(level / 10));
    if (!usedUndo) g.completeNoUndoLevel();
    if (hardMode) {
      g.markDailyHardDone();
    }
  };

  const undo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setTubes(last.tubes);
    setExtraTubes(last.extra);
    setHistory((h) => h.slice(0, -1));
    setSelected(null);
    setStuckOpen(false);
    setUsedUndo(true);
    g.markUndoUsed();
    triggerHaptic('light');
    playSound('tap');
  };

  const doShuffle = () => {
    setTubes((cur) => shuffleTubes(cur));
    setSelected(null);
    setStuckOpen(false);
    triggerHaptic('medium');
    playSound('tap');
    pulseBoard();
  };

  const buyJoker = (cost: number, action: () => void) => {
    if (g.spendCoins(cost)) {
      action();
      g.markPowerupUsed();
    } else {
      startAd(() => {
        action();
        g.markPowerupUsed();
        showToast(t(lang, 'adReward'));
      });
    }
  };

  const onUndo = () => buyJoker(25, undo);
  const onShuffle = () => buyJoker(30, doShuffle);
  const onAddTube = () =>
    buyJoker(50, () => {
      setExtraTubes((n) => n + 1);
      setTubes((cur) => [...cur.map((tt) => [...tt]), []]);
      setStuckOpen(false);
      triggerHaptic('success');
      playSound('tap');
      pulseBoard();
    });

  const onWatchLifeAd = () => {
    startAd(() => {
      g.gainLife();
      setLivesOpen(false);
      showToast(t(lang, 'adReward'));
    });
  };

  const onCoinFillLives = () => {
    if (g.spendCoins(150)) {
      g.refillLives(5);
      setLivesOpen(false);
      triggerHaptic('success');
    } else {
      showToast(t(lang, 'notEnoughCoins'));
      triggerHaptic('error');
    }
  };

  const onDoubleReward = () => {
    startAd(() => {
      g.addCoins(rewardCoins);
      setDoubled(true);
      showToast(t(lang, 'adReward'));
      triggerHaptic('success');
    });
  };

  const startHardLevel = () => {
    if (g.dailyHardDone) return;
    if (lives <= 0) {
      setLivesOpen(true);
      return;
    }
    setSheet(null);
    g.loseLife();
    setHardMode(true);
  };

  const onNextLevel = () => {
    setWinOpen(false);
    if (lives <= 0) {
      setLivesOpen(true);
      return;
    }
    g.loseLife();
    if (hardMode) {
      setHardMode(false);
    } else {
      g.markLevelComplete();
    }
    triggerHaptic('light');
    playSound('tap');
  };

  const tabs: { id: Exclude<SheetId, null>; label: string; icon: React.ReactNode }[] = [
    { id: 'rewards', label: t(lang, 'rewards'), icon: <Zap size={20} color="#94A3B8" /> },
    { id: 'quests', label: t(lang, 'quests'), icon: <Undo2 size={20} color="#94A3B8" /> },
    { id: 'league', label: t(lang, 'league'), icon: <Trophy size={20} color="#94A3B8" /> },
    { id: 'shop', label: t(lang, 'shop'), icon: <Coins size={20} color="#94A3B8" /> },
  ];

  const W = Dimensions.get('window').width;
  const cols = Math.min(5, Math.max(1, tubes.length));
  const tubeW = Math.min(52, (W - 44) / cols - 12);
  const tubeH = tubeW * 2.65;

  const mins = Math.floor(nextLifeMs / 60000);
  const secs = Math.floor((nextLifeMs % 60000) / 1000);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      {/* Üst Bar */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <Text style={styles.levelText}>
            {t(lang, 'level')} {level}
          </Text>
          {hardMode && <Text style={styles.hardBadge}>HARD</Text>}
        </View>
        <Pressable
          style={[styles.livesWrap, { backgroundColor: theme.panel, borderColor: theme.border }]}
          onPress={() => setLivesOpen(true)}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Heart
              key={i}
              size={14}
              color={i < lives ? '#FACC15' : theme.border}
              fill={i < lives ? '#FACC15' : 'transparent'}
            />
          ))}
        </Pressable>
        <View style={styles.topRight}>
          <View style={[styles.coinWrap, { backgroundColor: theme.panel, borderColor: theme.border }]}>
            <Coins size={14} color="#FACC15" />
            <Text style={styles.coinText}>{coins}</Text>
          </View>
          <Pressable
            onPress={() => {
              resetCurrentLevel();
              triggerHaptic('light');
              playSound('tap');
            }}
            style={[styles.resetIconBtn, { backgroundColor: theme.panel, borderColor: theme.border }]}
          >
            <RotateCcw size={14} color="#F8FAFC" />
          </Pressable>
          <Pressable
            onPress={() => {
              g.setLang(lang === 'tr' ? 'en' : 'tr');
              triggerHaptic('light');
              playSound('tap');
            }}
            style={styles.langBtn}
          >
            <Text style={[styles.langText, lang === 'tr' && styles.langActive]}>TR</Text>
            <Text style={styles.langSep}>|</Text>
            <Text style={[styles.langText, lang === 'en' && styles.langActive]}>EN</Text>
          </Pressable>
        </View>
      </View>

      {/* Oyun Tahtası */}
      <Animated.View style={[styles.board, { transform: [{ scale: boardScale }] }]}>
        {Array.from({ length: Math.ceil(tubes.length / cols) }).map((_, row) => (
          <View key={row} style={styles.row}>
            {tubes.slice(row * cols, (row + 1) * cols).map((tube, i) => {
              const gi = row * cols + i;
              return (
                <Tube
                  key={gi}
                  index={gi}
                  tube={tube}
                  selected={selected === gi}
                  locked={isComplete(tube)}
                  theme={theme}
                  width={tubeW}
                  height={tubeH}
                  onPress={onTubePress}
                  pourKey={pourKey}
                />
              );
            })}
          </View>
        ))}
      </Animated.View>

      {/* Joker Bar */}
      <View style={styles.jokerBar}>
        <JokerBtn
          label={t(lang, 'undo')}
          cost={25}
          panel={theme.panel}
          border={theme.border}
          icon={<Undo2 size={17} color="#F8FAFC" />}
          onPress={onUndo}
        />
        <JokerBtn
          label={t(lang, 'shuffle')}
          cost={30}
          panel={theme.panel}
          border={theme.border}
          icon={<Shuffle size={17} color="#F8FAFC" />}
          onPress={onShuffle}
        />
        <JokerBtn
          label={t(lang, 'addTube')}
          cost={50}
          panel={theme.panel}
          border={theme.border}
          icon={<Plus size={17} color="#F8FAFC" />}
          onPress={onAddTube}
        />
      </View>

      {/* Alt Sekme Barı */}
      <View style={[styles.tabBar, { backgroundColor: theme.panel, borderColor: theme.border }]}>
        {tabs.map((tb) => (
          <Pressable key={tb.id} style={styles.tabBtn} onPress={() => setSheet(tb.id)}>
            {tb.icon}
            <Text style={styles.tabLabel}>{tb.label}</Text>
          </Pressable>
        ))}
      </View>

      {toast ? (
        <View style={[styles.toast, { backgroundColor: theme.panel, borderColor: '#FACC15' }]}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}

      {/* Alt Paneller */}
      <BottomSheet visible={sheet === 'rewards'} onClose={() => setSheet(null)} title={t(lang, 'dailyLogin')}>
        <RewardsSheet onPlayHard={startHardLevel} />
      </BottomSheet>
      <BottomSheet visible={sheet === 'quests'} onClose={() => setSheet(null)} title={t(lang, 'dailyQuests')}>
        <QuestsSheet />
      </BottomSheet>
      <BottomSheet visible={sheet === 'league'} onClose={() => setSheet(null)} title={t(lang, 'weeklyLeague')}>
        <LeagueSheet />
      </BottomSheet>
      <BottomSheet visible={sheet === 'shop'} onClose={() => setSheet(null)} title={t(lang, 'shop')}>
        <ShopSheet />
      </BottomSheet>

      {/* Hamle Kalmadı (Kilitlenme) Modalı */}
      <Modal visible={stuckOpen} transparent animationType="fade" onRequestClose={() => setStuckOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
            <Text style={styles.modalTitle}>
              {lang === 'tr' ? 'Hamle Kalmadı!' : 'No Moves Left!'}
            </Text>
            <Text style={styles.modalSub}>
              {lang === 'tr'
                ? 'Bu durumda geçerli hamle yok. Ücretsiz yeniden başlatabilir veya +1 tüp ekleyebilirsin.'
                : 'No valid moves remain. Restart for free or add an extra tube.'}
            </Text>
            <Pressable style={styles.goldBtn} onPress={resetCurrentLevel}>
              <Text style={styles.goldBtnText}>
                {lang === 'tr' ? 'Bölümü Yeniden Başlat (Ücretsiz)' : 'Restart Level (Free)'}
              </Text>
            </Pressable>
            <Pressable
              style={[styles.ghostBtn, { borderColor: '#FACC15' }]}
              onPress={onAddTube}
            >
              <Text style={[styles.ghostBtnText, { color: '#FACC15' }]}>
                {t(lang, 'addTube')} (50)
              </Text>
            </Pressable>
            <Pressable style={[styles.ghostBtn, { borderColor: theme.border }]} onPress={() => setStuckOpen(false)}>
              <Text style={styles.ghostBtnText}>{t(lang, 'close')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Canlar Modalı */}
      <Modal visible={livesOpen} transparent animationType="fade" onRequestClose={() => setLivesOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
            <Text style={styles.modalTitle}>{t(lang, 'lives')}</Text>
            <Text style={styles.modalSub}>
              {lives >= 5
                ? t(lang, 'fullLives')
                : `${t(lang, 'nextLifeIn')}: ${mins}:${String(secs).padStart(2, '0')}`}
            </Text>
            {lives < 5 && (
              <>
                <Pressable style={styles.goldBtn} onPress={onWatchLifeAd}>
                  <Text style={styles.goldBtnText}>{t(lang, 'watchAd')} +1</Text>
                </Pressable>
                <Pressable style={[styles.ghostBtn, { borderColor: theme.border }]} onPress={onCoinFillLives}>
                  <Text style={styles.ghostBtnText}>{t(lang, 'refillWithCoins')} (150)</Text>
                </Pressable>
              </>
            )}
            <Pressable style={[styles.ghostBtn, { borderColor: theme.border }]} onPress={() => setLivesOpen(false)}>
              <Text style={styles.ghostBtnText}>{t(lang, 'close')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Bölüm Tamamlandı Modalı */}
      <Modal visible={winOpen} transparent animationType="fade" onRequestClose={onNextLevel}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { fontSize: 24 }]}>{t(lang, 'levelComplete')}</Text>
            <View style={styles.rewardRow}>
              <Coins size={20} color="#FACC15" />
              <Text style={styles.rewardText}>{rewardCoins}</Text>
            </View>
            {noUndoBonus && (
              <Text style={styles.bonusTag}>+ {t(lang, 'noUndoUsed')} 15</Text>
            )}
            <Pressable
              disabled={doubled}
              style={[styles.goldBtn, doubled && { opacity: 0.45 }]}
              onPress={onDoubleReward}
            >
              <Text style={styles.goldBtnText}>{t(lang, 'doubleWithAd')}</Text>
            </Pressable>
            <Pressable style={styles.goldBtn} onPress={onNextLevel}>
              <Text style={styles.goldBtnText}>{t(lang, 'nextLevel')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {winOpen && (
        <ConfettiCannon
          count={90}
          origin={{ x: W / 2, y: -20 }}
          fadeOut
          autoStart
        />
      )}

      <AdOverlay remainingMs={adRemaining} />
    </SafeAreaView>
  );
}

function JokerBtn({
  label,
  cost,
  icon,
  panel,
  border,
  onPress,
}: {
  label: string;
  cost: number;
  icon: React.ReactNode;
  panel: string;
  border: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.jokerBtn,
        {
          backgroundColor: panel,
          borderColor: border,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        },
      ]}
    >
      {icon}
      <Text style={styles.jokerLabel}>{label}</Text>
      <View style={styles.costBadge}>
        <Text style={styles.costText}>{cost}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  topLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  levelText: { color: '#F8FAFC', fontSize: 16, fontWeight: '800' },
  hardBadge: {
    backgroundColor: '#EF4444',
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  livesWrap: {
    flexDirection: 'row',
    gap: 3,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },
  topRight: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 6 },
  coinWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 16,
  },
  coinText: { color: '#F8FAFC', fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  resetIconBtn: {
    borderWidth: 1,
    padding: 6,
    borderRadius: 12,
  },
  langBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  langText: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  langActive: { color: '#FACC15' },
  langSep: { color: '#475569', fontSize: 11 },
  board: { flex: 1, justifyContent: 'center', paddingHorizontal: 16 },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 16 },
  jokerBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  jokerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  jokerLabel: { color: '#F8FAFC', fontSize: 12, fontWeight: '700' },
  costBadge: {
    backgroundColor: '#FACC15',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  costText: { color: '#0B1020', fontSize: 10, fontWeight: '800', fontVariant: ['tabular-nums'] },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  tabBtn: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  tabLabel: { color: '#94A3B8', fontSize: 10, fontWeight: '600' },
  toast: {
    position: 'absolute',
    bottom: 108,
    alignSelf: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  toastText: { color: '#F8FAFC', fontSize: 12, fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 320,
    borderWidth: 1,
    borderRadius: 18,
    padding: 22,
    gap: 12,
    alignItems: 'center',
  },
  modalTitle: { color: '#F8FAFC', fontSize: 19, fontWeight: '800' },
  modalSub: { color: '#94A3B8', fontSize: 13, textAlign: 'center', fontVariant: ['tabular-nums'] },
  rewardRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rewardText: { color: '#FACC15', fontSize: 24, fontWeight: '800', fontVariant: ['tabular-nums'] },
  bonusTag: { color: '#22C55E', fontSize: 12, fontWeight: '700' },
  goldBtn: {
    backgroundColor: '#FACC15',
    width: '100%',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  goldBtnText: { color: '#0B1020', fontWeight: '800', fontSize: 14 },
  ghostBtn: {
    width: '100%',
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  ghostBtnText: { color: '#F8FAFC', fontWeight: '600', fontSize: 13 },
});