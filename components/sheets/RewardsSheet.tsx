import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Gift, Lock, Zap, Check } from 'lucide-react-native';
import { useGame } from '../../game/GameContext';
import { t } from '../../game/i18n';
import { getTheme } from '../../game/themes';

const DAY_REWARDS = [50, 75, 100, 125, 150, 200, 0]; // 7. gün Obsidian temasını açar

interface Props {
  onPlayHard: () => void;
}

export default function RewardsSheet({ onPlayHard }: Props) {
  const {
    lang,
    themeId,
    loginStreak,
    loginLast,
    dailyHardDone,
    bumpLoginStreak,
    addCoins,
    obsidianUnlocked,
    setObsidianUnlocked,
  } = useGame();

  const theme = useMemo(() => getTheme(themeId), [themeId]);
  const today = new Date().toISOString().slice(0, 10);
  const canClaim = loginLast !== today && loginStreak < 7;

  const claim = () => {
    const day = bumpLoginStreak();
    const reward = DAY_REWARDS[day - 1];
    if (day === 7) {
      if (!obsidianUnlocked) setObsidianUnlocked(true);
    } else if (reward > 0) {
      addCoins(reward);
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={s.sub}>{t(lang, 'dailyLoginSub')}</Text>
      <View style={s.grid}>
        {DAY_REWARDS.map((r, i) => {
          const day = i + 1;
          const claimed = day <= loginStreak;
          const isNext = day === loginStreak + 1 && canClaim;
          return (
            <View
              key={day}
              style={[
                s.cell,
                { backgroundColor: theme.panel, borderColor: theme.border },
                isNext && { borderColor: '#FACC15', borderWidth: 2 },
                claimed && { opacity: 0.65 },
              ]}
            >
              <Text style={s.dayLabel}>
                {t(lang, 'dayStreak')} {day}
              </Text>
              {day === 7 ? (
                <Text style={[s.reward, { color: '#FACC15', fontSize: 11, textAlign: 'center' }]}>
                  {t(lang, 'themeObsidian')}
                </Text>
              ) : (
                <Text style={s.reward}>{r}</Text>
              )}
              {claimed && (
                <View style={s.claimedRow}>
                  <Check size={10} color="#22C55E" />
                  <Text style={s.claimedTag}>{t(lang, 'claimed')}</Text>
                </View>
              )}
              {!claimed && loginStreak >= day && <Lock size={14} color="#64748B" />}
            </View>
          );
        })}
      </View>

      {obsidianUnlocked && loginStreak >= 7 && (
        <Text style={s.unlockedNote}>{t(lang, 'themeUnlocked')}</Text>
      )}

      <Pressable
        disabled={!canClaim}
        onPress={claim}
        style={({ pressed }) => [
          s.cta,
          !canClaim && { opacity: 0.45 },
          canClaim && pressed && { transform: [{ scale: 0.97 }] },
        ]}
      >
        <Gift size={18} color="#0B1020" />
        <Text style={s.ctaText}>
          {canClaim
            ? t(lang, 'claim')
            : loginLast === today
            ? t(lang, 'tomorrow')
            : t(lang, 'claimed')}
        </Text>
      </Pressable>

      <View style={[s.divider, { backgroundColor: theme.border }]} />
      <Text style={s.sectionTitle}>{t(lang, 'dailyReward')}</Text>
      <Text style={s.sub}>{t(lang, 'dailyRewardSub')}</Text>
      <Pressable
        disabled={dailyHardDone}
        onPress={onPlayHard}
        style={({ pressed }) => [
          s.cta,
          dailyHardDone && { opacity: 0.45 },
          !dailyHardDone && pressed && { transform: [{ scale: 0.97 }] },
        ]}
      >
        <Zap size={18} color="#0B1020" />
        <Text style={s.ctaText}>
          {dailyHardDone ? t(lang, 'dailyDone') : t(lang, 'playDaily')}
        </Text>
      </Pressable>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  sub: { color: '#94A3B8', fontSize: 13, lineHeight: 19, marginBottom: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  cell: {
    width: '23%',
    flexGrow: 1,
    flexBasis: '23%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  dayLabel: { color: '#94A3B8', fontSize: 10, fontWeight: '600', marginBottom: 4 },
  reward: { color: '#FACC15', fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  claimedRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 3 },
  claimedTag: { color: '#22C55E', fontSize: 9, fontWeight: '700' },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FACC15',
    paddingVertical: 13,
    borderRadius: 12,
  },
  ctaText: { color: '#0B1020', fontWeight: '800', fontSize: 15 },
  divider: { height: 1, marginVertical: 18 },
  sectionTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '800', marginBottom: 6 },
  unlockedNote: { color: '#FACC15', fontSize: 12, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
});