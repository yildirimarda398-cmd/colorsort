export interface ThemeDef {
  id: string;
  nameKey: string;
  price: number;
  bg: string;
  panel: string;
  border: string;
  glass: string;
  glassEdge: string;
  frame: string;
}

export const THEMES: ThemeDef[] = [
  {
    id: 'night',
    nameKey: 'themeNight',
    price: 0,
    bg: '#0B1020', // Daha derin ve modern gece mavisi-siyah arka plan
    panel: '#131A30',
    border: '#253052',
    glass: 'rgba(255,255,255,0.08)',
    glassEdge: 'rgba(255,255,255,0.28)',
    frame: '#334155',
  },
  {
    id: 'marble',
    nameKey: 'themeMarble',
    price: 450,
    bg: '#161922',
    panel: '#1F2430',
    border: '#353C4E',
    glass: 'rgba(241,245,249,0.12)',
    glassEdge: 'rgba(241,245,249,0.34)',
    frame: '#475569',
  },
  {
    id: 'copper',
    nameKey: 'themeCopper',
    price: 800,
    bg: '#1A120E',
    panel: '#261A14',
    border: '#4A3326',
    glass: 'rgba(251,191,132,0.10)',
    glassEdge: 'rgba(251,191,132,0.36)',
    frame: '#6B442A',
  },
  {
    id: 'obsidian',
    nameKey: 'themeObsidian',
    price: 0, // Sadece 7. gün giriş ödülü (satın alınamaz)
    bg: '#07090F',
    panel: '#0F131F',
    border: '#232B3E',
    glass: 'rgba(226,232,240,0.07)',
    glassEdge: 'rgba(250,204,21,0.45)', // Altın kenarlı premium cam
    frame: '#1E293B',
  },
];

export function getTheme(id: string): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

// Sıvı paleti: Birbirinden anında ayırt edilen, canlı ve yüksek kontrastlı 12 renk
export const LIQUID_COLORS = [
  '#EF4444', // canlı kırmızı
  '#F97316', // parlak turuncu
  '#FACC15', // altın sarısı
  '#22C55E', // zümrüt yeşili
  '#14B8A6', // turkuaz
  '#38BDF8', // açık gökyüzü mavisi
  '#3B82F6', // elektrik mavisi
  '#EC4899', // canlı pembe
  '#A855F7', // mor
  '#B45309', // kehribar / kahve
  '#84CC16', // lime yeşili
  '#94A3B8', // gümüş gri
];