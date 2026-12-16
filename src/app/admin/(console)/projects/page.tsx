'use client'

import { useEffect, useState, ReactElement } from 'react'
import {
  Button,
  Form,
  Input,
  InputNumber,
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
import type { Profile, ProjectItem, ProjectModule } from '@/types/content'

type CustomRequestOption = Parameters<NonNullable<UploadProps['customRequest']>>[0]

interface ProjectFormValues {
  id?: string
  title: string
  subtitle?: string
  role?: string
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
    outcome?: string
    architecture?: string[]
    tradeoffs?: string[]
    takeaways?: string[]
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
  const [previewOpen, setPreviewOpen] = useState(false)
  const [preview, setPreview] = useState<ProjectFormValues | null>(null)
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [editing, setEditing] = useState<ProjectItem | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [presentationSaving, setPresentationSaving] = useState(false)
  const [presentation, setPresentation] = useState({ initialVisibleCount: 6, showMoreButton: true })
  const [form] = Form.useForm<ProjectFormValues>()
  const { message } = App.useApp()

  async function load() {
    setLoading(true)
    try {
      const { data } = await adminClient(token).get<{ projects?: ProjectItem[]; profile?: Profile }>('/api/admin/content')
      setItems(data.projects || [])
      setProfile(data.profile || null)
      setPresentation({ initialVisibleCount: data.profile?.projectPresentation?.initialVisibleCount || 6, showMoreButton: data.profile?.projectPresentation?.showMoreButton ?? true })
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
      visible: false,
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
        outcome: '',
        architecture: [],
        tradeoffs: [],
        takeaways: [],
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
      caseStudy: { ...record.caseStudy, takeaways: record.caseStudy?.takeaways || [] },
      projectType: record.projectType || 'company',
      visible: record.visible !== false,
      modules: (record.modules || []).map((m: ProjectModule | string) =>
        typeof m === 'string' ? { name: m, detail: '' } : m,
      ),
    })
    setOpen(true)
  }

  async function save(publishOverride?: boolean) {
    try {
      const values = await form.validateFields()
      const payload: ProjectItem = {
        ...values,
        id: editing ? editing.id : values.id || crypto.randomUUID(),
        subtitle: values.subtitle || '',
        projectType: values.projectType || 'company',
        visible: publishOverride ?? values.visible !== false,
        modules: (values.modules || [])
          .filter((m) => m && m.name?.trim())
          .map((m) => ({ name: m.name.trim(), detail: (m.detail || '').trim() })),
        tech: values.tech || [],
        links: values.links || {},
        caseStudy: {
          problem: (values.caseStudy?.problem || '').trim(),
          outcome: (values.caseStudy?.outcome || '').trim(),
          architecture: (values.caseStudy?.architecture || [])
            .map((a) => (a || '').trim())
            .filter(Boolean),
          tradeoffs: (values.caseStudy?.tradeoffs || []).map((item) => (item || '').trim()).filter(Boolean),
          takeaways: (values.caseStudy?.takeaways || []).map((item) => (item || '').trim()).filter(Boolean),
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

  async function savePresentation() {
    if (!profile) return
    setPresentationSaving(true)
    try {
      const nextProfile: Profile = { ...profile, projectPresentation: { ...presentation, layout: 'grid', initialVisibleCount: Math.max(1, presentation.initialVisibleCount || 1) } }
      await adminClient(token).put('/api/admin/profile', nextProfile)
      setProfile(nextProfile)
      message.success('Project gallery preferences saved')
    } catch {
      message.error('Could not save project gallery preferences')
    } finally {
      setPresentationSaving(false)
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

      <Card title="Public Project Gallery" className="mb-5" extra={<Button type="primary" onClick={savePresentation} loading={presentationSaving}>Save display settings</Button>}>
        <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
          <div>
            <Typography.Text strong>Cards shown before “Show all”</Typography.Text>
            <InputNumber className="mt-2 w-full" min={1} max={30} value={presentation.initialVisibleCount} onChange={(initialVisibleCount) => setPresentation((current) => ({ ...current, initialVisibleCount: Number(initialVisibleCount || 1) }))} />
          </div>
          <div className="flex items-center gap-3 pb-1">
            <Switch checked={presentation.showMoreButton} onChange={(showMoreButton) => setPresentation((current) => ({ ...current, showMoreButton }))} />
            <Typography.Text>Show “Show all projects” button</Typography.Text>
          </div>
        </div>
        <Typography.Paragraph type="secondary" className="mt-3 mb-0">Project cards use a consistent responsive grid. Set how many appear initially and let visitors expand the full list.</Typography.Paragraph>
      </Card>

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
        onOk={() => save()}
        onCancel={() => setOpen(false)}
        width={760}
        okText="Save Project"
        destroyOnHidden
        footer={
          <Space>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => { setPreview(form.getFieldsValue(true)); setPreviewOpen(true) }}>Preview draft</Button>
            <Button onClick={() => save(false)}>Save Draft</Button>
            <Button onClick={() => save()}>Save Changes</Button>
            <Button type="primary" onClick={() => save(true)}>Publish</Button>
          </Space>
        }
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

          <Form.Item name="role" label="Your role in this project">
            <Input placeholder="e.g. Frontend and streaming integration" />
          </Form.Item>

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

            <Form.Item name={['caseStudy', 'outcome']} label="Outcome narrative">
              <Input.TextArea rows={2} placeholder="What changed for users or the business? Add context to metrics where useful." />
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
              <Typography.Text style={{ fontSize: '12px', display: 'block', marginBottom: '6px' }}>Trade-offs &amp; Constraints</Typography.Text>
              <Form.List name={['caseStudy', 'tradeoffs']}>
                {(fields, { add, remove: rmTradeoff }) => (
                  <div className="space-y-2">
                    {fields.map((field) => (
                      <div key={field.key} className="flex items-center gap-2">
                        <Form.Item {...field} style={{ flex: 1, marginBottom: 0 }}><Input placeholder="e.g. Accepted a short refresh delay to simplify operations." /></Form.Item>
                        <Button danger size="small" icon={<DeleteOutlined />} onClick={() => rmTradeoff(field.name)} />
                      </div>
                    ))}
                    <Button type="dashed" icon={<PlusOutlined />} onClick={() => add('')} block>Add Trade-off</Button>
                  </div>
                )}
              </Form.List>
            </div>

            <div>
              <Typography.Text style={{ fontSize: '12px', display: 'block', marginBottom: '6px' }}>
                Chapter-end summary · What I learned
              </Typography.Text>
              <Form.List name={['caseStudy', 'takeaways']}>
                {(fields, { add, remove: rmTakeaway }) => (
                  <div className="space-y-2">
                    {fields.map((field) => (
                      <div key={field.key} className="flex items-center gap-2">
                        <Form.Item {...field} style={{ flex: 1, marginBottom: 0 }}>
                          <Input placeholder="A lesson or engineering insight from this project" />
                        </Form.Item>
                        <Button danger size="small" icon={<DeleteOutlined />} onClick={() => rmTakeaway(field.name)} />
                      </div>
                    ))}
                    <Button type="dashed" icon={<PlusOutlined />} onClick={() => add('')} block>Add Learning</Button>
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
                Sanitized Screenshot &amp; Architecture Diagram Gallery
              </Typography.Text>
              <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 8, fontSize: 11 }}>
                Remove client names, credentials, personal data, and proprietary details before publishing company visuals.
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

      <Modal open={previewOpen} title="Project preview" onCancel={() => setPreviewOpen(false)} footer={<Button onClick={() => setPreviewOpen(false)}>Close preview</Button>} width={760}>
        <div className="mb-3 flex justify-end gap-2"><Button type={previewDevice === 'desktop' ? 'primary' : 'default'} onClick={() => setPreviewDevice('desktop')}>Desktop</Button><Button type={previewDevice === 'mobile' ? 'primary' : 'default'} onClick={() => setPreviewDevice('mobile')}>Mobile</Button></div>
        {preview && <div style={{ maxWidth: previewDevice === 'mobile' ? 390 : undefined }} className="mx-auto space-y-4 max-h-[65vh] overflow-y-auto pr-1">
          <div><Tag color={preview.visible ? 'green' : 'gold'}>{preview.visible ? 'Will publish on save' : 'Draft — hidden from visitors'}</Tag><Typography.Title level={3}>{preview.title || 'Untitled project'}</Typography.Title><Typography.Text type="secondary">{preview.role || 'Role not specified'}{preview.subtitle ? ` · ${preview.subtitle}` : ''}</Typography.Text></div>
          {preview.image && <img src={preview.image} alt="Project preview" className="max-h-64 w-full rounded-xl border border-[var(--line)] object-cover" />}
          <section><Typography.Title level={5}>Overview</Typography.Title><Typography.Paragraph>{preview.description || 'No overview yet.'}</Typography.Paragraph></section>
          {preview.caseStudy?.problem && <section><Typography.Title level={5}>Problem</Typography.Title><Typography.Paragraph>{preview.caseStudy.problem}</Typography.Paragraph></section>}
          {preview.caseStudy?.outcome && <section><Typography.Title level={5}>Outcome</Typography.Title><Typography.Paragraph>{preview.caseStudy.outcome}</Typography.Paragraph></section>}
          {!!preview.caseStudy?.architecture?.length && <section><Typography.Title level={5}>Architecture decisions</Typography.Title><ul>{preview.caseStudy.architecture.map((x, i) => <li key={i}>{x}</li>)}</ul></section>}
          {!!preview.caseStudy?.tradeoffs?.length && <section><Typography.Title level={5}>Trade-offs</Typography.Title><ul>{preview.caseStudy.tradeoffs.map((x, i) => <li key={i}>{x}</li>)}</ul></section>}
          {!!preview.caseStudy?.takeaways?.length && <section><Typography.Title level={5}>What I learned</Typography.Title><ul>{preview.caseStudy.takeaways.map((x, i) => <li key={i}>{x}</li>)}</ul></section>}
          {!!preview.caseStudy?.benchmarks?.length && <section><Typography.Title level={5}>Measured outcomes</Typography.Title><ul>{preview.caseStudy.benchmarks.map((x, i) => <li key={i}>{x.value} — {x.metric}{x.note ? ` (${x.note})` : ''}</li>)}</ul></section>}
          <Typography.Text type="secondary">This preview reflects current content. Check the public case study after publishing for its final responsive layout.</Typography.Text>
        </div>}
      </Modal>
    </div>
  )
}
