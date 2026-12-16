'use client'

import { useEffect, useState, ReactElement } from 'react'
import {
  Badge,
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
  App,
} from 'antd'
import {
  BookOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  FileTextOutlined,
  PlusOutlined,
  SaveOutlined,
} from '@ant-design/icons'
import { adminClient } from '@/lib/adminClient'
import { useAppSelector } from '@/store/hooks'
import type { NovelItem, NovelPage } from '@/types/content'

const STATUS_OPTIONS = [
  { value: 'Ongoing', label: 'Ongoing' },
  { value: 'Draft', label: 'Draft' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Concept', label: 'Concept' },
]

const GENRE_SUGGESTIONS = [
  'Sci-Fi',
  'Fantasy',
  'Cyberpunk',
  'Thriller',
  'Mystery',
  'Drama',
  'Isekai',
  'Philosophical',
  'Romance',
  'Horror',
  'Historical',
  'Satire',
  'AI',
  'Dystopia',
  'Action',
  'Emotional',
]

interface NovelFormValues {
  title: string
  jpTitle?: string
  author: string
  tagline?: string
  synopsis: string
  genre: string[]
  status: string
  coverColor?: string
  visible?: boolean
}

interface PageFormValues {
  chapter: string
  chapterTitle?: string
  pageNumber: number
  content: string
}

export default function AdminNovelsPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const { message } = App.useApp()
  const [novels, setNovels] = useState<NovelItem[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [selectedNovel, setSelectedNovel] = useState<NovelItem | null>(null)
  const [activeTab, setActiveTab] = useState<string>('library')

  const [novelModalOpen, setNovelModalOpen] = useState<boolean>(false)
  const [editingNovel, setEditingNovel] = useState<NovelItem | null>(null)
  const [novelForm] = Form.useForm<NovelFormValues>()

  const [pageModalOpen, setPageModalOpen] = useState<boolean>(false)
  const [editingPage, setEditingPage] = useState<NovelPage | null>(null)
  const [pageForm] = Form.useForm<PageFormValues>()

  async function loadNovels() {
    setLoading(true)
    try {
      const { data } = await adminClient(token).get<{ novels?: NovelItem[] }>('/api/admin/content')
      const list = Array.isArray(data.novels) ? data.novels : []
      setNovels(list)
      if (selectedNovel) {
        const refreshed = list.find((n) => n.id === selectedNovel.id)
        setSelectedNovel(refreshed || null)
      }
    } catch {
      message.error('Failed to load novels')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNovels()
  }, [token])

  function openNewNovel() {
    setEditingNovel(null)
    novelForm.resetFields()
    novelForm.setFieldsValue({
      title: '',
      jpTitle: '',
      author: 'Harsh Mani Singh',
      synopsis: '',
      tagline: '',
      genre: ['Sci-Fi'],
      status: 'Ongoing',
      coverColor: '#e11d48',
      visible: true,
    })
    setNovelModalOpen(true)
  }

  function openEditNovel(record: NovelItem) {
    setEditingNovel(record)
    novelForm.setFieldsValue({
      ...record,
      genre: Array.isArray(record.genre) ? record.genre : [],
      visible: record.visible !== false,
    })
    setNovelModalOpen(true)
  }

  async function saveNovel() {
    try {
      const values = await novelForm.validateFields()
      const payload = {
        ...values,
        genre: Array.isArray(values.genre) ? values.genre : [],
        visible: values.visible !== false,
      }
      if (editingNovel) {
        await adminClient(token).put(`/api/admin/novels/${editingNovel.id}`, payload)
        message.success('Novel updated')
      } else {
        await adminClient(token).post('/api/admin/novels', payload)
        message.success('Novel created successfully')
      }
      setNovelModalOpen(false)
      await loadNovels()
    } catch {
      message.error('Save failed — check required fields')
    }
  }

  async function deleteNovel(id: string) {
    try {
      await adminClient(token).delete(`/api/admin/novels/${id}`)
      if (selectedNovel?.id === id) setSelectedNovel(null)
      message.success('Novel deleted')
      await loadNovels()
    } catch {
      message.error('Delete failed')
    }
  }

  function openNewPage() {
    if (!selectedNovel) return
    setEditingPage(null)
    pageForm.resetFields()
    const nextNum = (selectedNovel.pages || []).length + 1
    pageForm.setFieldsValue({
      chapter: 'Chapter I',
      chapterTitle: '',
      pageNumber: nextNum,
      content: '',
    })
    setPageModalOpen(true)
  }

  function openEditPage(page: NovelPage) {
    setEditingPage(page)
    pageForm.setFieldsValue({ ...page })
    setPageModalOpen(true)
  }

  async function savePage() {
    if (!selectedNovel) return
    try {
      const values = await pageForm.validateFields()
      if (editingPage) {
        await adminClient(token).put(
          `/api/admin/novels/${selectedNovel.id}/pages/${editingPage.id}`,
          values,
        )
        message.success('Page updated')
      } else {
        await adminClient(token).post(`/api/admin/novels/${selectedNovel.id}/pages`, {
          ...values,
          id: crypto.randomUUID(),
        })
        message.success('Page added')
      }
      setPageModalOpen(false)
      await loadNovels()
    } catch {
      message.error('Save failed')
    }
  }

  async function deletePage(pageId: string) {
    if (!selectedNovel) return
    try {
      await adminClient(token).delete(`/api/admin/novels/${selectedNovel.id}/pages/${pageId}`)
      message.success('Page deleted')
      await loadNovels()
    } catch {
      message.error('Delete failed')
    }
  }

  const currentPages = selectedNovel
    ? novels.find((n) => n.id === selectedNovel.id)?.pages || []
    : []

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            Novel Codex Manager
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            Write, organize, and publish your original novels — page by page, encrypted at rest.
          </Typography.Paragraph>
        </div>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'library',
            label: (
              <span className="flex items-center gap-2">
                <BookOutlined />
                <span>Novel Library ({novels.length})</span>
              </span>
            ),
            children: (
              <Card className="shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                    Click a novel row to open its Page Editor.
                  </Typography.Text>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openNewNovel}
                    style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
                  >
                    Add New Novel
                  </Button>
                </div>

                <Table<NovelItem>
                  rowKey="id"
                  dataSource={novels}
                  loading={loading}
                  pagination={false}
                  scroll={{ x: 'max-content' }}
                  onRow={(record) => ({
                    onClick: () => {
                      setSelectedNovel(record)
                      setActiveTab('pages')
                    },
                    style: { cursor: 'pointer' },
                  })}
                  rowClassName={(r) => (r.id === selectedNovel?.id ? 'bg-[var(--accent-soft)]' : '')}
                  columns={[
                    {
                      title: 'Title',
                      dataIndex: 'title',
                      render: (title: string, row: NovelItem) => (
                        <div>
                          <div className="flex items-center gap-2">
                            <div
                              className="h-3 w-3 rounded-full shrink-0"
                              style={{ background: row.coverColor || '#e11d48' }}
                            />
                            <span className="font-bold text-[var(--text)]">{title}</span>
                          </div>
                          {row.jpTitle && (
                            <span className="text-xs text-[var(--muted)] font-mono pl-5">
                              {row.jpTitle}
                            </span>
                          )}
                        </div>
                      ),
                    },
                    {
                      title: 'Status',
                      dataIndex: 'status',
                      width: 110,
                      render: (s?: string) => {
                        const color =
                          s === 'Ongoing'
                            ? 'cyan'
                            : s === 'Completed'
                              ? 'green'
                              : s === 'Draft'
                                ? 'orange'
                                : 'purple'
                        return <Tag color={color}>{s || 'Ongoing'}</Tag>
                      },
                    },
                    {
                      title: 'Genre',
                      dataIndex: 'genre',
                      render: (g?: string[]) => (
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {(Array.isArray(g) ? g : []).map((genre) => (
                            <Tag key={genre}>{genre}</Tag>
                          ))}
                        </div>
                      ),
                    },
                    {
                      title: 'Pages',
                      dataIndex: 'pages',
                      width: 80,
                      render: (p?: NovelPage[]) => (
                        <Badge
                          count={(p || []).length}
                          showZero
                          color="var(--accent)"
                          style={{ color: 'var(--on-accent)' }}
                        />
                      ),
                    },
                    {
                      title: 'Published',
                      dataIndex: 'visible',
                      width: 110,
                      render: (v?: boolean) =>
                        v !== false ? (
                          <Tag color="success" icon={<EyeOutlined />}>
                            Published
                          </Tag>
                        ) : (
                          <Tag color="default" icon={<EyeInvisibleOutlined />}>
                            Hidden
                          </Tag>
                        ),
                    },
                    {
                      title: 'Actions',
                      align: 'right',
                      width: 160,
                      render: (_, row: NovelItem) => (
                        <Space onClick={(e) => e.stopPropagation()}>
                          <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => openEditNovel(row)}
                          >
                            Edit
                          </Button>
                          <Popconfirm
                            title="Delete this novel and all its pages?"
                            onConfirm={() => deleteNovel(row.id)}
                            okText="Yes"
                            cancelText="No"
                          >
                            <Button size="small" danger icon={<DeleteOutlined />}>
                              Delete
                            </Button>
                          </Popconfirm>
                        </Space>
                      ),
                    },
                  ]}
                />
              </Card>
            ),
          },
          {
            key: 'pages',
            label: (
              <span className="flex items-center gap-2">
                <FileTextOutlined />
                <span>
                  {selectedNovel ? `Pages: ${selectedNovel.title} (${currentPages.length})` : 'Page Editor'}
                </span>
              </span>
            ),
            children: selectedNovel ? (
              <Card className="shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <Typography.Text strong style={{ fontSize: 15 }}>
                      {selectedNovel.title}
                    </Typography.Text>
                    {selectedNovel.jpTitle && (
                      <Typography.Text
                        type="secondary"
                        style={{ fontSize: 12, display: 'block', fontFamily: 'monospace' }}
                      >
                        {selectedNovel.jpTitle}
                      </Typography.Text>
                    )}
                  </div>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openNewPage}
                    style={{ background: 'var(--secondary)', borderColor: 'var(--secondary)' }}
                  >
                    Write New Page
                  </Button>
                </div>

                <Table<NovelPage>
                  rowKey="id"
                  dataSource={currentPages}
                  loading={loading}
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 'max-content' }}
                  columns={[
                    {
                      title: 'Page #',
                      dataIndex: 'pageNumber',
                      width: 80,
                      render: (n: number) => (
                        <span className="font-mono font-bold text-[var(--accent)]">P{n}</span>
                      ),
                    },
                    {
                      title: 'Chapter',
                      dataIndex: 'chapter',
                      width: 120,
                      render: (c?: string) => <Tag color="geekblue">{c || '—'}</Tag>,
                    },
                    {
                      title: 'Chapter Title',
                      dataIndex: 'chapterTitle',
                      render: (t?: string) => (
                        <span className="font-semibold text-[var(--text)]">{t || '—'}</span>
                      ),
                    },
                    {
                      title: 'Content Preview',
                      dataIndex: 'content',
                      render: (c?: string) => (
                        <span className="text-xs text-[var(--text-secondary)] font-mono">
                          {String(c || '').slice(0, 80)}
                          {String(c || '').length > 80 ? '...' : ''}
                        </span>
                      ),
                    },
                    {
                      title: 'Actions',
                      align: 'right',
                      width: 160,
                      render: (_, row: NovelPage) => (
                        <Space>
                          <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => openEditPage(row)}
                          >
                            Edit
                          </Button>
                          <Popconfirm
                            title="Delete this page?"
                            onConfirm={() => deletePage(row.id)}
                            okText="Yes"
                            cancelText="No"
                          >
                            <Button size="small" danger icon={<DeleteOutlined />}>
                              Delete
                            </Button>
                          </Popconfirm>
                        </Space>
                      ),
                    },
                  ]}
                />
              </Card>
            ) : (
              <Card className="shadow-sm">
                <div className="text-center py-16">
                  <BookOutlined style={{ fontSize: 40, color: 'var(--muted)', opacity: 0.4 }} />
                  <p className="mt-4 text-sm font-semibold text-[var(--text)]">No novel selected</p>
                  <p className="text-xs text-[var(--muted)] mt-1">
                    Click any novel in the Library tab to edit its pages here.
                  </p>
                  <Button className="mt-4" onClick={() => setActiveTab('library')}>
                    Go to Library
                  </Button>
                </div>
              </Card>
            ),
          },
        ]}
      />

      <Modal
        title={editingNovel ? `Edit Novel: ${editingNovel.title}` : 'Create New Novel'}
        open={novelModalOpen}
        onOk={saveNovel}
        onCancel={() => setNovelModalOpen(false)}
        width={660}
        okText="Save Novel"
        destroyOnHidden
      >
        <Form form={novelForm} layout="vertical" className="pt-2">
          <div className="grid gap-3 sm:grid-cols-2">
            <Form.Item
              name="title"
              label="Novel Title"
              rules={[{ required: true, message: 'Title required' }]}
            >
              <Input placeholder="e.g. Architect of Silence" />
            </Form.Item>
            <Form.Item name="jpTitle" label="Japanese Title (Optional)">
              <Input placeholder="e.g. 沈黙の建築家" />
            </Form.Item>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Form.Item name="author" label="Author Name">
              <Input placeholder="Harsh Mani Singh" />
            </Form.Item>
            <Form.Item name="tagline" label="Tagline / Hook Sentence">
              <Input placeholder="e.g. Some code should never be written." />
            </Form.Item>
          </div>

          <Form.Item
            name="synopsis"
            label="Synopsis / Back Cover Description"
            rules={[{ required: true, message: 'Synopsis required' }]}
          >
            <Input.TextArea rows={3} placeholder="Brief synopsis of the novel..." />
          </Form.Item>

          <Form.Item name="genre" label="Genre Tags">
            <Select
              mode="tags"
              placeholder="Select or type genres"
              options={GENRE_SUGGESTIONS.map((g) => ({ value: g, label: g }))}
            />
          </Form.Item>

          <div className="grid gap-3 sm:grid-cols-3">
            <Form.Item name="status" label="Writing Status">
              <Select options={STATUS_OPTIONS} />
            </Form.Item>
            <Form.Item name="coverColor" label="Cover Accent Color">
              <Input type="color" style={{ height: 32, padding: 2, width: '100%' }} />
            </Form.Item>
            <div className="flex items-center sm:pt-6">
              <Form.Item
                name="visible"
                label="Publish on Site"
                valuePropName="checked"
                style={{ marginBottom: 0 }}
              >
                <Switch />
              </Form.Item>
            </div>
          </div>
        </Form>
      </Modal>

      <Modal
        title={
          editingPage
            ? `Edit Page ${editingPage.pageNumber} — ${selectedNovel?.title}`
            : `Write New Page — ${selectedNovel?.title}`
        }
        open={pageModalOpen}
        onOk={savePage}
        onCancel={() => setPageModalOpen(false)}
        width={820}
        okText={
          <span>
            <SaveOutlined className="mr-1" />
            Save Page
          </span>
        }
        destroyOnHidden
      >
        <Form form={pageForm} layout="vertical" className="pt-2">
          <div className="grid gap-3 sm:grid-cols-3">
            <Form.Item
              name="chapter"
              label="Chapter Label"
              rules={[{ required: true, message: 'Chapter required' }]}
            >
              <Input placeholder="e.g. Chapter I" />
            </Form.Item>
            <Form.Item name="chapterTitle" label="Chapter Title">
              <Input placeholder="e.g. The Zero-Day" />
            </Form.Item>
            <Form.Item
              name="pageNumber"
              label="Page Number"
              rules={[{ required: true, message: 'Page number required' }]}
            >
              <Input type="number" min={1} />
            </Form.Item>
          </div>

          <Form.Item
            name="content"
            label="Page Content — Write your story here"
            rules={[{ required: true, message: 'Page content cannot be empty' }]}
            extra="New paragraphs = blank lines. All formatting is preserved."
          >
            <Input.TextArea
              rows={16}
              placeholder="Write your page content here..."
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: 14,
                lineHeight: 1.85,
              }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
