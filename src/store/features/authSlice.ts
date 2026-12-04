'use client'

import { createSlice, PayloadAction } from '@reduxjs/toolkit'

const KEY = 'directors-cut-token'

export interface AuthState {
  token: string | null
  username: string | null
  hydrated: boolean
}

const initialState: AuthState = {
  token: null,
  username: null,
  hydrated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    hydrateAuth(state) {
      if (typeof window === 'undefined') return
      state.token = localStorage.getItem(KEY)
      state.hydrated = true
    },
    setCredentials(state, action: PayloadAction<{ token: string; username: string }>) {
      state.token = action.payload.token
      state.username = action.payload.username
      state.hydrated = true
      if (typeof window !== 'undefined') {
        localStorage.setItem(KEY, action.payload.token)
      }
    },
    logout(state) {
      state.token = null
      state.username = null
      state.hydrated = true
      if (typeof window !== 'undefined') {
        localStorage.removeItem(KEY)
      }
    },
  },
})

export const { hydrateAuth, setCredentials, logout } = authSlice.actions
export default authSlice.reducer
