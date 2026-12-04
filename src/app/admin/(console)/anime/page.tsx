'use client'

import { useEffect, useState, ReactElement } from 'react'
import {
  Button,
  Card,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  Tabs,
  Upload,
  App,
} from 'antd'
import type { UploadProps } from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SaveOutlined,
  VideoCameraOutlined,
  FolderOpenOutlined,
  SearchOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import { adminClient } from '@/lib/adminClient'
import { useAppSelector } from '@/store/hooks'
import ReorderButtons from '@/components/admin/ReorderButtons'
import type { AnimeItem, AnimeChapter, AnimeData } from '@/types/content'

type CustomRequestOption = Parameters<NonNullable<UploadProps['customRequest']>>[0]

const ICONS = [
  { value: 'compass', label: '🧭 Compass (Adventure)' },
  { value: 'crosshair', label: '🎯 Crosshair (Strategy)' },
  { value: 'cpu', label: '⚡ CPU (Mind & Cyber)' },
  { value: 'flame', label: '🔥 Flame (Power & Shonen)' },
  { value: 'sword', label: '⚔️ Sword (Steel & Seinen)' },
  { value: 'sparkles', label: '✨ Sparkles (Slice of Life)' },
]

const STATUS_OPTIONS = [
  { value: 'Completed', label: 'Completed' },
  { value: 'Watching', label: 'Watching' },
  { value: 'Plan to Watch', label: 'Plan to Watch' },
]

const GENRE_SUGGESTIONS = [
  'Action',
  'Adventure',
  'Sci-Fi',
  'Psychological',
  'Cyberpunk',
  'Fantasy',
  'Mystery',
  'Historical',
  'Drama',
  'Supernatural',
  'Seinen',
  'Shonen',
  'Sports',
  'Slice of Life',
  'Philosophy',
  'Mecha',
  'Dark Fantasy',
  'Military',
  'Thriller',
  'AI Ethics',
]

function parseGenre(genre: unknown): string[] {
  if (Array.isArray(genre)) return genre.filter(Boolean).map(String)
  if (typeof genre === 'string' && genre.trim()) {
    return genre
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

interface AnimeFormValues {
  id?: string
  title: string
  jpTitle?: string
  status?: string
  year?: string
  rating?: string
  episodes?: string
  poster?: string
  genre?: string[]
  note?: string
  favorite?: boolean
}

interface ChapterFormValues {
  id?: string
  title: string
  icon?: string
  note?: string
  shows?: string[]
}

interface KickerFormValues {
  kicker: string
}

export default function AdminAnimePage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const { message } = App.useApp()
  const [animeData, setAnimeData] = useState<{
    kicker: string
    watchedAnime: AnimeItem[]
    chapters: AnimeChapter[]
  }>({
    kicker: '',
    watchedAnime: [],
    chapters: [],
  })
  const [loading, setLoading] = useState<boolean>(false)
  const [savingKicker, setSavingKicker] = useState<boolean>(false)
  const [uploadingPoster, setUploadingPoster] = useState<boolean>(false)
  const [search, setSearch] = useState<string>('')

  const [animeModalOpen, setAnimeModalOpen] = useState<boolean>(false)
  const [editingAnime, setEditingAnime] = useState<AnimeItem | null>(null)
  const [animeForm] = Form.useForm<AnimeFormValues>()

  const [chapterModalOpen, setChapterModalOpen] = useState<boolean>(false)
  const [editingChapter, setEditingChapter] = useState<AnimeChapter | null>(null)
  const [chapterForm] = Form.useForm<ChapterFormValues>()

  const [kickerForm] = Form.useForm<KickerFormValues>()

  async function loadData() {
    setLoading(true)
    try {
      const { data } = await adminClient(token).get<{ anime?: AnimeData }>('/api/admin/content')
      const rawAnime: AnimeData = data.anime || { kicker: '', chapters: [] }
      const watched = rawAnime.watchedAnime || rawAnime.watchingNow || []

      const normalizedWatched: AnimeItem[] = watched.map((item: AnimeItem | string) => {
        if (typeof item === 'string') {
          return {
            id: crypto.randomUUID(),
            title: item,
            jpTitle: '',
            status: 'Completed',
            year: '2024',
            rating: '9.0',
            genre: ['Adventure'],
            note: '',
            favorite: false,
          }
        }
        return {
          ...item,
          id: item.id || crypto.randomUUID(),
          genre: parseGenre(item.genre),
          favorite: Boolean(item.favorite),
        }
      })

      const normalizedChapters: AnimeChapter[] = (rawAnime.chapters || []).map(
        (ch: AnimeChapter) => ({
          ...ch,
          id: ch.id || crypto.randomUUID(),
          shows: Array.isArray(ch.shows) ? ch.shows : [],
        }),
      )

      const stateData = {
        kicker: rawAnime.kicker || '',
        watchedAnime: normalizedWatched,
        chapters: normalizedChapters,
      }

      setAnimeData(stateData)
      kickerForm.setFieldsValue({ kicker: stateData.kicker })
    } catch {
      message.error('Failed to load anime data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [token])

  async function persistData(updatedData: {
    kicker: string
    watchedAnime: AnimeItem[]
    chapters: AnimeChapter[]
  }) {
    try {
      const payload = {
        ...updatedData,
        watchedAnime: (updatedData.watchedAnime || []).filter((item) => item && item.title?.trim()),
        chapters: updatedData.chapters || [],
      }
      const { data } = await adminClient(token).put<{
        data?: { kicker: string; watchedAnime: AnimeItem[]; chapters: AnimeChapter[] }
      }>('/api/admin/anime', payload)
      setAnimeData(data.data || payload)
      message.success('Anime database updated successfully')
      return true
    } catch {
      message.error('Failed to save data to server')
      return false
    }
  }

  async function saveKicker() {
    setSavingKicker(true)
    try {
      const values = await kickerForm.validateFields()
      await persistData({ ...animeData, kicker: values.kicker })
    } finally {
      setSavingKicker(false)
    }
  }

  function openNewAnime() {
    setEditingAnime(null)
    animeForm.resetFields()
    animeForm.setFieldsValue({
      id: crypto.randomUUID(),
      title: '',
      jpTitle: '',
      status: 'Completed',
      year: String(new Date().getFullYear()),
      rating: '9.5',
      episodes: '',
      poster: '',
      genre: ['Action', 'Adventure'],
      note: '',
      favorite: false,
    })
    setAnimeModalOpen(true)
  }

  function openEditAnime(record: AnimeItem) {
    setEditingAnime(record)
    animeForm.setFieldsValue({
      ...record,
      genre: parseGenre(record.genre),
      favorite: Boolean(record.favorite),
    })
    setAnimeModalOpen(true)
  }

  async function handleSaveAnime() {
    try {
      const values = await animeForm.validateFields()
      const currentList = [...animeData.watchedAnime]

      const itemPayload: AnimeItem = {
        ...values,
        id: editingAnime ? editingAnime.id : values.id || crypto.randomUUID(),
        genre: parseGenre(values.genre),
        favorite: Boolean(values.favorite),
      }

      const updatedList = editingAnime
        ? currentList.map((item) => (item.id === editingAnime.id ? itemPayload : item))
        : [itemPayload, ...currentList]

      const ok = await persistData({ ...animeData, watchedAnime: updatedList })
      if (ok) setAnimeModalOpen(false)
    } catch {
      message.error('Please check all required fields')
    }
  }

  async function handleDeleteAnime(id: string) {
    const updatedList = animeData.watchedAnime.filter((item) => item.id !== id)
    await persistData({ ...animeData, watchedAnime: updatedList })
  }

  async function moveAnime(id: string, delta: number) {
    const idx = animeData.watchedAnime.findIndex((a) => a.id === id)
    const to = idx + delta
    if (idx === -1 || to < 0 || to >= animeData.watchedAnime.length) return
    const next = [...animeData.watchedAnime]
    const [moved] = next.splice(idx, 1)
    next.splice(to, 0, moved)
    await persistData({ ...animeData, watchedAnime: next })
  }

  function openNewChapter() {
    setEditingChapter(null)
    chapterForm.resetFields()
    chapterForm.setFieldsValue({
      id: crypto.randomUUID(),
      title: '',
      icon: 'compass',
      note: '',
      shows: [],
    })
    setChapterModalOpen(true)
  }

  function openEditChapter(record: AnimeChapter) {
    setEditingChapter(record)
    chapterForm.setFieldsValue({
      ...record,
      shows: Array.isArray(record.shows) ? record.shows : [],
    })
    setChapterModalOpen(true)
  }

  async function handleSaveChapter() {
    try {
      const values = await chapterForm.validateFields()
      const currentChapters = [...animeData.chapters]

      const chapterPayload: AnimeChapter = {
        ...values,
        id: editingChapter ? editingChapter.id : values.id || crypto.randomUUID(),
        shows: Array.isArray(values.shows) ? values.shows : [],
      }

      const updatedChapters = editingChapter
        ? currentChapters.map((ch) => (ch.id === editingChapter.id ? chapterPayload : ch))
        : [...currentChapters, chapterPayload]

      const ok = await persistData({ ...animeData, chapters: updatedChapters })
      if (ok) setChapterModalOpen(false)
    } catch {
      message.error('Please check chapter fields')
    }
  }

  async function handleDeleteChapter(id: string) {
    const updatedChapters = animeData.chapters.filter((ch) => ch.id !== id)
    await persistData({ ...animeData, chapters: updatedChapters })
  }

  const filteredAnime = (animeData.watchedAnime || []).filter((item) => {
    const q = search.toLowerCase().trim()
    if (!q) return true
    const t = String(item.title || '').toLowerCase()
    const jp = String(item.jpTitle || '').toLowerCase()
    const n = String(item.note || '').toLowerCase()
    const g = (item.genre || []).join(' ').toLowerCase()
    return t.includes(q) || jp.includes(q) || n.includes(q) || g.includes(q)
  })

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            Anime Vault &amp; Canon Manager
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            Manage public anime watchlist, Japanese titles, genres, ratings, posters, and canon arcs.
          </Typography.Paragraph>
        </div>
      </div>

      <Tabs
        defaultActiveKey="series"
        items={[
          {
            key: 'series',
            label: (
              <span className="flex items-center gap-2">
                <VideoCameraOutlined />
                <span>Anime Watchlist ({animeData.watchedAnime?.length || 0})</span>
              </span>
            ),
            children: (
              <Card className="shadow-sm mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                  <Input
                    prefix={<SearchOutlined />}
                    placeholder="Search anime by title, Japanese name, genre, or review..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full sm:max-w-sm"
                    allowClear
                  />
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openNewAnime}
                    style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
                  >
                    Add New Anime
                  </Button>
                </div>

                <Table<AnimeItem>
                  rowKey="id"
                  dataSource={filteredAnime}
                  loading={loading}
                  pagination={{ pageSize: 8, showSizeChanger: true }}
                  scroll={{ x: 'max-content' }}
                  columns={[
                    {
                      title: 'Anime Title',
                      dataIndex: 'title',
                      render: (title: string, row: AnimeItem) => (
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-[var(--text)]">{title}</span>
                            {row.favorite && <Tag color="gold">★ Masterpiece</Tag>}
                          </div>
                          {row.jpTitle && (
                            <span className="text-xs text-[var(--muted)] font-mono">
                              {row.jpTitle}
                            </span>
                          )}
                        </div>
                      ),
                    },
                    {
                      title: 'Genres',
                      dataIndex: 'genre',
                      render: (genres?: string[]) => {
                        const list = Array.isArray(genres) ? genres : []
                        return (
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {list.length > 0 ? (
                              list.map((g) => (
                                <Tag key={g} color="geekblue">
                                  {g}
                                </Tag>
                              ))
                            ) : (
                              <span className="text-xs text-[var(--muted)] font-mono">No tags</span>
                            )}
                          </div>
                        )
                      },
                    },
                    {
                      title: 'Status',
                      dataIndex: 'status',
                      width: 120,
                      render: (status?: string) => {
                        const isWatching = String(status).toLowerCase() === 'watching'
                        return <Tag color={isWatching ? 'cyan' : 'green'}>{status || 'Completed'}</Tag>
                      },
                    },
                    {
                      title: 'Rating',
                      dataIndex: 'rating',
                      width: 90,
                      render: (rating?: string) => (
                        <span className="font-mono font-bold text-[var(--accent)]">
                          ★ {rating || '—'}
                        </span>
                      ),
                    },
                    {
                      title: 'Year',
                      dataIndex: 'year',
                      width: 80,
                      render: (year?: string) => (
                        <span className="font-mono text-xs text-[var(--muted)]">{year || '—'}</span>
                      ),
                    },
                    {
                      title: 'Actions',
                      align: 'right',
                      width: 210,
                      render: (_, row: AnimeItem) => {
                        const globalIdx = animeData.watchedAnime.findIndex((a) => a.id === row.id)
                        return (
                          <Space>
                            {!search.trim() && (
                              <ReorderButtons
                                index={globalIdx}
                                total={animeData.watchedAnime.length}
                                onMoveUp={() => moveAnime(row.id, -1)}
                                onMoveDown={() => moveAnime(row.id, 1)}
                              />
                            )}
                            <Button
                              size="small"
                              icon={<EditOutlined />}
                              onClick={() => openEditAnime(row)}
                            >
                              Edit
                            </Button>
                          <Popconfirm
                            title="Delete anime?"
                            description={`Remove ${row.title}?`}
                            onConfirm={() => handleDeleteAnime(row.id)}
                            okText="Yes"
                            cancelText="No"
                          >
                            <Button size="small" danger icon={<DeleteOutlined />}>
                              Delete
                            </Button>
                          </Popconfirm>
                        </Space>
                        )
                      },
                    },
                  ]}
                />
              </Card>
            ),
          },
          {
            key: 'chapters',
            label: (
              <span className="flex items-center gap-2">
                <FolderOpenOutlined />
                <span>Thematic Chapters ({animeData.chapters?.length || 0})</span>
              </span>
            ),
            children: (
              <Card className="shadow-sm mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
                    Curate thematic world arcs and associate canon series with each chapter.
                  </Typography.Paragraph>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openNewChapter}
                    style={{ background: 'var(--secondary)', borderColor: 'var(--secondary)' }}
                  >
                    Add New Chapter
                  </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {animeData.chapters?.map((ch) => (
                    <Card
                      key={ch.id}
                      size="small"
                      title={
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{ch.title}</span>
                          <Tag color="purple">{ch.shows?.length || 0} Shows</Tag>
                        </div>
                      }
                      extra={
                        <Space>
                          <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => openEditChapter(ch)}
                          >
                            Edit
                          </Button>
                          <Popconfirm
                            title="Delete chapter?"
                            onConfirm={() => handleDeleteChapter(ch.id)}
                            okText="Yes"
                            cancelText="No"
                          >
                            <Button size="small" danger icon={<DeleteOutlined />} />
                          </Popconfirm>
                        </Space>
                      }
                    >
                      <p className="text-xs text-[var(--text-secondary)] mb-3">{ch.note}</p>
                      <div className="flex flex-wrap gap-1">
                        {ch.shows?.map((show) => (
                          <Tag key={show} color="blue">
                            {show}
                          </Tag>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              </Card>
            ),
          },
          {
            key: 'headline',
            label: 'Section Headline & Intro',
            children: (
              <Card className="shadow-sm max-w-2xl">
                <Form form={kickerForm} layout="vertical" onFinish={saveKicker}>
                  <Form.Item
                    name="kicker"
                    label="Section Intro / Philosophy Statement"
                    rules={[{ required: true, message: 'Statement required' }]}
                    extra="Displayed at the top of the Anime Vault section."
                  >
                    <Input.TextArea rows={3} />
                  </Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<SaveOutlined />}
                    loading={savingKicker}
                    style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
                  >
                    Save Intro Statement
                  </Button>
                </Form>
              </Card>
            ),
          },
        ]}
      />

      <Modal
        title={editingAnime ? `Edit Anime: ${editingAnime.title}` : 'Add New Anime to Vault'}
        open={animeModalOpen}
        onOk={handleSaveAnime}
        onCancel={() => setAnimeModalOpen(false)}
        width={680}
        okText="Save Anime"
        destroyOnHidden
      >
        <Form form={animeForm} layout="vertical" className="pt-2">
          <Form.Item name="id" hidden>
            <Input />
          </Form.Item>

          <div className="grid gap-3 sm:grid-cols-2">
            <Form.Item
              name="title"
              label="Anime Title (English / Romaji)"
              rules={[{ required: true, message: 'Anime title is required' }]}
            >
              <Input placeholder="e.g. Frieren: Beyond Journey’s End" />
            </Form.Item>

            <Form.Item name="jpTitle" label="Japanese Title (Optional)">
              <Input placeholder="e.g. 葬送のフリーレン" />
            </Form.Item>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <Form.Item name="status" label="Watch Status" initialValue="Completed">
              <Select options={STATUS_OPTIONS} />
            </Form.Item>

            <Form.Item name="rating" label="Rating (e.g. 9.8)">
              <Input placeholder="9.8" />
            </Form.Item>

            <Form.Item name="year" label="Year">
              <Input placeholder="2024" />
            </Form.Item>

            <Form.Item name="episodes" label="Episodes">
              <Input placeholder="28" />
            </Form.Item>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto] items-end">
            <Form.Item name="poster" label="Poster Image URL (Optional)">
              <Input placeholder="https://... or /api/uploads/..." />
            </Form.Item>
            <Form.Item label=" ">
              <Upload
                accept="image/*"
                showUploadList={false}
                customRequest={async (options: CustomRequestOption) => {
                  const { file, onSuccess, onError } = options
                  setUploadingPoster(true)
                  const body = new FormData()
                  body.append('file', file as Blob)
                  try {
                    const { data } = await adminClient(token).post<{ url: string }>(
                      '/api/admin/upload',
                      body,
                      { headers: { 'Content-Type': 'multipart/form-data' } },
                    )
                    animeForm.setFieldValue('poster', data.url)
                    message.success('Poster uploaded')
                    onSuccess?.('ok')
                  } catch (err) {
                    message.error('Poster upload failed')
                    onError?.(err as Error)
                  } finally {
                    setUploadingPoster(false)
                  }
                }}
              >
                <Button icon={<UploadOutlined />} loading={uploadingPoster}>
                  Upload Poster
                </Button>
              </Upload>
            </Form.Item>
          </div>

          <div className="flex items-center gap-3 mb-4 p-3 rounded-lg border border-[var(--line)] bg-[var(--surface)]">
            <Form.Item name="favorite" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Switch checkedChildren="★ Masterpiece" unCheckedChildren="Standard" />
            </Form.Item>
            <span className="text-xs text-[var(--muted)]">
              Mark this anime as a top-tier masterpiece recommendation
            </span>
          </div>

          <Form.Item name="genre" label="Genre Tags">
            <Select
              mode="tags"
              placeholder="Select or type genres"
              options={GENRE_SUGGESTIONS.map((g) => ({ value: g, label: g }))}
            />
          </Form.Item>

          <Form.Item name="note" label="Commentary / Thoughtful Review">
            <Input.TextArea rows={3} placeholder="What made this anime unforgettable..." />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={editingChapter ? `Edit Chapter: ${editingChapter.title}` : 'Add New Thematic Chapter'}
        open={chapterModalOpen}
        onOk={handleSaveChapter}
        onCancel={() => setChapterModalOpen(false)}
        width={680}
        okText="Save Chapter"
        destroyOnHidden
      >
        <Form form={chapterForm} layout="vertical" className="pt-2">
          <Form.Item name="id" hidden>
            <Input />
          </Form.Item>

          <div className="grid gap-3 sm:grid-cols-2">
            <Form.Item
              name="title"
              label="Chapter Title"
              rules={[{ required: true, message: 'Chapter title is required' }]}
            >
              <Input placeholder="e.g. Adventure & Conviction" />
            </Form.Item>

            <Form.Item name="icon" label="Chapter Icon">
              <Select options={ICONS} />
            </Form.Item>
          </div>

          <Form.Item name="note" label="Chapter Description">
            <Input.TextArea rows={2} placeholder="Brief theme description..." />
          </Form.Item>

          <Form.Item name="shows" label="Associated Anime Titles">
            <Select
              mode="tags"
              tokenSeparators={[',']}
              placeholder="Type anime title and press Enter"
              options={(animeData.watchedAnime || []).map((a) => ({
                value: a.title,
                label: a.title,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
