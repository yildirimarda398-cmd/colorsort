import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Trophy } from 'lucide-react-native';
import { useGame } from '../../game/GameContext';
import { t } from '../../game/i18n';
import { getTheme } from '../../game/themes';

interface Bot {
  name: string;
  cups: number;
}

const NAMES = [
  'Aylin', 'Kerem', 'Deniz', 'Mert', 'Selin', 'Barış', 'Ece', 'Emre',
  'Gizem', 'Onur', 'Ceren', 'Volkan', 'İpek', 'Tuna', 'Melis', 'Arda',
  'Nehir', 'Berk', 'Zeynep', 'Kaan',
];

function tierRange(tier: string): { lo: number; hi: number } {
  if (tier === 'silver') return { lo: 7, hi: 13 };
  if (tier === 'gold') return { lo: 4, hi: 10 };
  if (tier === 'diamond') return { lo: 2, hi: 8 };
  return { lo: 10, hi: 16 }; // bronze
}

export default function LeagueSheet() {
  const { lang, themeId, league } = useGame();
  const theme = useMemo(() => getTheme(themeId), [themeId]);
  const { lo } = tierRange(league.tier);

  const rows = useMemo(() => {
    const seed = league.cups * 13 + 7;
    const bots: Bot[] = NAMES.map((name, i) => {
      // Kupa sayısına göre sabit, tutarlı bot puanları
      const v = ((seed * (i + 3) * 31) % 97) / 97;
      return { name, cups: Math.max(0, Math.round(v * (league.cups + 400))) };
    });
    const all = [...bots, { name: 'YOU', cups: league.cups }];
    return all.sort((a, b) => b.cups - a.cups);
  }, [league.cups]);

  const youIdx = rows.findIndex((r) => r.name === 'YOU');
  const tierName =
    league.tier === 'silver'
      ? t(lang, 'silver')
      : league.tier === 'gold'
      ? t(lang, 'gold')
      : league.tier === 'diamond'
      ? t(lang, 'diamond')
      : t(lang, 'bronze');

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={s.headerRow}>
        <Text style={s.tierTitle}>{tierName}</Text>
        <Text style={s.seasonEnd}>{t(lang, 'seasonEnds')}</Text>
      </View>

      <View style={s.zones}>
        <Text style={s.promo}>
          ▲ {t(lang, 'promotion')} (1-{lo - 1})
        </Text>
        <Text style={s.demote}>
          ▼ {t(lang, 'demotion')} ({rows.length - 4}-{rows.length})
        </Text>
      </View>

      {rows.map((r, i) => {
        const isYou = r.name === 'YOU';
        const isPromo = i < lo - 1;
        const isDemote = i >= rows.length - 4;
        return (
          <View
            key={i}
            style={[
              s.row,
              {
                backgroundColor: isYou ? 'rgba(250, 204, 21, 0.12)' : theme.panel,
                borderColor: isYou ? 'rgba(250, 204, 21, 0.45)' : theme.border,
              },
              isPromo && s.promoRow,
              isDemote && s.demoteRow,
            ]}
          >
            <Text style={[s.rank, isYou && { color: '#FACC15', fontWeight: '800' }]}>
              {i + 1}
            </Text>
            <Text style={[s.name, isYou && { color: '#FACC15', fontWeight: '800' }]}>
              {isYou ? t(lang, 'you') : r.name}
            </Text>
            <View style={s.cupWrap}>
              <Trophy size={13} color="#FACC15" />
              <Text style={s.cups}>{r.cups}</Text>
            </View>
          </View>
        );
      })}

      <Text style={s.rankNote}>
        {t(lang, 'seasonRank')}: {youIdx + 1}
      </Text>
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  tierTitle: { color: '#F8FAFC', fontSize: 19, fontWeight: '800' },
  seasonEnd: { color: '#94A3B8', fontSize: 11, fontWeight: '600' },
  zones: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  promo: { color: '#22C55E', fontSize: 11, fontWeight: '700' },
  demote: { color: '#EF4444', fontSize: 11, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 5,
  },
  promoRow: { borderLeftWidth: 3, borderLeftColor: '#22C55E' },
  demoteRow: { borderLeftWidth: 3, borderLeftColor: '#EF4444' },
  rank: {
    color: '#94A3B8',
    width: 28,
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  name: { color: '#F8FAFC', flex: 1, fontSize: 14, fontWeight: '600' },
  cupWrap: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  cups: {
    color: '#FACC15',
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
  },
  rankNote: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 12,
  },
});