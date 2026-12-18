// Central ad & IAP service. Currently simulates ads with a timed overlay.
// To connect real AdMob later: replace `showRewardedAd` internals with
// the loaded/rewarded flow from `react-native-google-mobile-ads`
// and keep the same promise-based contract (resolve true when reward earned).

export interface AdResult {
  rewarded: boolean;
}

const AD_DURATION_MS = 3000;

export async function showRewardedAd(
  onTick?: (remainingMs: number) => void
): Promise<AdResult> {
  const start = Date.now();
  return new Promise((resolve) => {
    const tick = setInterval(() => {
      const remaining = Math.max(0, AD_DURATION_MS - (Date.now() - start));
      onTick?.(remaining);
      if (remaining <= 0) {
        clearInterval(tick);
        resolve({ rewarded: true });
      }
    }, 100);
  });
}

export interface IapPack {
  id: string;
  productId: string;
  coins: number;
  priceLabel: string;
}

export const REMOVE_ADS_PRODUCT_ID = 'com.colorsortpro.remove_ads';
export const REMOVE_ADS_PRICE = '59,99 TL';

export const IAP_PACKS: IapPack[] = [
  {
    id: 'coins_s',
    productId: 'com.colorsortpro.coins_250',
    coins: 250,
    priceLabel: '59,99 TL',
  },
  {
    id: 'coins_m',
    productId: 'com.colorsortpro.coins_750',
    coins: 750,
    priceLabel: '119,99 TL',
  },
  {
    id: 'coins_l',
    productId: 'com.colorsortpro.coins_2000',
    coins: 2000,
    priceLabel: '149,99 TL',
  },
];