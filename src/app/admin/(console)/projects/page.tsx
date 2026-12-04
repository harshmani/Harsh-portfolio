'use client'

import { useEffect, useState, ReactElement } from 'react'
import {
  Button,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Card,
  Typography,
  Tag,
  Popconfirm,
  Upload,
  App,
} from 'antd'
import type { UploadProps } from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ProjectOutlined,
  LinkOutlined,
  GithubOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import { adminClient } from '@/lib/adminClient'
import { useAppSelector } from '@/store/hooks'
import ReorderButtons from '@/components/admin/ReorderButtons'
import type { ProjectItem, ProjectModule } from '@/types/content'

type CustomRequestOption = Parameters<NonNullable<UploadProps['customRequest']>>[0]

interface ProjectFormValues {
  id?: string
  title: string
  subtitle?: string
  projectType: string
  visible?: boolean
  description: string
  tech: string[]
  modules?: Array<{ name: string; detail?: string }>
  links?: {
    live?: string
    github?: string
  }
  image?: string
  featured?: boolean
  showCommentary?: boolean
  commentary?: string
  caseStudy?: {
    problem?: string
    architecture?: string[]
    benchmarks?: Array<{ metric: string; value: string; note?: string }>
    gallery?: Array<{ url: string; caption?: string }>
  }
}

export default function AdminProjectsPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const [items, setItems] = useState<ProjectItem[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [uploading, setUploading] = useState<boolean>(false)
  const [open, setOpen] = useState<boolean>(false)
  const [editing, setEditing] = useState<ProjectItem | null>(null)
  const [form] = Form.useForm<ProjectFormValues>()
  const { message } = App.useApp()

  async function load() {
    setLoading(true)
    try {
      const { data } = await adminClient(token).get<{ projects?: ProjectItem[] }>('/api/admin/content')
      setItems(data.projects || [])
    } catch {
      message.error('Could not load projects')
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
      id: crypto.randomUUID(),
      title: '',
      subtitle: '',
      projectType: 'company',
      visible: true,
      description: '',
      tech: ['React.js', 'Node.js', 'SQL Server'],
      modules: [],
      links: { live: '', github: 'https://github.com/theHarshaa' },
      image: '',
      featured: false,
      showCommentary: true,
      commentary: '',
      caseStudy: {
        problem: '',
        architecture: [],
        benchmarks: [],
        gallery: [],
      },
    })
    setOpen(true)
  }

  function startEdit(record: ProjectItem) {
    setEditing(record)
    form.setFieldsValue({
      ...record,
      projectType: record.projectType || 'company',
      visible: record.visible !== false,
      modules: (record.modules || []).map((m: ProjectModule | string) =>
        typeof m === 'string' ? { name: m, detail: '' } : m,
      ),
    })
    setOpen(true)
  }

  async function save() {
    try {
      const values = await form.validateFields()
      const payload: ProjectItem = {
        ...values,
        id: editing ? editing.id : values.id || crypto.randomUUID(),
        subtitle: values.subtitle || '',
        projectType: values.projectType || 'company',
        visible: values.visible !== false,
        modules: (values.modules || [])
          .filter((m) => m && m.name?.trim())
          .map((m) => ({ name: m.name.trim(), detail: (m.detail || '').trim() })),
        tech: values.tech || [],
        links: values.links || {},
        caseStudy: {
          problem: (values.caseStudy?.problem || '').trim(),
          architecture: (values.caseStudy?.architecture || [])
            .map((a) => (a || '').trim())
            .filter(Boolean),
          benchmarks: (values.caseStudy?.benchmarks || [])
            .filter((b) => b && (b.metric?.trim() || b.value?.trim()))
            .map((b) => ({
              metric: (b.metric || '').trim(),
              value: (b.value || '').trim(),
              note: (b.note || '').trim(),
            })),
          gallery: (values.caseStudy?.gallery || [])
            .filter((g) => g && g.url?.trim())
            .map((g) => ({
              url: g.url.trim(),
              caption: (g.caption || '').trim(),
            })),
        },
      }

      if (editing) {
        await adminClient(token).put(`/api/admin/projects/${editing.id}`, payload)
      } else {
        await adminClient(token).post('/api/admin/projects', payload)
      }
      message.success('Project saved successfully')
      setOpen(false)
      await load()
    } catch {
      message.error('Save failed. Check form fields.')
    }
  }

  async function remove(id: string) {
    try {
      await adminClient(token).delete(`/api/admin/projects/${id}`)
      message.success('Project deleted')
      await load()
    } catch {
      message.error('Delete failed')
    }
  }

  async function moveProject(index: number, to: number) {
    if (to < 0 || to >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(to, 0, moved)
    setItems(next)
    try {
      await adminClient(token).put('/api/admin/projects', next)
      message.success('Project order updated')
    } catch {
      message.error('Could not save order')
      await load()
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            Key Projects &amp; Shipped Systems
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            Manage architected platforms, screenshots, classifications, visibility, and sub-modules.
          </Typography.Paragraph>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={startNew}
          size="large"
          style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
        >
          Add New Project
        </Button>
      </div>

      <Card className="shadow-sm">
        <Table<ProjectItem>
          rowKey="id"
          dataSource={items}
          loading={loading}
          pagination={false}
          scroll={{ x: 'max-content' }}
          columns={[
            {
              title: 'Project Title',
              dataIndex: 'title',
              render: (title: string, row: ProjectItem) => (
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[var(--text)]">{title}</span>
                    {row.featured && <Tag color="purple">Featured</Tag>}
                  </div>
                  {row.subtitle && (
                    <span className="text-xs text-[var(--muted)] font-mono">{row.subtitle}</span>
                  )}
                </div>
              ),
            },
            {
              title: 'Classification',
              dataIndex: 'projectType',
              render: (type?: string) => {
                if (type === 'individual') return <Tag color="magenta">👤 Individual</Tag>
                if (type === 'open-source') return <Tag color="green">🌐 Open Source</Tag>
                return <Tag color="blue">🏢 Company</Tag>
              },
            },
            {
              title: 'Live Site',
              dataIndex: 'visible',
              render: (visible?: boolean) =>
                visible !== false ? (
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
              title: 'Technologies',
              dataIndex: 'tech',
              render: (tech?: string[]) => (
                <div className="flex flex-wrap gap-1 max-w-xs">
                  {(tech || []).map((t) => (
                    <Tag key={t} color="cyan">
                      {t}
                    </Tag>
                  ))}
                </div>
              ),
            },
            {
              title: 'Modules',
              dataIndex: 'modules',
              render: (mods?: ProjectModule[]) => (
                <span className="font-mono text-xs text-[var(--muted)]">
                  {mods?.length || 0} sub-modules
                </span>
              ),
            },
            {
              title: 'Actions',
              align: 'right',
              render: (_, row: ProjectItem, index: number) => (
                <Space>
                  <ReorderButtons
                    index={index}
                    total={items.length}
                    onMoveUp={() => moveProject(index, index - 1)}
                    onMoveDown={() => moveProject(index, index + 1)}
                  />
                  <Button size="small" icon={<EditOutlined />} onClick={() => startEdit(row)}>
                    Edit
                  </Button>
                  <Popconfirm
                    title="Delete project?"
                    description="Are you sure you want to delete this project?"
                    onConfirm={() => remove(row.id)}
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

      <Modal
        title={
          <div className="flex items-center gap-2">
            <ProjectOutlined style={{ color: 'var(--accent)' }} />
            <span>{editing ? 'Edit Production Project' : 'Add New Production Project'}</span>
          </div>
        }
        open={open}
        onOk={save}
        onCancel={() => setOpen(false)}
        width={760}
        okText="Save Project"
        destroyOnHidden
      >
        <Form form={form} layout="vertical" className="pt-2">
          <Form.Item name="id" hidden>
            <Input />
          </Form.Item>

          <div className="grid gap-3 sm:grid-cols-2">
            <Form.Item
              name="title"
              label="System / Project Title"
              rules={[{ required: true, message: 'Title is required' }]}
            >
              <Input placeholder="e.g. Real-Time CCTV Streaming Platform" />
            </Form.Item>

            <Form.Item name="subtitle" label="Subtitle / Brief Architecture Hook">
              <Input placeholder="e.g. Multi-camera surveillance with adaptive bitrate" />
            </Form.Item>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Form.Item
              name="projectType"
              label="Project Classification"
              rules={[{ required: true, message: 'Select project classification' }]}
              extra="Company projects hide external URLs on the portfolio."
            >
              <Select>
                <Select.Option value="company">🏢 Company / Enterprise Project</Select.Option>
                <Select.Option value="individual">👤 Individual / Independent Build</Select.Option>
                <Select.Option value="open-source">🌐 Open-Source Contribution</Select.Option>
              </Select>
            </Form.Item>

            <div className="flex flex-wrap items-center gap-6 sm:pt-6">
              <Form.Item
                name="visible"
                label="Published"
                valuePropName="checked"
                style={{ marginBottom: 0 }}
              >
                <Switch />
              </Form.Item>
              <Form.Item
                name="featured"
                label="Featured Pin"
                valuePropName="checked"
                style={{ marginBottom: 0 }}
              >
                <Switch />
              </Form.Item>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto] items-end">
            <Form.Item name="image" label="Project Preview Image URL (Optional)">
              <Input placeholder="https://... or /api/uploads/..." />
            </Form.Item>
            <Form.Item label=" ">
              <Upload
                accept="image/*"
                showUploadList={false}
                customRequest={async (options: CustomRequestOption) => {
                  const { file, onSuccess, onError } = options
                  setUploading(true)
                  const body = new FormData()
                  body.append('file', file as Blob)
                  try {
                    const { data } = await adminClient(token).post<{ url: string }>(
                      '/api/admin/upload',
                      body,
                      { headers: { 'Content-Type': 'multipart/form-data' } },
                    )
                    form.setFieldValue('image', data.url)
                    message.success('Screenshot uploaded')
                    onSuccess?.('ok')
                  } catch (err) {
                    message.error('Upload failed')
                    onError?.(err as Error)
                  } finally {
                    setUploading(false)
                  }
                }}
              >
                <Button icon={<UploadOutlined />} loading={uploading}>
                  Upload Image
                </Button>
              </Upload>
            </Form.Item>
          </div>

          <Form.Item
            name="description"
            label="System Overview & Architectural Solution"
            rules={[{ required: true, message: 'Description is required' }]}
          >
            <Input.TextArea rows={3} placeholder="Comprehensive description..." />
          </Form.Item>

          <Form.Item name="tech" label="Tech Stack Tags">
            <Select mode="tags" placeholder="e.g. React.js, Node.js, FFmpeg, SQL Server" />
          </Form.Item>

          <div className="grid gap-3 sm:grid-cols-2">
            <Form.Item name={['links', 'live']} label="Live Deployment URL (Optional)">
              <Input prefix={<LinkOutlined />} placeholder="https://..." />
            </Form.Item>

            <Form.Item name={['links', 'github']} label="GitHub Repository URL">
              <Input prefix={<GithubOutlined />} placeholder="https://github.com/theHarshaa/..." />
            </Form.Item>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Form.Item name="commentary" label="Architect's Note / Behind-the-Scenes">
              <Input placeholder="e.g. Engineered sub-second streaming without memory leaks." />
            </Form.Item>

            <div className="flex items-center gap-6 sm:pt-6">
              <Form.Item
                name="showCommentary"
                label="Show Architect Note Icon"
                valuePropName="checked"
                style={{ marginBottom: 0 }}
              >
                <Switch />
              </Form.Item>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--line)]">
            <Typography.Text
              strong
              style={{ fontSize: '13px', display: 'block', marginBottom: '8px' }}
            >
              Sub-Modules Breakdown
            </Typography.Text>

            <Form.List name="modules">
              {(fields, { add: addModule, remove: rmModule }) => (
                <div className="space-y-3">
                  {fields.map((field) => (
                    <div
                      key={field.key}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_2fr_auto] items-end gap-2 p-3 rounded-lg border border-[var(--line)] bg-[var(--surface)]"
                    >
                      <Form.Item
                        {...field}
                        name={[field.name, 'name']}
                        label="Module Name"
                        rules={[{ required: true, message: 'Module name required' }]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input placeholder="e.g. Streaming Pipeline" />
                      </Form.Item>

                      <Form.Item
                        {...field}
                        name={[field.name, 'detail']}
                        label="Module Detail"
                        style={{ marginBottom: 0 }}
                      >
                        <Input placeholder="e.g. FFmpeg RTSP ingestion..." />
                      </Form.Item>

                      <Button
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={() => rmModule(field.name)}
                      />
                    </div>
                  ))}

                  <Button
                    type="dashed"
                    icon={<PlusOutlined />}
                    onClick={() => addModule({ name: '', detail: '' })}
                    block
                  >
                    Add Sub-Module
                  </Button>
                </div>
              )}
            </Form.List>
          </div>

          <div className="mt-5 pt-4 border-t border-[var(--line)] space-y-4">
            <Typography.Text strong style={{ fontSize: '13px', display: 'block' }}>
              Case Study Page (/projects/[id])
            </Typography.Text>

            <Form.Item
              name={['caseStudy', 'problem']}
              label="Engineering Problem Statement"
            >
              <Input.TextArea
                rows={3}
                placeholder="What bottleneck, constraint, or failure mode did this system solve?"
              />
            </Form.Item>

            <div>
              <Typography.Text style={{ fontSize: '12px', display: 'block', marginBottom: '6px' }}>
                Architecture Decisions
              </Typography.Text>
              <Form.List name={['caseStudy', 'architecture']}>
                {(fields, { add, remove: rmArch }) => (
                  <div className="space-y-2">
                    {fields.map((field) => (
                      <div key={field.key} className="flex items-center gap-2">
                        <Form.Item {...field} style={{ flex: 1, marginBottom: 0 }}>
                          <Input placeholder="e.g. Worker-pooled FFmpeg pipeline with adaptive HLS..." />
                        </Form.Item>
                        <Button
                          danger
                          size="small"
                          icon={<DeleteOutlined />}
                          onClick={() => rmArch(field.name)}
                        />
                      </div>
                    ))}
                    <Button type="dashed" icon={<PlusOutlined />} onClick={() => add('')} block>
                      Add Architecture Decision
                    </Button>
                  </div>
                )}
              </Form.List>
            </div>

            <div>
              <Typography.Text style={{ fontSize: '12px', display: 'block', marginBottom: '6px' }}>
                Measured Benchmarks &amp; Telemetry
              </Typography.Text>
              <Form.List name={['caseStudy', 'benchmarks']}>
                {(fields, { add, remove: rmBench }) => (
                  <div className="space-y-2">
                    {fields.map((field) => (
                      <div
                        key={field.key}
                        className="grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_1.4fr_auto] items-end gap-2 p-2.5 rounded-lg border border-[var(--line)] bg-[var(--surface)]"
                      >
                        <Form.Item
                          {...field}
                          name={[field.name, 'value']}
                          label="Value"
                          style={{ marginBottom: 0 }}
                        >
                          <Input placeholder="-42%" />
                        </Form.Item>
                        <Form.Item
                          {...field}
                          name={[field.name, 'metric']}
                          label="Metric"
                          style={{ marginBottom: 0 }}
                        >
                          <Input placeholder="Browser RAM Usage" />
                        </Form.Item>
                        <Form.Item
                          {...field}
                          name={[field.name, 'note']}
                          label="Context Note"
                          style={{ marginBottom: 0 }}
                        >
                          <Input placeholder="8 concurrent streams" />
                        </Form.Item>
                        <Button
                          danger
                          size="small"
                          icon={<DeleteOutlined />}
                          onClick={() => rmBench(field.name)}
                        />
                      </div>
                    ))}
                    <Button
                      type="dashed"
                      icon={<PlusOutlined />}
                      onClick={() => add({ value: '', metric: '', note: '' })}
                      block
                    >
                      Add Benchmark
                    </Button>
                  </div>
                )}
              </Form.List>
            </div>

            <div>
              <Typography.Text style={{ fontSize: '12px', display: 'block', marginBottom: '6px' }}>
                Screenshot &amp; Diagram Gallery
              </Typography.Text>
              <Form.List name={['caseStudy', 'gallery']}>
                {(fields, { add, remove: rmGal }) => (
                  <div className="space-y-2">
                    {fields.map((field) => (
                      <div
                        key={field.key}
                        className="grid grid-cols-1 sm:grid-cols-[1.5fr_1.5fr_auto] items-end gap-2 p-2.5 rounded-lg border border-[var(--line)] bg-[var(--surface)]"
                      >
                        <Form.Item
                          {...field}
                          name={[field.name, 'url']}
                          label="Image URL (/projects/... or /api/uploads/...)"
                          style={{ marginBottom: 0 }}
                        >
                          <Input placeholder="/projects/proj-cctv.svg" />
                        </Form.Item>
                        <Form.Item
                          {...field}
                          name={[field.name, 'caption']}
                          label="Caption"
                          style={{ marginBottom: 0 }}
                        >
                          <Input placeholder="System architecture diagram" />
                        </Form.Item>
                        <Button
                          danger
                          size="small"
                          icon={<DeleteOutlined />}
                          onClick={() => rmGal(field.name)}
                        />
                      </div>
                    ))}
                    <Button
                      type="dashed"
                      icon={<PlusOutlined />}
                      onClick={() => add({ url: '', caption: '' })}
                      block
                    >
                      Add Gallery Visual
                    </Button>
                  </div>
                )}
              </Form.List>
            </div>
          </div>
        </Form>
      </Modal>
    </div>
  )
}
