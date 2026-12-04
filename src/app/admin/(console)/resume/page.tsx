'use client'

import { useEffect, useState, ReactElement } from 'react'
import {
  App,
  Button,
  Card,
  Input,
  Popconfirm,
  Select,
  Space,
  Tag,
  Typography,
  Upload,
} from 'antd'
import type { UploadProps } from 'antd'
import {
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  ExportOutlined,
  EyeOutlined,
  FilePdfOutlined,
  PlusOutlined,
  SaveOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import { useAppSelector } from '@/store/hooks'
import { adminClient } from '@/lib/adminClient'
import { DEFAULT_RESUME_TRACKS } from '@/lib/defaults'
import type {
  ExperienceItem,
  Profile,
  ProjectItem,
  ResumeTrack,
  SkillsData,
} from '@/types/content'

type CustomRequestOption = Parameters<NonNullable<UploadProps['customRequest']>>[0]

interface ResumeStatus {
  exists: boolean
  filename?: string
  size: number
  updatedAt: string | null
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
}

export default function AdminResumePage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const { message } = App.useApp()
  const [status, setStatus] = useState<ResumeStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [savingTracks, setSavingTracks] = useState(false)

  const [profile, setProfile] = useState<Profile | null>(null)
  const [tracks, setTracks] = useState<ResumeTrack[]>(DEFAULT_RESUME_TRACKS)
  const [projectOptions, setProjectOptions] = useState<Array<{ label: string; value: string }>>([])
  const [skillCatOptions, setSkillCatOptions] = useState<Array<{ label: string; value: string }>>([])
  const [expOptions, setExpOptions] = useState<Array<{ label: string; value: string }>>([])

  async function loadAll() {
    setLoading(true)
    try {
      const [resumeRes, contentRes] = await Promise.all([
        adminClient(token)
          .get<ResumeStatus>('/api/admin/resume')
          .catch(() => ({ data: { exists: false, size: 0, updatedAt: null } })),
        adminClient(token).get<{
          profile: Profile | null
          projects: ProjectItem[]
          skills: SkillsData
          experience: ExperienceItem[]
        }>('/api/admin/content'),
      ])
      setStatus(resumeRes.data)
      const p = contentRes.data.profile
      setProfile(p)
      setTracks(p?.resumeTracks?.length ? p.resumeTracks : DEFAULT_RESUME_TRACKS)
      setProjectOptions(
        (contentRes.data.projects || []).map((pr) => ({ label: pr.title, value: pr.id })),
      )
      setSkillCatOptions(
        (contentRes.data.skills?.categories || []).map((c) => ({ label: c.name, value: c.name })),
      )
      setExpOptions(
        (contentRes.data.experience || []).map((e) => ({
          label: `${e.role} @ ${e.company}`,
          value: e.id,
        })),
      )
    } catch {
      message.error('Failed to load resume configuration')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [token])

  async function removeResume() {
    try {
      await adminClient(token).delete('/api/admin/resume')
      message.success('Resume removed')
      await loadAll()
    } catch {
      message.error('Could not delete resume')
    }
  }

  async function saveTracks() {
    if (!profile) return
    setSavingTracks(true)
    try {
      await adminClient(token).put('/api/admin/profile', {
        ...profile,
        resumeTracks: tracks.filter((t) => t.slug.trim() && t.label.trim()),
      })
      message.success('Saved tailored resume tracks')
    } catch {
      message.error('Could not save tracks')
    } finally {
      setSavingTracks(false)
    }
  }

  function updateTrack(idx: number, patch: Partial<ResumeTrack>) {
    const next = [...tracks]
    next[idx] = { ...next[idx], ...patch }
    setTracks(next)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Resume &amp; Tailored Role Tracks
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
          Manage your uploaded PDF resume and recruiter-specific `/resume?focus=...` tracks synced from your portfolio data.
        </Typography.Paragraph>
      </div>

      <Card loading={loading} className="shadow-sm" title="Uploaded PDF Document">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-[var(--line)]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
              <FilePdfOutlined style={{ fontSize: 22 }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Typography.Text strong>resume.pdf</Typography.Text>
                {status?.exists ? (
                  <Tag color="success">Active</Tag>
                ) : (
                  <Tag color="warning">Not Uploaded</Tag>
                )}
              </div>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {status?.exists
                  ? `Size: ${formatBytes(status.size)} · Updated: ${new Date(
                      status.updatedAt || '',
                    ).toLocaleString()}`
                  : 'No PDF currently uploaded.'}
              </Typography.Text>
            </div>
          </div>

          {status?.exists && (
            <Space wrap>
              <Button
                icon={<EyeOutlined />}
                href="/api/resume?inline=1"
                target="_blank"
                rel="noreferrer"
              >
                Preview PDF
              </Button>
              <Button icon={<DownloadOutlined />} href="/api/resume">
                Download
              </Button>
              <Popconfirm
                title="Delete current resume PDF?"
                onConfirm={removeResume}
                okText="Delete"
                cancelText="Cancel"
              >
                <Button danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </Space>
          )}
        </div>

        <Upload.Dragger
          accept="application/pdf"
          maxCount={1}
          showUploadList={false}
          customRequest={async (options: CustomRequestOption) => {
            const { file, onSuccess, onError } = options
            const body = new FormData()
            body.append('resume', file as Blob)
            try {
              await adminClient(token).post('/api/admin/resume', body, {
                headers: { 'Content-Type': 'multipart/form-data' },
              })
              message.success('Resume uploaded successfully')
              onSuccess?.('ok')
              await loadAll()
            } catch (err: unknown) {
              const errorObj = err as { response?: { data?: { error?: string } } }
              message.error(errorObj.response?.data?.error || 'Upload failed')
              onError?.(err as Error)
            }
          }}
        >
          <p className="ant-upload-drag-icon">
            <UploadOutlined style={{ color: 'var(--accent)', fontSize: 32 }} />
          </p>
          <p className="ant-upload-text">Click or drag a PDF resume here to upload</p>
          <p className="ant-upload-hint">Maximum size: 8 MB · Replaces existing resume.pdf immediately</p>
        </Upload.Dragger>
      </Card>

      <Card
        loading={loading}
        title="Tailored Web Resume Tracks (/resume?focus=...)"
        extra={
          <Space>
            <Button
              size="small"
              icon={<PlusOutlined />}
              onClick={() =>
                setTracks((t) => [
                  ...t,
                  {
                    slug: `track-${t.length + 1}`,
                    label: 'Custom Role Track',
                    headline: '',
                    summary: '',
                    featuredSkillCategories: [],
                    featuredProjectIds: [],
                  },
                ])
              }
            >
              Add Track
            </Button>
            <Button
              size="small"
              type="primary"
              icon={<SaveOutlined />}
              loading={savingTracks}
              onClick={saveTracks}
              style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
            >
              Save Tracks
            </Button>
          </Space>
        }
      >
        <div className="space-y-4">
          {tracks.map((track, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Space wrap>
                  <Space.Compact style={{ maxWidth: 240 }}>
                    <Input value="Slug (?focus=)" readOnly style={{ width: 112 }} />
                    <Input
                      value={track.slug}
                      onChange={(e) =>
                        updateTrack(idx, {
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                        })
                      }
                    />
                  </Space.Compact>
                  <Space.Compact style={{ maxWidth: 240 }}>
                    <Input value="Label" readOnly style={{ width: 64 }} />
                    <Input
                      value={track.label}
                      onChange={(e) => updateTrack(idx, { label: e.target.value })}
                    />
                  </Space.Compact>
                </Space>

                <Space>
                  <Button
                    size="small"
                    icon={<CopyOutlined />}
                    onClick={() => {
                      const url = `${window.location.origin}/resume?focus=${encodeURIComponent(track.slug)}`
                      navigator.clipboard.writeText(url)
                      message.success(`Copied ${url}`)
                    }}
                  >
                    Copy Link
                  </Button>
                  <Button
                    size="small"
                    icon={<ExportOutlined />}
                    href={`/resume?focus=${encodeURIComponent(track.slug)}`}
                    target="_blank"
                  >
                    Open
                  </Button>
                  <Button
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => setTracks((t) => t.filter((_, i) => i !== idx))}
                  />
                </Space>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Typography.Text style={{ fontSize: 12 }}>Headline Override</Typography.Text>
                  <Input
                    value={track.headline}
                    onChange={(e) => updateTrack(idx, { headline: e.target.value })}
                    placeholder="e.g. Backend & Systems Engineer (.NET · SQL Server)"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Typography.Text style={{ fontSize: 12 }}>Track Focus Note</Typography.Text>
                  <Input
                    value={track.accentNote}
                    onChange={(e) => updateTrack(idx, { accentNote: e.target.value })}
                    placeholder="Shown on screen above resume"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Typography.Text style={{ fontSize: 12 }}>Summary Override</Typography.Text>
                <Input.TextArea
                  rows={2}
                  value={track.summary}
                  onChange={(e) => updateTrack(idx, { summary: e.target.value })}
                  placeholder="Tailored bio paragraph for this role preset..."
                  className="mt-1"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <Typography.Text style={{ fontSize: 12 }}>Prioritized Skill Categories</Typography.Text>
                  <Select
                    mode="tags"
                    value={track.featuredSkillCategories || []}
                    onChange={(val) => updateTrack(idx, { featuredSkillCategories: val })}
                    options={skillCatOptions}
                    style={{ width: '100%', marginTop: 4 }}
                  />
                </div>
                <div>
                  <Typography.Text style={{ fontSize: 12 }}>Prioritized Projects</Typography.Text>
                  <Select
                    mode="multiple"
                    value={track.featuredProjectIds || []}
                    onChange={(val) => updateTrack(idx, { featuredProjectIds: val })}
                    options={projectOptions}
                    style={{ width: '100%', marginTop: 4 }}
                  />
                </div>
                <div>
                  <Typography.Text style={{ fontSize: 12 }}>Prioritized Experience</Typography.Text>
                  <Select
                    mode="multiple"
                    value={track.featuredExperienceIds || []}
                    onChange={(val) => updateTrack(idx, { featuredExperienceIds: val })}
                    options={expOptions}
                    style={{ width: '100%', marginTop: 4 }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
