export type Lang = 'tr' | 'en';

type Dict = Record<string, { tr: string; en: string }>;

export const STR: Dict = {
  appTitle: { tr: 'Color Sort Pro', en: 'Color Sort Pro' },
  level: { tr: 'Bölüm', en: 'Level' },
  dayStreak: { tr: 'Gün', en: 'Day' },
  // jokers
  undo: { tr: 'Geri Al', en: 'Undo' },
  shuffle: { tr: 'Karıştır', en: 'Shuffle' },
  addTube: { tr: '+1 Tüp', en: '+1 Tube' },
  // tabs
  rewards: { tr: 'Ödüller', en: 'Rewards' },
  quests: { tr: 'Görevler', en: 'Quests' },
  league: { tr: 'Lig', en: 'League' },
  shop: { tr: 'Mağaza', en: 'Shop' },
  // rewards sheet
  dailyLogin: { tr: '7 Günlük Giriş Ödülü', en: '7-Day Login Reward' },
  dailyLoginSub: { tr: 'Her gün gel, seri ödülünü al. 7. günde Obsidyen teması!', en: 'Come each day for streak rewards. Day 7: Obsidian theme!' },
  claim: { tr: 'Ödülü Al', en: 'Claim' },
  claimed: { tr: 'Alındı', en: 'Claimed' },
  tomorrow: { tr: 'Yarın', en: 'Tomorrow' },
  dailyReward: { tr: 'Günün Zor Bölümü', en: 'Daily Hard Level' },
  dailyRewardSub: { tr: 'Günlük özel bulmaca. Tek şans, büyük ödül.', en: 'Daily special puzzle. One shot, big reward.' },
  playDaily: { tr: 'Zor Bölümü Oyna', en: 'Play Hard Level' },
  dailyDone: { tr: 'Bugün tamamdır', en: 'Done for today' },
  themeUnlocked: { tr: 'Obsidyen teması açıldı!', en: 'Obsidian theme unlocked!' },
  // quests
  dailyQuests: { tr: 'Günlük Görevler', en: 'Daily Quests' },
  dailyQuestsSub: { tr: 'Her gün gece yarısında yenilenir.', en: 'Refreshes at midnight every day.' },
  quest1: { tr: '3 bölüm geç', en: 'Complete 3 levels' },
  quest2: { tr: '1 joker kullan', en: 'Use 1 power-up' },
  quest3: { tr: 'Geri almadan 1 bölüm bitir', en: 'Finish 1 level without undo' },
  collect: { tr: 'Topla', en: 'Collect' },
  // league
  weeklyLeague: { tr: 'Haftalık Lig', en: 'Weekly League' },
  bronze: { tr: 'Bronz', en: 'Bronze' },
  silver: { tr: 'Gümüş', en: 'Silver' },
  gold: { tr: 'Altın', en: 'Gold' },
  diamond: { tr: 'Elmas', en: 'Diamond' },
  promotion: { tr: 'Yükseliş bölgesi', en: 'Promotion zone' },
  demotion: { tr: 'Düşüş bölgesi', en: 'Demotion zone' },
  you: { tr: 'Sen', en: 'You' },
  cups: { tr: 'kupa', en: 'cups' },
  seasonEnds: { tr: 'Sezon hafta sonunda biter', en: 'Season ends Sunday night' },
  // shop
  removeAds: { tr: 'Reklamları Kaldır', en: 'Remove Ads' },
  removeAdsDesc: { tr: 'Tüm reklam pencereleri kalıcı olarak kalkar.', en: 'All ad break windows removed permanently.' },
  buy: { tr: 'Satın Al', en: 'Buy' },
  owned: { tr: 'Sahipsin', en: 'Owned' },
  coinPacks: { tr: 'Altın Paketleri', en: 'Coin Packs' },
  themes: { tr: 'Temalar', en: 'Themes' },
  themeLockedBuyToUnlock: { tr: 'Mağazadan satın al', en: 'Buy in shop' },
  equipped: { tr: 'Kullanımda', en: 'Equipped' },
  equip: { tr: 'Kullan', en: 'Equip' },
  // theme names
  themeNight: { tr: 'Gece', en: 'Night' },
  themeMarble: { tr: 'Mermer', en: 'Marble' },
  themeCopper: { tr: 'Bakır', en: 'Copper' },
  themeObsidian: { tr: 'Obsidyen', en: 'Obsidian' },
  // legal
  legal: { tr: 'Yasal', en: 'Legal' },
  legalAndPrivacy: { tr: 'Yasal ve Gizlilik', en: 'Legal & Privacy' },
  tabPrivacy: { tr: 'Gizlilik', en: 'Privacy' },
  tabKvkk: { tr: 'KVKK', en: 'KVKK' },
  tabTerms: { tr: 'Koşullar', en: 'Terms' },
  // popups
  notEnoughCoins: { tr: 'Altın yetersiz', en: 'Not enough gold' },
  watchAd: { tr: 'Reklam İzle', en: 'Watch Ad' },
  adPlaying: { tr: 'Reklam İzleniyor...', en: 'Playing ad...' },
  adReward: { tr: 'Ödül kazanıldı', en: 'Reward earned' },
  refillWithCoins: { tr: 'Altınla Doldur', en: 'Refill with Gold' },
  fullLives: { tr: 'Canların tam', en: 'Lives are full' },
  nextLifeIn: { tr: 'Sonraki can', en: 'Next life in' },
  // win modal
  levelComplete: { tr: 'Bölüm Tamam!', en: 'Level Complete!' },
  reward: { tr: 'Ödül', en: 'Reward' },
  doubleWithAd: { tr: 'Reklam İzle 2x Altın', en: 'Watch Ad for 2x Gold' },
  nextLevel: { tr: 'Sonraki Bölüm', en: 'Next Level' },
  // lives modal
  lives: { tr: 'Canlar', en: 'Lives' },
  outOfLives: { tr: 'Canın kalmadı. Bekle veya doldur.', en: 'Out of lives. Wait or refill.' },
  // misc
  close: { tr: 'Kapat', en: 'Close' },
  cancel: { tr: 'İptal', en: 'Cancel' },
  ok: { tr: 'Tamam', en: 'OK' },
  noUndoUsed: { tr: 'Geri almadan', en: 'No undo' },
  purchased: { tr: 'Satın alındı', en: 'Purchase complete' },
  simPurchase: { tr: 'Simüle edilmiş satın alma', en: 'Simulated purchase' },
  seasonRank: { tr: 'Sıralaman', en: 'Your rank' },
  privacyBody: {
    tr: 'Son Güncelleme: Aralık 2026\n\nColor Sort Pro; oyun ilerlemenizi, altın bakiyenizi, temalarınızı ve dil tercihinizi yalnızca cihazınızda yerel olarak (AsyncStorage) saklar. Kişisel hesap kaydı veya kimlik verisi toplanmaz.\n\nReklamlı sürümlerde Google AdMob (cihaz reklam kimliği) ve Apple/Google uygulama içi satın alma (IAP) servisleri kullanılabilir. Bu üçüncü taraf SDK\'lar kendi gizlilik politikaları kapsamında yalnızca hizmetin çalışması için gereken sınırlı teknik veriyi işleyebilir.\n\n13 yaşın altındaki çocuklardan bilerek kişisel veri toplanmaz. Uygulamayı cihazınızdan sildiğinizde tüm yerel oyun verileri kalıcı olarak silinir.\n\nİletişim: ornek@eposta.com',
    en: 'Last Updated: December 2026\n\nColor Sort Pro stores your game progress, coin balance, themes, and language preference locally on your device (AsyncStorage). No personal account registration or identity data is collected.\n\nAd-supported builds may use Google AdMob (device advertising ID) and Apple/Google In-App Purchase (IAP) services. These third-party SDKs may process limited technical data strictly necessary to operate under their own privacy policies.\n\nWe do not knowingly collect personal data from children under 13. Uninstalling the app permanently deletes all local game data.\n\nContact: ornek@eposta.com',
  },
  kvkkBody: {
    tr: 'Son Güncelleme: Aralık 2026\n\n6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında veri sorumlusu olarak; oyun içi ilerleme, altın ve tema verileriniz yalnızca cihazınızda yerel olarak tutulur, sunucularımıza aktarılmaz.\n\nReklam ve ödeme servisleri (Google AdMob, Apple/Google IAP) etkinleştirildiğinde, yalnızca hizmetin sunulması için zorunlu asgari teknik veri ilgili sağlayıcılarca işlenir (veri minimizasyonu ilkesi).\n\nKVKK Madde 11 kapsamında; verilerinize erişme, düzeltilmesini veya silinmesini talep etme ve işlemeye itiraz etme haklarına sahipsiniz. Uygulamayı cihazınızdan kaldırarak yerel verilerinizi anında silebilirsiniz.\n\nBaşvuru ve İletişim: ornek@eposta.com',
    en: 'Last Updated: December 2026\n\nUnder Turkish Law No. 6698 (KVKK), your in-game progress, gold, and theme data are stored solely locally on your device and are not transferred to our servers.\n\nWhen advertising and payment services (Google AdMob, Apple/Google IAP) are active, only the minimum technical data necessary to provide the service is processed by those providers (data minimization principle).\n\nUnder Article 11 of KVKK, you have the right to access, rectify, erase, and object to the processing of your data. You may immediately erase local data by uninstalling the app.\n\nContact: ornek@eposta.com',
  },
  termsBody: {
    tr: 'Son Güncelleme: Aralık 2026\n\nColor Sort Pro içindeki altın, temalar ve diğer sanal öğeler yalnızca uygulama içinde kullanım içindir; gerçek paraya çevrilemez ve devredilemez.\n\nUygulama içi satın almalar doğrudan Apple App Store veya Google Play üzerinden işlenir. Ödeme, iptal ve iade talepleri ilgili mağazanın kendi koşullarına tabidir.\n\nUygulama üzerinde hile, tersine mühendislik veya otomatikleştirilmiş avantaj sağlama yasaktır; bu tür durumlarda sanal bakiyeler sıfırlanabilir.\n\nİletişim: ornek@eposta.com',
    en: 'Last Updated: December 2026\n\nGold, themes, and other virtual items in Color Sort Pro are for in-app use only and cannot be exchanged for real money or transferred.\n\nIn-app purchases are processed directly through the Apple App Store or Google Play. Payments, cancellations, and refund requests are subject to the respective store\'s policies.\n\nCheating, reverse engineering, or automated advantage is prohibited and may result in the forfeiture of virtual balances.\n\nContact: ornek@eposta.com',
  },
};

export function t(lang: Lang, key: string): string {
  const entry = STR[key];
  if (!entry) return key;
  return entry[lang];
}