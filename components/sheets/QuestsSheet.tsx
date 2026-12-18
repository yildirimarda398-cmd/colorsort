import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { CheckCircle2, Circle, Check } from 'lucide-react-native';
import { useGame, QuestState } from '../../game/GameContext';
import { t } from '../../game/i18n';
import { getTheme } from '../../game/themes';

const TARGETS = [3, 1, 1];
const REWARDS = [80, 50, 60];

function questProgress(q: QuestState, idx: number): number {
  if (idx === 0) return q.p1;
  if (idx === 1) return q.p2;
  return q.p3;
}

function questClaimed(q: QuestState, idx: number): boolean {
  if (idx === 0) return q.c1;
  if (idx === 1) return q.c2;
  return q.c3;
}

function questKey(idx: number): string {
  return `quest${idx + 1}`;
}

export default function QuestsSheet() {
  const { lang, themeId, quests, claimQuest } = useGame();
  const theme = useMemo(() => getTheme(themeId), [themeId]);
  const keys = [0, 1, 2];

  return (
    <View>
      <Text style={s.sub}>{t(lang, 'dailyQuestsSub')}</Text>
      {keys.map((idx) => {
        const progress = Math.min(questProgress(quests, idx), TARGETS[idx]);
        const done = progress >= TARGETS[idx];
        const claimed = questClaimed(quests, idx);
        const pct = (progress / TARGETS[idx]) * 100;

        return (
          <View
            key={idx}
            style={[
              s.card,
              {
                backgroundColor: theme.panel,
                borderColor: done && !claimed ? '#FACC15' : theme.border,
              },
              claimed && { opacity: 0.7 },
            ]}
          >
            <View style={s.row}>
              {done ? (
                <CheckCircle2 size={18} color={claimed ? '#22C55E' : '#FACC15'} />
              ) : (
                <Circle size={18} color="#475569" />
              )}
              <Text style={s.title}>{t(lang, questKey(idx))}</Text>
            </View>

            <View style={[s.track, { backgroundColor: theme.border }]}>
              <View
                style={[
                  s.fill,
                  {
                    width: `${pct}%`,
                    backgroundColor: claimed ? '#22C55E' : '#FACC15',
                  },
                ]}
              />
            </View>

            <View style={[s.row, { justifyContent: 'space-between', marginBottom: 0 }]}>
              <Text style={s.progressText}>
                {progress} / {TARGETS[idx]}
              </Text>
              <Pressable
                disabled={!done || claimed}
                onPress={() => claimQuest(idx, REWARDS[idx])}
                style={({ pressed }) => [
                  s.claimBtn,
                  claimed && s.claimedBtn,
                  (!done || claimed) && { opacity: claimed ? 0.8 : 0.35 },
                  done && !claimed && pressed && { transform: [{ scale: 0.96 }] },
                ]}
              >
                {claimed && <Check size={12} color="#22C55E" />}
                <Text style={[s.claimText, claimed && { color: '#22C55E' }]}>
                  {claimed ? t(lang, 'claimed') : `${t(lang, 'collect')} · ${REWARDS[idx]}`}
                </Text>
              </Pressable>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  sub: { color: '#94A3B8', fontSize: 13, lineHeight: 19, marginBottom: 14 },
  card: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  title: { color: '#F8FAFC', fontSize: 14, fontWeight: '700', flex: 1 },
  track: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  fill: { height: '100%', borderRadius: 4 },
  progressText: { color: '#94A3B8', fontSize: 12, fontWeight: '600', fontVariant: ['tabular-nums'] },
  claimBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FACC15',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
  },
  claimedBtn: {
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  claimText: { color: '#0B1020', fontWeight: '800', fontSize: 12 },
});