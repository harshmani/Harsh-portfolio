'use client'

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import {
  isThemePresetId,
  isTypographyStyleId,
  ThemePresetId,
  TypographyStyleId,
} from '@/lib/themePresets'

const KEY = 'anime-portfolio-theme'
const OVERRIDE_KEY = 'anime-portfolio-theme-override'
const PRESET_OVERRIDE_KEY = 'anime-portfolio-preset-override'
const TYPE_OVERRIDE_KEY = 'anime-portfolio-type-override'
const LOW_FX_KEY = 'anime-portfolio-low-fx'
const CURSOR_KEY = 'anime-portfolio-custom-cursor'

export type ThemeMode = 'daybreak' | 'night'

export interface ThemeSchedule {
  nightStartHour: number
  nightEndHour: number
}

export interface ThemeState {
  mode: ThemeMode
  isManualOverride: boolean
  preset: ThemePresetId
  defaultPreset: ThemePresetId
  isPresetOverride: boolean
  typeStyle: TypographyStyleId
  defaultTypeStyle: TypographyStyleId
  isTypeStyleOverride: boolean
  schedule: ThemeSchedule
  lowFx: boolean
  customCursor: boolean
}

export function isNightHour(start = 19, end = 8): boolean {
  const h = new Date().getHours()
  if (start > end) {
    return h >= start || h < end
  }
  return h >= start && h < end
}

const initialState: ThemeState = {
  mode: 'night',
  isManualOverride: false,
  preset: 'sumi-e',
  defaultPreset: 'sumi-e',
  isPresetOverride: false,
  typeStyle: 'editorial',
  defaultTypeStyle: 'editorial',
  isTypeStyleOverride: false,
  schedule: {
    nightStartHour: 19,
    nightEndHour: 8,
  },
  lowFx: false,
  customCursor: true,
}

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    hydrateTheme(state) {
      if (typeof window === 'undefined') return
      const override = localStorage.getItem(OVERRIDE_KEY)
      if (override === 'night' || override === 'daybreak') {
        state.mode = override
        state.isManualOverride = true
      } else {
        state.isManualOverride = false
        state.mode = isNightHour(state.schedule.nightStartHour, state.schedule.nightEndHour)
          ? 'night'
          : 'daybreak'
      }
      document.documentElement.setAttribute('data-theme', state.mode)

      const presetOverride = localStorage.getItem(PRESET_OVERRIDE_KEY)
      if (isThemePresetId(presetOverride)) {
        state.preset = presetOverride
        state.isPresetOverride = true
      } else {
        state.preset = state.defaultPreset
        state.isPresetOverride = false
      }
      document.documentElement.setAttribute('data-visual-theme', state.preset)

      const typeOverride = localStorage.getItem(TYPE_OVERRIDE_KEY)
      if (isTypographyStyleId(typeOverride)) {
        state.typeStyle = typeOverride
        state.isTypeStyleOverride = true
      } else {
        state.typeStyle = state.defaultTypeStyle
        state.isTypeStyleOverride = false
      }
      document.documentElement.setAttribute('data-type-style', state.typeStyle)

      const storedLowFx = localStorage.getItem(LOW_FX_KEY)
      if (storedLowFx === 'true' || storedLowFx === 'false') {
        state.lowFx = storedLowFx === 'true'
      } else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        state.lowFx = true
      }
      document.documentElement.setAttribute('data-calm-reading', state.lowFx ? 'true' : 'false')

      const storedCursor = localStorage.getItem(CURSOR_KEY)
      if (storedCursor === 'true' || storedCursor === 'false') {
        state.customCursor = storedCursor === 'true'
      }
      document.documentElement.setAttribute(
        'data-custom-cursor',
        state.customCursor ? 'true' : 'false',
      )
    },
    applyFxDefaults(
      state,
      action: PayloadAction<{ defaultLowFx?: boolean; enableCustomCursor?: boolean }>,
    ) {
      if (typeof window === 'undefined') return
      if (
        action.payload.defaultLowFx !== undefined &&
        localStorage.getItem(LOW_FX_KEY) === null
      ) {
        state.lowFx = Boolean(action.payload.defaultLowFx) ||
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
      }
      document.documentElement.setAttribute('data-calm-reading', state.lowFx ? 'true' : 'false')
      if (
        action.payload.enableCustomCursor !== undefined &&
        localStorage.getItem(CURSOR_KEY) === null
      ) {
        state.customCursor = action.payload.enableCustomCursor !== false
        document.documentElement.setAttribute(
          'data-custom-cursor',
          state.customCursor ? 'true' : 'false',
        )
      }
    },
    setDefaultPreset(state, action: PayloadAction<ThemePresetId>) {
      state.defaultPreset = action.payload
      if (!state.isPresetOverride) {
        state.preset = action.payload
        if (typeof window !== 'undefined') {
          document.documentElement.setAttribute('data-visual-theme', action.payload)
        }
      }
    },
    setPreset(state, action: PayloadAction<ThemePresetId>) {
      state.preset = action.payload
      state.isPresetOverride = true
      if (typeof window !== 'undefined') {
        localStorage.setItem(PRESET_OVERRIDE_KEY, action.payload)
        document.documentElement.setAttribute('data-visual-theme', action.payload)
      }
    },
    clearPresetOverride(state) {
      state.isPresetOverride = false
      state.preset = state.defaultPreset
      if (typeof window !== 'undefined') {
        localStorage.removeItem(PRESET_OVERRIDE_KEY)
        document.documentElement.setAttribute('data-visual-theme', state.preset)
      }
    },
    setDefaultTypeStyle(state, action: PayloadAction<TypographyStyleId>) {
      state.defaultTypeStyle = action.payload
      if (!state.isTypeStyleOverride) {
        state.typeStyle = action.payload
        if (typeof window !== 'undefined') {
          document.documentElement.setAttribute('data-type-style', action.payload)
        }
      }
    },
    setTypeStyle(state, action: PayloadAction<TypographyStyleId>) {
      state.typeStyle = action.payload
      state.isTypeStyleOverride = true
      if (typeof window !== 'undefined') {
        localStorage.setItem(TYPE_OVERRIDE_KEY, action.payload)
        document.documentElement.setAttribute('data-type-style', action.payload)
      }
    },
    clearTypeStyleOverride(state) {
      state.isTypeStyleOverride = false
      state.typeStyle = state.defaultTypeStyle
      if (typeof window !== 'undefined') {
        localStorage.removeItem(TYPE_OVERRIDE_KEY)
        document.documentElement.setAttribute('data-type-style', state.typeStyle)
      }
    },
    toggleLowFx(state) {
      state.lowFx = !state.lowFx
      if (typeof window !== 'undefined') {
        localStorage.setItem(LOW_FX_KEY, String(state.lowFx))
        document.documentElement.setAttribute('data-calm-reading', state.lowFx ? 'true' : 'false')
      }
    },
    toggleCustomCursor(state) {
      state.customCursor = !state.customCursor
      if (typeof window !== 'undefined') {
        localStorage.setItem(CURSOR_KEY, String(state.customCursor))
        document.documentElement.setAttribute(
          'data-custom-cursor',
          state.customCursor ? 'true' : 'false',
        )
      }
    },
    toggleTheme(state) {
      state.mode = state.mode === 'daybreak' ? 'night' : 'daybreak'
      state.isManualOverride = true
      if (typeof window !== 'undefined') {
        localStorage.setItem(OVERRIDE_KEY, state.mode)
        localStorage.setItem(KEY, state.mode)
        document.documentElement.setAttribute('data-theme', state.mode)
      }
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload
      state.isManualOverride = true
      if (typeof window !== 'undefined') {
        localStorage.setItem(OVERRIDE_KEY, state.mode)
        localStorage.setItem(KEY, state.mode)
        document.documentElement.setAttribute('data-theme', state.mode)
      }
    },
    setThemeSchedule(
      state,
      action: PayloadAction<{ nightStartHour?: number; nightEndHour?: number }>,
    ) {
      const start = action.payload.nightStartHour ?? state.schedule.nightStartHour
      const end = action.payload.nightEndHour ?? state.schedule.nightEndHour
      state.schedule = { nightStartHour: start, nightEndHour: end }

      if (!state.isManualOverride) {
        const auto = isNightHour(start, end) ? 'night' : 'daybreak'
        if (state.mode !== auto) {
          state.mode = auto
          if (typeof window !== 'undefined') {
            localStorage.setItem(KEY, auto)
            document.documentElement.setAttribute('data-theme', auto)
          }
        }
      }
    },
    syncAutoTheme(state) {
      if (typeof window === 'undefined') return
      const override = localStorage.getItem(OVERRIDE_KEY)
      if (override) return
      const auto = isNightHour(state.schedule.nightStartHour, state.schedule.nightEndHour)
        ? 'night'
        : 'daybreak'
      if (state.mode !== auto) {
        state.mode = auto
        localStorage.setItem(KEY, auto)
        document.documentElement.setAttribute('data-theme', auto)
      }
    },
    clearOverride(state) {
      state.isManualOverride = false
      if (typeof window !== 'undefined') {
        localStorage.removeItem(OVERRIDE_KEY)
      }
      const auto = isNightHour(state.schedule.nightStartHour, state.schedule.nightEndHour)
        ? 'night'
        : 'daybreak'
      state.mode = auto
      if (typeof window !== 'undefined') {
        localStorage.setItem(KEY, auto)
        document.documentElement.setAttribute('data-theme', auto)
      }
    },
    applyTheme(state) {
      if (typeof window !== 'undefined') {
        document.documentElement.setAttribute('data-theme', state.mode)
      }
    },
  },
})

export const {
  hydrateTheme,
  applyFxDefaults,
  setDefaultPreset,
  setPreset,
  clearPresetOverride,
  setDefaultTypeStyle,
  setTypeStyle,
  clearTypeStyleOverride,
  toggleLowFx,
  toggleCustomCursor,
  toggleTheme,
  setTheme,
  setThemeSchedule,
  syncAutoTheme,
  clearOverride,
  applyTheme,
} = themeSlice.actions
export default themeSlice.reducer
