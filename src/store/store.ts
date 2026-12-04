import { configureStore } from '@reduxjs/toolkit'
import themeReducer from './features/themeSlice'
import contentReducer from './features/contentSlice'
import authReducer from './features/authSlice'

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    content: contentReducer,
    auth: authReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
