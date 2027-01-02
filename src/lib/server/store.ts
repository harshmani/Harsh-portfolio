import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { MongoClient, type Db } from 'mongodb'
import { DEFAULT_ANALYTICS } from '@/lib/defaults'
import { withSkillLogos } from '@/lib/skillLogoCatalog'
import type {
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
  | 'profile' | 'skills' | 'experience' | 'projects' | 'achievements'
  | 'anime' | 'novels' | 'notes' | 'messages' | 'analytics'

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

export const COLLECTIONS: readonly CollectionName[] = [
  'profile', 'skills', 'experience', 'projects', 'achievements',
  'anime', 'novels', 'notes', 'messages', 'analytics',
] as const

const SEED_DIR = path.join(process.cwd(), 'seed')
const STATE_COLLECTION = 'portfolio_state'
const REVISIONS_COLLECTION = 'portfolio_revisions'
const MAX_REVISIONS = 5
const TRACKED_REVISION_COLLECTIONS: readonly CollectionName[] = [
  'profile', 'skills', 'experience', 'projects', 'achievements', 'anime', 'novels', 'notes',
]

type StateDocument = { _id: CollectionName; value: unknown; updatedAt: string }
type RevisionDocument = {
  _id: string
  id: string
  collection: CollectionName
  savedAt: string
  summary: string
  data: unknown
}

const globalForMongo = globalThis as typeof globalThis & {
  __portfolioMongoClient?: MongoClient
  __portfolioMongoDbPromise?: Promise<Db>
}

export async function getMongoDb(): Promise<Db> {
  if (!globalForMongo.__portfolioMongoDbPromise) {
    const uri = process.env.MONGODB_URI
    if (!uri) throw new Error('MONGODB_URI is required. Configure it in the deployment environment.')
    const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 10_000 })
    globalForMongo.__portfolioMongoClient = client
    globalForMongo.__portfolioMongoDbPromise = client.connect().then(() =>
      client.db(process.env.MONGODB_DB_NAME || undefined),
    ).catch((error) => {
      globalForMongo.__portfolioMongoDbPromise = undefined
      throw error
    })
  }
  return globalForMongo.__portfolioMongoDbPromise
}

function seedValue(name: CollectionName): unknown {
  const seedPath = path.join(SEED_DIR, `${name}.json`)
  if (fs.existsSync(seedPath)) return JSON.parse(fs.readFileSync(seedPath, 'utf8'))
  if (name === 'notes' || name === 'messages') return []
  if (name === 'analytics') return { ...DEFAULT_ANALYTICS }
  throw new Error(`No MongoDB document or seed exists for collection "${name}".`)
}

export async function readThrough<K extends CollectionName>(name: K): Promise<CollectionMap[K]>
export async function readThrough<T = unknown>(name: string): Promise<T>
export async function readThrough<T = unknown>(name: string): Promise<T> {
  const db = await getMongoDb()
  const collection = db.collection<StateDocument>(STATE_COLLECTION)
  let doc = await collection.findOne({ _id: name as CollectionName })
  if (!doc) {
    const initial = seedValue(name as CollectionName)
    try {
      await collection.insertOne({ _id: name as CollectionName, value: initial, updatedAt: new Date().toISOString() })
      doc = { _id: name as CollectionName, value: initial, updatedAt: new Date().toISOString() }
    } catch (error) {
      // Concurrent serverless cold starts can seed the same document together.
      if (!(error && typeof error === 'object' && 'code' in error && error.code === 11000)) throw error
      doc = await collection.findOne({ _id: name as CollectionName })
    }
  }
  if (!doc) throw new Error(`Could not load MongoDB document "${name}".`)
  return doc.value as T
}

export async function bootstrapFromSeed(): Promise<void> {
  await Promise.all(COLLECTIONS.map((name) => readThrough(name)))
}

export interface RevisionSnapshot {
  id: string
  collection: CollectionName
  savedAt: string
  summary: string
  data: unknown
}

function summarizeSnapshot(collection: CollectionName, data: unknown): string {
  if (Array.isArray(data)) return `${collection} (${data.length} items)`
  if (collection === 'skills' && data && typeof data === 'object' && 'categories' in data) {
    return `skills (${((data as SkillsData).categories || []).length} categories)`
  }
  if (collection === 'anime' && data && typeof data === 'object' && 'watchedAnime' in data) {
    return `anime (${((data as AnimeData).watchedAnime || []).length} entries)`
  }
  return `${collection} snapshot`
}

export async function getRevisions(): Promise<RevisionSnapshot[]> {
  const db = await getMongoDb()
  return db.collection<RevisionDocument>(REVISIONS_COLLECTION)
    .find({}, { projection: { _id: 0 } })
    .sort({ savedAt: -1 })
    .limit(MAX_REVISIONS)
    .toArray()
}

async function recordPreWriteSnapshot(name: CollectionName, prevValue: unknown, summary?: string): Promise<void> {
  const db = await getMongoDb()
  const revisions = db.collection<RevisionDocument>(REVISIONS_COLLECTION)
  const id = crypto.randomUUID()
  await revisions.insertOne({
    _id: id,
    id,
    collection: name,
    savedAt: new Date().toISOString(),
    summary: summary || summarizeSnapshot(name, prevValue),
    data: prevValue,
  })
  const stale = await revisions.find({}, { projection: { _id: 1 } }).sort({ savedAt: -1 }).skip(MAX_REVISIONS).toArray()
  if (stale.length) await revisions.deleteMany({ _id: { $in: stale.map((item) => item._id) } })
}

export async function restoreRevision(id: string): Promise<{
  restoredCollection: CollectionName
  revision: RevisionSnapshot
} | null> {
  const db = await getMongoDb()
  const revision = await db.collection<RevisionDocument>(REVISIONS_COLLECTION).findOne({ _id: id })
  if (!revision) return null
  await writeThrough(revision.collection, revision.data as never, { skipHistory: true })
  await db.collection<RevisionDocument>(REVISIONS_COLLECTION).deleteOne({ _id: id })
  return { restoredCollection: revision.collection, revision }
}

export async function writeThrough<K extends CollectionName>(
  name: K,
  value: CollectionMap[K],
  options?: { skipHistory?: boolean; summary?: string },
): Promise<void>
export async function writeThrough<T = unknown>(
  name: string,
  value: T,
  options?: { skipHistory?: boolean; summary?: string },
): Promise<void>
export async function writeThrough<T = unknown>(
  name: string,
  value: T,
  options?: { skipHistory?: boolean; summary?: string },
): Promise<void> {
  const db = await getMongoDb()
  const collection = db.collection<StateDocument>(STATE_COLLECTION)
  if (!options?.skipHistory && TRACKED_REVISION_COLLECTIONS.includes(name as CollectionName)) {
    const previous = await collection.findOne({ _id: name as CollectionName })
    if (previous && JSON.stringify(previous.value) !== JSON.stringify(value)) {
      await recordPreWriteSnapshot(name as CollectionName, previous.value, options?.summary)
    }
  }
  await collection.replaceOne(
    { _id: name as CollectionName },
    { value, updatedAt: new Date().toISOString() },
    { upsert: true },
  )
}

export async function getPublicContent(options?: { includePrivateProfileFields?: boolean }): Promise<PublicContent> {
  const [profile, storedSkills, experience, projects, achievements, anime, novels, notes] = await Promise.all([
    readThrough('profile'), readThrough('skills'), readThrough('experience'), readThrough('projects'),
    readThrough('achievements'), readThrough('anime'), readThrough('novels'), readThrough('notes'),
  ])
  const skills = withSkillLogos(storedSkills)
  if (options?.includePrivateProfileFields) {
    return { profile, skills, experience, projects, achievements, anime, novels, notes }
  }

  const { dateOfBirth, ...publicProfile } = profile
  // Accept the admin date input format and legacy ISO timestamps, then reject
  // invalid calendar dates before comparing the month and day each year.
  const birthdayMatch = typeof dateOfBirth === 'string'
    ? dateOfBirth.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/)
    : null
  const birthYear = birthdayMatch ? Number(birthdayMatch[1]) : 0
  const month = birthdayMatch ? Number(birthdayMatch[2]) : 0
  const day = birthdayMatch ? Number(birthdayMatch[3]) : 0
  // Render based on Harsh's local calendar day. Serverless hosts commonly run UTC,
  // which otherwise makes this flag switch several hours away from India's midnight.
  const indiaDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const today = Object.fromEntries(indiaDate.map(({ type, value }) => [type, value]))
  const birthdayToday = Boolean(
    birthYear >= 1900 && birthYear <= Number(today.year) &&
    month >= 1 && month <= 12 && day >= 1 && day <= 31 &&
    new Date(Date.UTC(birthYear, month - 1, day)).getUTCMonth() === month - 1 &&
    new Date(Date.UTC(birthYear, month - 1, day)).getUTCDate() === day &&
    Number(today.month) === month && Number(today.day) === day,
  )
  return {
    profile: { ...publicProfile, birthdayToday },
    skills,
    experience,
    projects,
    achievements,
    anime,
    novels,
    notes: notes.filter((note) => note.category !== 'changelog'),
  }
}

export async function recordAnalyticsEvent(
  type: 'view' | 'resume' | 'novel' | 'project' | 'project_detail' | 'contact',
  id?: string,
  source: 'search' | 'referral' | 'direct' = 'direct',
): Promise<AnalyticsData> {
  // Initialize legacy installations before applying atomic increments. Concurrent
  // requests must not overwrite each other's counters.
  await readThrough('analytics')
  const db = await getMongoDb()
  const now = new Date()
  const day = now.toISOString().slice(0, 10)
  const increments: Record<string, number> = {}
  if (type === 'view') {
    increments['value.pageViews'] = 1
    increments[`value.dailyViews.${day}`] = 1
    increments[`value.viewSources.${source}`] = 1
  }
  if (type === 'resume') increments['value.resumeDownloads'] = 1
  if ((type === 'novel' || type === 'project') && id && /^[a-zA-Z0-9_-]{1,120}$/.test(id)) {
    increments[`value.${type === 'novel' ? 'novelReads' : 'projectClicks'}.${id}`] = 1
  }
  if (type === 'project_detail') increments['value.projectDetailViews'] = 1
  if (type === 'contact') increments['value.contactSubmissions'] = 1
  await db.collection<StateDocument>(STATE_COLLECTION).updateOne(
    { _id: 'analytics' },
    { ...(Object.keys(increments).length ? { $inc: increments } : {}), $set: { 'value.updatedAt': now.toISOString(), updatedAt: now.toISOString() } },
  )
  return readThrough('analytics')
}
