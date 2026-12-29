import { ThemePaletteId } from '../types/transit';

export interface ThemePaletteOption {
  id: ThemePaletteId;
  name: string;
  tagline: string;
  trendingTag: string;
  primaryHex: string;
  secondaryHex: string;
  darkSurfaceHex: string;
}

export const THEME_PALETTES: ThemePaletteOption[] = [
  {
    id: 'emerald',
    name: 'Emerald Forest',
    tagline: 'Rich emerald & botanical teal',
    trendingTag: 'Default',
    primaryHex: '#059669',
    secondaryHex: '#0d9488',
    darkSurfaceHex: '#04120d',
  },
  {
    id: 'ocean',
    name: 'Oceanic Cyan',
    tagline: 'Nordic sky blue & aqua mist',
    trendingTag: 'Trending #1',
    primaryHex: '#0891b2',
    secondaryHex: '#0284c7',
    darkSurfaceHex: '#041218',
  },
  {
    id: 'cobalt',
    name: 'Midnight Cobalt',
    tagline: 'Electric cobalt & steel sapphire',
    trendingTag: 'Modern Tech',
    primaryHex: '#2563eb',
    secondaryHex: '#4f46e5',
    darkSurfaceHex: '#060c1a',
  },
  {
    id: 'sunset',
    name: 'Sunset Terracotta',
    tagline: 'Warm terracotta & golden amber',
    trendingTag: 'Warm Editorial',
    primaryHex: '#ea580c',
    secondaryHex: '#d97706',
    darkSurfaceHex: '#170c06',
  },
  {
    id: 'rose',
    name: 'Rosewood Berry',
    tagline: 'Sleek crimson rose & blush tint',
    trendingTag: 'Bold Contrast',
    primaryHex: '#e11d48',
    secondaryHex: '#db2777',
    darkSurfaceHex: '#17080f',
  },
];
