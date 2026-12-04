import crypto from 'crypto'
import { AnimeChapter, AnimeData, AnimeItem } from '@/types/content'

export function normalizeAnimePayload(value: unknown): AnimeData {
  const anime = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const source = Array.isArray(anime.watchedAnime)
    ? anime.watchedAnime
    : Array.isArray(anime.watchingNow)
      ? anime.watchingNow
      : []

  const watchedAnime: AnimeItem[] = source
    .map((item: unknown): AnimeItem | null => {
      const entry = (typeof item === 'string' ? { title: item } : item || {}) as Record<
        string,
        unknown
      >
      const title = String(entry.title || '').trim()
      if (!title) return null
      return {
        id: (entry.id as string) || crypto.randomUUID(),
        title,
        jpTitle: String(entry.jpTitle || '').trim(),
        status: String(entry.status || 'Completed').trim(),
        year: String(entry.year || '').trim(),
        rating: entry.rating === undefined || entry.rating === '' ? '' : String(entry.rating),
        genre: Array.isArray(entry.genre)
          ? entry.genre.map((g) => String(g))
          : typeof entry.genre === 'string' && entry.genre.trim()
            ? entry.genre
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
        note: String(entry.note || entry.review || '').trim(),
        poster: String(entry.poster || '').trim(),
        episodes: String(entry.episodes || '').trim(),
        favorite: Boolean(entry.favorite),
      }
    })
    .filter((item): item is AnimeItem => item !== null)

  const chapters: AnimeChapter[] = Array.isArray(anime.chapters)
    ? anime.chapters.map((ch: Record<string, unknown>): AnimeChapter => ({
        id: (ch.id as string) || crypto.randomUUID(),
        title: String(ch.title || '').trim(),
        icon: String(ch.icon || 'sparkles').trim(),
        note: String(ch.note || '').trim(),
        shows: Array.isArray(ch.shows) ? ch.shows.map((s) => String(s)) : [],
      }))
    : []

  return {
    kicker: String(anime.kicker || '').trim(),
    watchedAnime,
    chapters,
  }
}
