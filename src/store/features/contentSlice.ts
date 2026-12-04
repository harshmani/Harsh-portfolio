'use client'

import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'
import {
  AchievementItem,
  AnimeData,
  ExperienceItem,
  NovelItem,
  Profile,
  ProjectItem,
  PublicContent,
  SkillsData,
} from '@/types/content'

export interface ContentState {
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  profile: Profile | null
  skills: SkillsData
  experience: ExperienceItem[]
  projects: ProjectItem[]
  achievements: AchievementItem[]
  anime: AnimeData
  novels: NovelItem[]
}

const initialState: ContentState = {
  status: 'idle',
  error: null,
  profile: null,
  skills: { categories: [] },
  experience: [],
  projects: [],
  achievements: [],
  anime: { kicker: '', watchedAnime: [], chapters: [] },
  novels: [],
}

export const fetchContent = createAsyncThunk<PublicContent>('content/fetch', async () => {
  const { data } = await axios.get<PublicContent>('/api/content')
  return data
})

const contentSlice = createSlice({
  name: 'content',
  initialState,
  reducers: {
    setContent(_state, action: PayloadAction<PublicContent>): ContentState {
      return { ...action.payload, status: 'succeeded', error: null }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchContent.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchContent.fulfilled, (state, action: PayloadAction<PublicContent>) => {
        state.profile = action.payload.profile
        state.skills = action.payload.skills
        state.experience = action.payload.experience
        state.projects = action.payload.projects
        state.achievements = action.payload.achievements
        state.anime = action.payload.anime
        state.novels = action.payload.novels
        state.status = 'succeeded'
        state.error = null
      })
      .addCase(fetchContent.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message || 'Failed to fetch content'
      })
  },
})

export const { setContent } = contentSlice.actions
export default contentSlice.reducer
