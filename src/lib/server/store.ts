import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { decryptJson, encryptJson } from './encryption'
import { ensureServerEnv } from './ensureEnv'
import { DEFAULT_ANALYTICS } from '@/lib/defaults'
import {
  AchievementItem,
  AnalyticsData,
  AnimeData,
  ContactMessage,
  EngineeringNote,
  ExperienceItem,
  NovelItem,
  Profile,
  ProjectItem,
  PublicContent,
  SkillsData,
} from '@/types/content'

export type CollectionName =
  | 'profile'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'achievements'
  | 'anime'
  | 'novels'
  | 'notes'
  | 'messages'
  | 'analytics'

export interface CollectionMap {
  profile: Profile
  skills: SkillsData
  experience: ExperienceItem[]
  projects: ProjectItem[]
  achievements: AchievementItem[]
  anime: AnimeData
  novels: NovelItem[]
  notes: EngineeringNote[]
  messages: ContactMessage[]
  analytics: AnalyticsData
}

const DATA_DIR = path.join(process.cwd(), 'data')
const SEED_DIR = path.join(process.cwd(), 'seed')

export const COLLECTIONS: readonly CollectionName[] = [
  'profile',
  'skills',
  'experience',
  'projects',
  'achievements',
  'anime',
  'novels',
  'notes',
  'messages',
  'analytics',
] as const

const CACHE_TTL_MS = 30_000

interface CacheEntry<T> {
  value: T
  at: number
}

const globalForStore = globalThis as unknown as {
  __portfolioCache?: Map<string, CacheEntry<unknown>>
  __portfolioBootstrapped?: boolean
}

const cache = globalForStore.__portfolioCache ?? new Map<string, CacheEntry<unknown>>()
globalForStore.__portfolioCache = cache

function encPath(name: string): string {
  return path.join(DATA_DIR, `${name}.enc`)
}

function seedPath(name: string): string {
  return path.join(SEED_DIR, `${name}.json`)
}

export function bootstrapFromSeed(): void {
  ensureServerEnv()
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  for (const name of COLLECTIONS) {
    if (fs.existsSync(encPath(name))) continue
    if (fs.existsSync(seedPath(name))) {
      const seed = JSON.parse(fs.readFileSync(seedPath(name), 'utf8'))
      writeEncrypted(name, seed)
    } else if (name === 'notes') {
      writeEncrypted('notes', [])
    } else if (name === 'messages') {
      writeEncrypted('messages', [])
    } else if (name === 'analytics') {
      writeEncrypted('analytics', { ...DEFAULT_ANALYTICS })
    }
  }
  globalForStore.__portfolioBootstrapped = true
}

export function readThrough<K extends CollectionName>(name: K): CollectionMap[K]
export function readThrough<T = unknown>(name: string): T
export function readThrough<T = unknown>(name: string): T {
  ensureServerEnv()
  if (!globalForStore.__portfolioBootstrapped || !fs.existsSync(encPath(name))) {
    bootstrapFromSeed()
  }
  const hit = cache.get(name) as CacheEntry<T> | undefined
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return hit.value
  }
  const raw = fs.readFileSync(encPath(name), 'utf8')
  const value = decryptJson<T>(raw)
  // Add new default profile features to existing encrypted profiles without
  // replacing any visitor- or admin-configured profile fields.
  if (name === 'profile' && value && typeof value === 'object' && !('musicConfig' in value)) {
    const profileSeedPath = seedPath('profile')
    if (fs.existsSync(profileSeedPath)) {
      const seed = JSON.parse(fs.readFileSync(profileSeedPath, 'utf8')) as Profile
      if (seed.musicConfig) (value as unknown as Profile).musicConfig = seed.musicConfig
    }
  }
  cache.set(name, { value, at: Date.now() })
  return value
}

const MAX_REVISIONS = 5
const REVISIONS_FILE = path.join(DATA_DIR, 'revisions.enc')
const TRACKED_REVISION_COLLECTIONS: readonly CollectionName[] = [
  'profile',
  'skills',
  'experience',
  'projects',
  'achievements',
  'anime',
  'novels',
  'notes',
]

export interface RevisionSnapshot {
  id: string
  collection: CollectionName
  savedAt: string
  summary: string
  data: unknown
}

function summarizeSnapshot(collection: CollectionName, data: unknown): string {
  if (Array.isArray(data)) {
    return `${collection} (${data.length} items)`
  }
  if (collection === 'skills' && data && typeof data === 'object' && 'categories' in data) {
    const cats = (data as SkillsData).categories || []
    return `skills (${cats.length} categories)`
  }
  if (collection === 'anime' && data && typeof data === 'object' && 'watchedAnime' in data) {
    const watched = (data as AnimeData).watchedAnime || []
    return `anime (${watched.length} entries)`
  }
  return `${collection} snapshot`
}

export function getRevisions(): RevisionSnapshot[] {
  ensureServerEnv()
  if (!fs.existsSync(REVISIONS_FILE)) return []
  try {
    const raw = fs.readFileSync(REVISIONS_FILE, 'utf8')
    const list = decryptJson<RevisionSnapshot[]>(raw)
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function saveRevisionsList(list: RevisionSnapshot[]): void {
  ensureServerEnv()
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.writeFileSync(REVISIONS_FILE, encryptJson(list.slice(0, MAX_REVISIONS)), 'utf8')
}

function recordPreWriteSnapshot(name: CollectionName, prevValue: unknown, summary?: string): void {
  const existing = getRevisions()
  const snap: RevisionSnapshot = {
    id: crypto.randomUUID(),
    collection: name,
    savedAt: new Date().toISOString(),
    summary: summary || summarizeSnapshot(name, prevValue),
    data: prevValue,
  }
  saveRevisionsList([snap, ...existing].slice(0, MAX_REVISIONS))
}

export function restoreRevision(id: string): {
  restoredCollection: CollectionName
  revision: RevisionSnapshot
} | null {
  const list = getRevisions()
  const target = list.find((r) => r.id === id)
  if (!target) return null

  if (fs.existsSync(encPath(target.collection))) {
    try {
      const currentRaw = fs.readFileSync(encPath(target.collection), 'utf8')
      const currentVal = decryptJson(currentRaw)
      recordPreWriteSnapshot(
        target.collection,
        currentVal,
        `Before restoring ${target.collection}`,
      )
    } catch {
      // Ignore if unreadable
    }
  }

  writeEncrypted(target.collection, target.data as never, { skipHistory: true })
  return { restoredCollection: target.collection, revision: target }
}

export function writeEncrypted<K extends CollectionName>(
  name: K,
  value: CollectionMap[K],
  options?: { skipHistory?: boolean; summary?: string },
): void
export function writeEncrypted<T = unknown>(
  name: string,
  value: T,
  options?: { skipHistory?: boolean; summary?: string },
): void
export function writeEncrypted<T = unknown>(
  name: string,
  value: T,
  options?: { skipHistory?: boolean; summary?: string },
): void {
  ensureServerEnv()
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })

  if (
    !options?.skipHistory &&
    TRACKED_REVISION_COLLECTIONS.includes(name as CollectionName) &&
    fs.existsSync(encPath(name))
  ) {
    try {
      const prevRaw = fs.readFileSync(encPath(name), 'utf8')
      const prevVal = decryptJson<unknown>(prevRaw)
      if (JSON.stringify(prevVal) !== JSON.stringify(value)) {
        recordPreWriteSnapshot(name as CollectionName, prevVal, options?.summary)
      }
    } catch {
      // Ignore snapshot failure so primary save still succeeds
    }
  }

  fs.writeFileSync(encPath(name), encryptJson(value), 'utf8')
  cache.set(name, { value, at: Date.now() })
}

export function invalidate(name?: string): void {
  if (name) cache.delete(name)
  else cache.clear()
}

export function getPublicContent(): PublicContent {
  return {
    profile: readThrough('profile'),
    skills: readThrough('skills'),
    experience: readThrough('experience'),
    projects: readThrough('projects'),
    achievements: readThrough('achievements'),
    anime: readThrough('anime'),
    novels: readThrough('novels'),
    notes: readThrough('notes'),
  }
}

export function recordAnalyticsEvent(
  type: 'view' | 'resume' | 'novel' | 'project',
  id?: string,
): AnalyticsData {
  const current = { ...DEFAULT_ANALYTICS, ...(readThrough('analytics') || {}) }
  if (type === 'view') current.pageViews += 1
  if (type === 'resume') current.resumeDownloads += 1
  if (type === 'novel' && id) {
    current.novelReads = {
      ...current.novelReads,
      [id]: (current.novelReads?.[id] || 0) + 1,
    }
  }
  if (type === 'project' && id) {
    current.projectClicks = {
      ...current.projectClicks,
      [id]: (current.projectClicks?.[id] || 0) + 1,
    }
  }
  current.updatedAt = new Date().toISOString()
  writeEncrypted('analytics', current)
  return current
}
