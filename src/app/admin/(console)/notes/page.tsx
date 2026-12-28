'use client'

import { useEffect, useState, ReactElement } from 'react'
import {
  App,
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
} from 'antd'
import {
  DeleteOutlined,
  EditOutlined,
  ExportOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  FileTextOutlined,
  PlusOutlined,
} from '@ant-design/icons'
import { adminClient } from '@/lib/adminClient'
import { estimateReadingMinutes } from '@/lib/readingTime'
import { useAppSelector } from '@/store/hooks'
import ReorderButtons from '@/components/admin/ReorderButtons'
import MarkdownArticle from '@/components/MarkdownArticle'
import type { EngineeringNote } from '@/types/content'

export default function AdminNotesPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const { message } = App.useApp()

  const [items, setItems] = useState<EngineeringNote[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<EngineeringNote | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [preview, setPreview] = useState<EngineeringNote | null>(null)
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [form] = Form.useForm<EngineeringNote>()

  async function load() {
    setLoading(true)
    try {
      const { data } = await adminClient(token).get<{ notes?: EngineeringNote[] }>('/api/admin/content')
      setItems(data.notes || [])
    } catch {
      message.error('Could not load engineering notes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [token])

  function startNew() {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({
      id: `note-${Date.now().toString(36)}`,
      title: '',
      subtitle: '',
      tags: ['Architecture', 'TypeScript'],
      category: 'engineering',
      publishedAt: new Date().toISOString().slice(0, 10),
      visible: false,
      featured: false,
      content: '## Problem\n\nDescribe the constraint.\n\n## Solution\n\n```ts\nconsole.log("hello")\n```',
    })
    setOpen(true)
  }

  function startEdit(record: EngineeringNote) {
    setEditing(record)
    form.setFieldsValue({
      ...record,
      category: record.category || 'engineering',
      visible: record.visible !== false,
    })
    setOpen(true)
  }

  async function save(publishOverride?: boolean) {
    try {
      const values = await form.validateFields()
      const payload: EngineeringNote = {
        ...values,
        id: editing ? editing.id : (values.id || `note-${Date.now().toString(36)}`).trim(),
        visible: publishOverride ?? values.visible !== false,
        tags: values.tags || [],
      }

      if (editing) {
        await adminClient(token).put(`/api/admin/notes/${editing.id}`, payload)
      } else {
        await adminClient(token).post('/api/admin/notes', payload)
      }
      message.success('Engineering note saved')
      setOpen(false)
      await load()
    } catch {
      message.error('Save failed. Check required fields.')
    }
  }

  async function remove(id: string) {
    try {
      await adminClient(token).delete(`/api/admin/notes/${id}`)
      message.success('Note deleted')
      await load()
    } catch {
      message.error('Delete failed')
    }
  }

  async function moveNote(index: number, to: number) {
    if (to < 0 || to >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(to, 0, moved)
    setItems(next)
    try {
      await adminClient(token).put('/api/admin/notes', next)
      message.success('Order updated')
    } catch {
      message.error('Failed to reorder')
      await load()
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            <FileTextOutlined style={{ color: 'var(--accent)', marginRight: 8 }} />
            Technical Notes &amp; Blog
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            Publish markdown posts with syntax-highlighted code blocks and reading-time badges at `/notes/[id]`.
          </Typography.Paragraph>
        </div>

        <Space wrap>
          <Button icon={<ExportOutlined />} href="/notes" target="_blank">
            Open /notes
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={startNew}
            style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
          >
            New Note
          </Button>
        </Space>
      </div>

      <Card>
        <Table
          loading={loading}
          dataSource={items}
          rowKey="id"
          pagination={false}
          scroll={{ x: 760 }}
          columns={[
            {
              title: 'Order',
              width: 90,
              render: (_: unknown, __: EngineeringNote, idx: number) => (
                <ReorderButtons
                  index={idx}
                  total={items.length}
                  onMoveUp={() => moveNote(idx, idx - 1)}
                  onMoveDown={() => moveNote(idx, idx + 1)}
                />
              ),
            },
            {
              title: 'Article',
              render: (r: EngineeringNote) => (
                <div>
                  <Typography.Text strong>{r.title}</Typography.Text>
                  <div className="text-xs text-[var(--muted)]">
                    /notes/{r.id} · {estimateReadingMinutes(r.content, r.readingMinutes)} min read
                  </div>
                </div>
              ),
            },
            {
              title: 'Tags',
              dataIndex: 'tags',
              render: (tags: string[]) => (
                <Space wrap size={4}>
                  {(tags || []).slice(0, 3).map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </Space>
              ),
            },
            {
              title: 'Area',
              dataIndex: 'category',
              width: 140,
              render: (category: EngineeringNote['category']) => (
                <Tag color={category === 'learning' ? 'purple' : 'blue'}>
                  {category === 'learning' ? 'Currently Learning' : category === 'changelog' ? 'Changelog' : 'Engineering Note'}
                </Tag>
              ),
            },
            {
              title: 'Status',
              render: (r: EngineeringNote) => (
                <Tag
                  color={r.visible !== false ? 'green' : 'default'}
                  icon={r.visible !== false ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                >
                  {r.visible !== false ? 'Published' : 'Hidden'}
                </Tag>
              ),
            },
            {
              title: 'Actions',
              width: 170,
              render: (r: EngineeringNote) => (
                <Space>
                  <Button size="small" icon={<EditOutlined />} onClick={() => startEdit(r)}>
                    Edit
                  </Button>
                  <Popconfirm title="Delete this note?" onConfirm={() => remove(r.id)}>
                    <Button size="small" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={open}
        title={editing ? `Edit Note: ${editing.title}` : 'Write Engineering Note'}
        onCancel={() => setOpen(false)}
        onOk={() => save()}
        okText="Save Note"
        width={780}
        footer={<Space><Button onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => { setPreview({ ...form.getFieldsValue(true), id: editing?.id || form.getFieldValue('id') } as EngineeringNote); setPreviewOpen(true) }}>Preview draft</Button><Button onClick={() => save(false)}>Save Draft</Button><Button onClick={() => save()}>Save Changes</Button><Button type="primary" onClick={() => save(true)}>Publish</Button></Space>}
      >
        <Form form={form} layout="vertical">
          <div className="grid gap-3 sm:grid-cols-2">
            <Form.Item
              name="title"
              label="Article Title"
              rules={[{ required: true, message: 'Title is required' }]}
            >
              <Input placeholder="e.g. Sub-Second RTSP Recovery with FFmpeg" />
            </Form.Item>
            <Form.Item
              name="id"
              label="URL Slug (/notes/[slug])"
              rules={[{ required: true, message: 'Slug is required' }]}
            >
              <Input disabled={Boolean(editing)} placeholder="e.g. note-ffmpeg-rtsp" />
            </Form.Item>
          </div>

          <Form.Item name="subtitle" label="Short Subtitle / Hook">
            <Input placeholder="One-line takeaway for cards & OG preview" />
          </Form.Item>

          <Form.Item name="category" label="Publish in">
            <Select
              options={[
                { value: 'engineering', label: 'Engineering Notes / Blog' },
                { value: 'learning', label: 'Currently Learning section' },
                { value: 'changelog', label: 'Portfolio changelog' },
              ]}
            />
          </Form.Item>

          <div className="grid gap-3 sm:grid-cols-4 items-end">
            <Form.Item name="publishedAt" label="Publish Date">
              <Input placeholder="2026-12-03" />
            </Form.Item>
            <Form.Item name="readingMinutes" label="Read Mins (Optional)">
              <InputNumber min={1} max={60} placeholder="Auto" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="visible" label="Publish when saved" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item name="featured" label="Featured" valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>

          <Form.Item name="tags" label="Tags">
            <Select mode="tags" placeholder="FFmpeg, SQL Server, Next.js" />
          </Form.Item>

          <Form.Item
            name="content"
            label="Markdown Body (supports ## Headings, > Quotes, ```ts / ```sql / ```bash Fenced Code)"
            rules={[{ required: true, message: 'Content is required' }]}
          >
            <Input.TextArea rows={12} className="font-mono text-xs" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal open={previewOpen} title={preview?.title || 'Note preview'} onCancel={() => setPreviewOpen(false)} footer={<Button onClick={() => setPreviewOpen(false)}>Close preview</Button>} width={820}>
        <div className="mb-3 flex justify-end gap-2">
          <Button type={previewDevice === 'desktop' ? 'primary' : 'default'} onClick={() => setPreviewDevice('desktop')}>Desktop</Button>
          <Button type={previewDevice === 'mobile' ? 'primary' : 'default'} onClick={() => setPreviewDevice('mobile')}>Mobile</Button>
        </div>
        {preview && <div style={{ maxWidth: previewDevice === 'mobile' ? 390 : undefined }} className="mx-auto max-h-[65vh] overflow-y-auto rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 sm:p-7">
          <Tag color={preview.visible ? 'green' : 'gold'}>{preview.visible ? 'Will publish on save' : 'Draft — hidden from visitors'}</Tag>
          <h1 className="mt-3 font-display text-2xl font-bold">{preview.title || 'Untitled note'}</h1>
          {preview.subtitle && <p className="mt-2 text-[var(--text-secondary)]">{preview.subtitle}</p>}
          <p className="my-3 font-mono text-xs text-[var(--muted)]">{estimateReadingMinutes(preview.content || '')} min read · {(preview.tags || []).join(' · ')}</p>
          <MarkdownArticle content={preview.content || ''} />
        </div>}
      </Modal>
    </div>
  )
}
