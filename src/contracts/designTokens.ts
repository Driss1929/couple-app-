/**
 * Canonical I² Universe Design Tokens shared across Web Tailwind v4 and Expo / NativeWind.
 */

export const I2_DESIGN_TOKENS = {
  brand: {
    burgundy: '#7A1C3D',
    burgundyDark: '#5A122B',
    roseAccent: '#E06C93',
    blushTint: '#FDF5F7',
    lavenderSoft: '#F5F0FA',
    amberGold: '#D4A359',
    emeraldSafe: '#2D6A4F',
    danger: '#C1121F',
  },
  surfaces: {
    lightCanvas: '#FCF8F7',
    lightCard: '#FFFFFF',
    lightMuted: '#FAF4F6',
    lightBorder: '#EAE0E5',
    darkCanvas: '#120D14',
    darkCard: '#1C1420',
    darkMuted: '#261C2B',
    darkBorder: '#38293E',
  },
  text: {
    lightPrimary: '#231820',
    lightSecondary: '#6E5D68',
    darkPrimary: '#FAF5F7',
    darkSecondary: '#B9A9B8',
  },
  typography: {
    displayFont: 'Fraunces',
    sansFont: 'Plus Jakarta Sans',
    monoFont: 'JetBrains Mono',
  },
  radii: {
    control: 12,
    card: 20,
    hero: 24,
  },
  spacing: {
    touchMinPx: 44,
    cardPaddingPx: 20,
    gridGapPx: 16,
  },
} as const;
