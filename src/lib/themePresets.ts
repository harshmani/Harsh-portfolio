export type ThemePresetId = 'sumi-e' | 'blueprint' | 'moss-paper' | 'sepia-scroll'
export type TypographyStyleId = 'sumi-e' | 'editorial' | 'modern'

export interface ThemePresetDefinition {
  id: ThemePresetId
  name: string
  shortName: string
  tagline: string
  sealMark: string
  radius: string
  palette: {
    sealColor: string
    shuDeepColor: string
    shuGlowColor: string
    secondaryColor: string
    tertiaryColor: string
    paperColor: string
    agedPaperColor: string
    paperWhiteColor: string
    nightWaterColor: string
    inkColor: string
    inkWetColor: string
    inkSmokeColor: string
    mistColor: string
    mistLightColor: string
    nightInkColor: string
    goldColor: string
  }
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePresetDefinition> = {
  'sumi-e': {
    id: 'sumi-e',
    name: 'Classic Sumi-e',
    shortName: 'Sumi-e',
    tagline: 'Warm washi, charcoal ink & vermilion seal',
    sealMark: '墨',
    radius: '2px',
    palette: {
      sealColor: '#B33A2F',
      shuDeepColor: '#9E2F26',
      shuGlowColor: '#E87568',
      secondaryColor: '#4A4741',
      tertiaryColor: '#171715',
      paperColor: '#F1EBDD',
      agedPaperColor: '#E7DECD',
      paperWhiteColor: '#F8F5EC',
      nightWaterColor: '#0B0B0A',
      inkColor: '#171715',
      inkWetColor: '#4A4741',
      inkSmokeColor: '#615D55',
      mistColor: '#8A8378',
      mistLightColor: '#B9B2A4',
      nightInkColor: '#F1EBDD',
      goldColor: '#9C7C3C',
    },
  },
  blueprint: {
    id: 'blueprint',
    name: 'Indigo Blueprint',
    shortName: 'Blueprint',
    tagline: 'Cyanotype drafting paper & architectural ink',
    sealMark: '図',
    radius: '3px',
    palette: {
      sealColor: '#1E5A8A',
      shuDeepColor: '#17466C',
      shuGlowColor: '#7CC4EA',
      secondaryColor: '#354C5C',
      tertiaryColor: '#132C3B',
      paperColor: '#EDF2F3',
      agedPaperColor: '#DAE3E6',
      paperWhiteColor: '#F8FBFC',
      nightWaterColor: '#101A22',
      inkColor: '#14202A',
      inkWetColor: '#354C5C',
      inkSmokeColor: '#486070',
      mistColor: '#6E8594',
      mistLightColor: '#B4C7D4',
      nightInkColor: '#E9F1F5',
      goldColor: '#2A7B9B',
    },
  },
  'moss-paper': {
    id: 'moss-paper',
    name: 'Moss & Paper',
    shortName: 'Moss',
    tagline: 'Unbleached botanical washi & sage ink',
    sealMark: '苔',
    radius: '6px',
    palette: {
      sealColor: '#4C643E',
      shuDeepColor: '#3B4F30',
      shuGlowColor: '#B5C994',
      secondaryColor: '#4B5044',
      tertiaryColor: '#292C25',
      paperColor: '#F1F0E6',
      agedPaperColor: '#E1E0D2',
      paperWhiteColor: '#F7F6ED',
      nightWaterColor: '#171A15',
      inkColor: '#20231C',
      inkWetColor: '#4B5044',
      inkSmokeColor: '#5C6155',
      mistColor: '#82877A',
      mistLightColor: '#C0C5B6',
      nightInkColor: '#EEEFE5',
      goldColor: '#8A7E46',
    },
  },
  'sepia-scroll': {
    id: 'sepia-scroll',
    name: 'Sepia Scroll',
    shortName: 'Sepia',
    tagline: 'Aged parchment, roasted umber & terracotta',
    sealMark: '巻',
    radius: '3px',
    palette: {
      sealColor: '#8B3D2E',
      shuDeepColor: '#713022',
      shuGlowColor: '#D88B6D',
      secondaryColor: '#5E4E41',
      tertiaryColor: '#382D24',
      paperColor: '#EFE4CF',
      agedPaperColor: '#E2D2B6',
      paperWhiteColor: '#F6EFDF',
      nightWaterColor: '#191713',
      inkColor: '#2B2119',
      inkWetColor: '#5E4E41',
      inkSmokeColor: '#6E5D4F',
      mistColor: '#8E7D6D',
      mistLightColor: '#CBBBA6',
      nightInkColor: '#F5E9D3',
      goldColor: '#9A7238',
    },
  },
}

export const THEME_PRESET_LIST: ThemePresetDefinition[] = [
  THEME_PRESETS['sumi-e'],
  THEME_PRESETS.blueprint,
  THEME_PRESETS['moss-paper'],
  THEME_PRESETS['sepia-scroll'],
]

export function isThemePresetId(value: unknown): value is ThemePresetId {
  return value === 'sumi-e' || value === 'blueprint' || value === 'moss-paper' || value === 'sepia-scroll'
}

export function isTypographyStyleId(value: unknown): value is TypographyStyleId {
  return value === 'sumi-e' || value === 'editorial' || value === 'modern'
}
