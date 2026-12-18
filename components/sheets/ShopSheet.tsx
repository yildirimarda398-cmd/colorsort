import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Modal, Alert } from 'react-native';
import { Ban, Coins, Check, Info, RotateCcw } from 'lucide-react-native';
import { useGame } from '../../game/GameContext';
import { t } from '../../game/i18n';
import { IAP_PACKS, REMOVE_ADS_PRICE } from '../../game/adService';
import { getTheme, THEMES } from '../../game/themes';

export default function ShopSheet() {
  const {
    lang,
    coins,
    removeAds,
    ownedThemes,
    themeId,
    buyTheme,
    setThemeId,
    addCoins,
    setRemoveAds,
    obsidianUnlocked,
  } = useGame();

  const theme = useMemo(() => getTheme(themeId), [themeId]);
  const purchasable = THEMES.filter((th) => th.id !== 'obsidian' || obsidianUnlocked);

  const [legalOpen, setLegalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<'privacy' | 'kvkk' | 'terms'>('privacy');
  const legalBody =
    legalTab === 'privacy'
      ? t(lang, 'privacyBody')
      : legalTab === 'kvkk'
      ? t(lang, 'kvkkBody')
      : t(lang, 'termsBody');

  const onRestorePurchases = () => {
    if (removeAds) {
      Alert.alert(
        lang === 'tr' ? 'Satın Alımlar' : 'Purchases',
        lang === 'tr'
          ? 'Reklamları Kaldırma satın alımınız zaten aktif.'
          : 'Your Remove Ads purchase is already active.'
      );
    } else {
      Alert.alert(
        lang === 'tr' ? 'Geri Yükleme' : 'Restore Purchases',
        lang === 'tr'
          ? 'Geri yüklenecek aktif bir satın alım bulunamadı.'
          : 'No active purchases found to restore.'
      );
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={s.sectionTitle}>{t(lang, 'removeAds')}</Text>
      <View style={[s.card, { backgroundColor: theme.panel, borderColor: theme.border }]}>
        <View style={s.iconWrap}>
          <Ban size={20} color="#FACC15" />
        </View>
        <View style={s.cardBody}>
          <Text style={s.cardTitle}>{REMOVE_ADS_PRICE}</Text>
          <Text style={s.cardDesc}>{t(lang, 'removeAdsDesc')}</Text>
        </View>
        <Pressable
          disabled={removeAds}
          onPress={() => setRemoveAds(true)}
          style={({ pressed }) => [
            s.buyBtn,
            removeAds && { opacity: 0.45 },
            !removeAds && pressed && { transform: [{ scale: 0.96 }] },
          ]}
        >
          <Text style={s.buyText}>{removeAds ? t(lang, 'owned') : t(lang, 'buy')}</Text>
        </Pressable>
      </View>

      <Text style={s.sectionTitle}>{t(lang, 'coinPacks')}</Text>
      <View style={s.packRow}>
        {IAP_PACKS.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => addCoins(p.coins)}
            style={({ pressed }) => [
              s.pack,
              { backgroundColor: theme.panel, borderColor: theme.border },
              pressed && { transform: [{ scale: 0.96 }] },
            ]}
          >
            <Coins size={18} color="#FACC15" />
            <Text style={s.packCoins}>{p.coins}</Text>
            <Text style={s.packPrice}>{p.priceLabel}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={s.sectionTitle}>{t(lang, 'themes')}</Text>
      {purchasable.map((th) => {
        const owned = ownedThemes.includes(th.id) || (th.id === 'obsidian' && obsidianUnlocked);
        const equipped = themeId === th.id;
        return (
          <View
            key={th.id}
            style={[
              s.card,
              {
                backgroundColor: theme.panel,
                borderColor: equipped ? '#FACC15' : theme.border,
              },
            ]}
          >
            <View style={[s.swatch, { backgroundColor: th.bg, borderColor: th.border }]}>
              <View style={[s.swatchGlass, { backgroundColor: th.glassEdge }]} />
            </View>
            <View style={s.cardBody}>
              <Text style={s.cardTitle}>{t(lang, th.nameKey)}</Text>
              <Text style={s.cardDesc}>
                {owned
                  ? equipped
                    ? t(lang, 'equipped')
                    : t(lang, 'owned')
                  : `${t(lang, 'shop')} · ${th.price}`}
              </Text>
            </View>
            {owned ? (
              <Pressable
                disabled={equipped}
                onPress={() => setThemeId(th.id)}
                style={({ pressed }) => [
                  s.buyBtn,
                  equipped && { opacity: 0.55 },
                  !equipped && pressed && { transform: [{ scale: 0.96 }] },
                ]}
              >
                {equipped ? (
                  <Check size={16} color="#0B1020" />
                ) : (
                  <Text style={s.buyText}>{t(lang, 'equip')}</Text>
                )}
              </Pressable>
            ) : (
              <Pressable
                onPress={() => buyTheme(th.id, th.price)}
                style={({ pressed }) => [
                  s.buyBtn,
                  coins < th.price && { opacity: 0.4 },
                  coins >= th.price && pressed && { transform: [{ scale: 0.96 }] },
                ]}
              >
                <Text style={s.buyText}>{th.price}</Text>
              </Pressable>
            )}
          </View>
        );
      })}

      <View style={{ height: 10 }} />
      <View style={s.footerActions}>
        <Pressable
          style={({ pressed }) => [
            s.legalBtn,
            { backgroundColor: theme.panel, borderColor: theme.border },
            pressed && { opacity: 0.75 },
          ]}
          onPress={onRestorePurchases}
        >
          <RotateCcw size={14} color="#FACC15" />
          <Text style={[s.legalBtnText, { color: '#F8FAFC' }]}>
            {lang === 'tr' ? 'Satın Alımları Geri Yükle' : 'Restore Purchases'}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            s.legalBtn,
            { backgroundColor: theme.panel, borderColor: theme.border },
            pressed && { opacity: 0.75 },
          ]}
          onPress={() => setLegalOpen(true)}
        >
          <Info size={14} color="#94A3B8" />
          <Text style={s.legalBtnText}>{t(lang, 'legal')}</Text>
        </Pressable>
      </View>
      <View style={{ height: 20 }} />

      <Modal visible={legalOpen} transparent animationType="fade" onRequestClose={() => setLegalOpen(false)}>
        <View style={s.legalBackdrop}>
          <View style={[s.legalCard, { backgroundColor: theme.bg, borderColor: theme.border }]}>
            <Text style={s.legalTitle}>{t(lang, 'legalAndPrivacy')}</Text>
            <View style={[s.tabRow, { backgroundColor: theme.panel, borderColor: theme.border }]}>
              {(
                [
                  ['privacy', 'tabPrivacy'],
                  ['kvkk', 'tabKvkk'],
                  ['terms', 'tabTerms'],
                ] as const
              ).map(([id, key]) => (
                <Pressable
                  key={id}
                  onPress={() => setLegalTab(id)}
                  style={[s.tabBtn, legalTab === id && s.tabActive]}
                >
                  <Text style={[s.tabText, legalTab === id && s.tabTextActive]}>
                    {t(lang, key)}
                  </Text>
                </Pressable>
              ))}
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={s.legalBody}>{legalBody}</Text>
            </ScrollView>
            <Pressable style={s.legalClose} onPress={() => setLegalOpen(false)}>
              <Text style={s.legalCloseText}>{t(lang, 'close')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  sectionTitle: { color: '#F8FAFC', fontSize: 15, fontWeight: '800', marginTop: 14, marginBottom: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 16,
    minHeight: 68,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(250, 204, 21, 0.12)',
  },
  cardBody: { flex: 1 },
  cardTitle: { color: '#F8FAFC', fontSize: 14, fontWeight: '700' },
  cardDesc: { color: '#94A3B8', fontSize: 12, lineHeight: 17 },
  buyBtn: {
    backgroundColor: '#FACC15',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    minWidth: 64,
    alignItems: 'center',
  },
  buyText: { color: '#0B1020', fontWeight: '800', fontSize: 12 },
  packRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  pack: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  packCoins: { color: '#F8FAFC', fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  packPrice: { color: '#FACC15', fontSize: 12, fontWeight: '700' },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  swatchGlass: { width: 6, height: '80%', borderRadius: 3, marginBottom: 4, opacity: 0.55 },
  footerActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  legalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  legalBtnText: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  legalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  legalCard: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '80%',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  legalTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '800', textAlign: 'center' },
  tabRow: {
    flexDirection: 'row',
    gap: 6,
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: '#FACC15' },
  tabText: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: '#0B1020', fontWeight: '800' },
  legalBody: { color: '#94A3B8', fontSize: 13, lineHeight: 20, paddingBottom: 8 },
  legalClose: {
    backgroundColor: '#FACC15',
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  legalCloseText: { color: '#0B1020', fontWeight: '800', fontSize: 14 },
});