'use client'

import { useEffect, useState, ReactElement } from 'react'
import {
  Button,
  Card,
  Col,
  Input,
  Popconfirm,
  Row,
  Space,
  Statistic,
  Tag,
  Typography,
  Upload,
  App,
} from 'antd'
import type { UploadProps } from 'antd'
import Link from 'next/link'
import {
  UserOutlined,
  TrophyOutlined,
  ToolOutlined,
  HistoryOutlined,
  ProjectOutlined,
  PlaySquareOutlined,
  BookOutlined,
  FilePdfOutlined,
  SafetyCertificateOutlined,
  ArrowRightOutlined,
  LayoutOutlined,
  MailOutlined,
  PictureOutlined,
  DownloadOutlined,
  UploadOutlined,
  BarChartOutlined,
  KeyOutlined,
  CopyOutlined,
} from '@ant-design/icons'
import { useAppSelector } from '@/store/hooks'
import { adminClient } from '@/lib/adminClient'
import { AnalyticsData, PublicContent } from '@/types/content'

type CustomRequestOption = Parameters<NonNullable<UploadProps['customRequest']>>[0]

export default function AdminDashboardPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const { message } = App.useApp()
  const [content, setContent] = useState<(PublicContent & { unreadMessages?: number }) | null>(null)
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [newPassword, setNewPassword] = useState('')
  const [generatedEnv, setGeneratedEnv] = useState('')

  async function loadAll() {
    setLoading(true)
    try {
      const [cRes, aRes] = await Promise.all([
        adminClient(token).get<PublicContent & { unreadMessages?: number }>('/api/admin/content'),
        adminClient(token).get<AnalyticsData>('/api/admin/analytics'),
      ])
      setContent(cRes.data)
      setAnalytics(aRes.data)
    } catch {
      setContent(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [token])

  const totalPages = (content?.novels || []).reduce(
    (n, novel) => n + (novel.pages?.length || 0),
    0,
  )
  const totalNovelReads = Object.values(analytics?.novelReads || {}).reduce((a, b) => a + b, 0)
  const totalProjectClicks = Object.values(analytics?.projectClicks || {}).reduce((a, b) => a + b, 0)
  const interactionStats = [
    { label: 'Site views', value: analytics?.pageViews || 0, color: '#38bdf8' },
    { label: 'CV downloads', value: analytics?.resumeDownloads || 0, color: '#a78bfa' },
    { label: 'Project card opens', value: totalProjectClicks, color: '#f472b6' },
    { label: 'Case study views', value: analytics?.projectDetailViews || 0, color: '#c084fc' },
    { label: 'Contact submissions', value: analytics?.contactSubmissions || 0, color: '#fb923c' },
    { label: 'Novel opens', value: totalNovelReads, color: '#34d399' },
  ]
  const maxInteraction = Math.max(...interactionStats.map((item) => item.value), 1)
  const recentDays = Array.from({ length: 14 }, (_, index) => {
    const date = new Date()
    date.setUTCDate(date.getUTCDate() - (13 - index))
    const key = date.toISOString().slice(0, 10)
    return { key, count: analytics?.dailyViews?.[key] || 0 }
  })
  const maxDailyViews = Math.max(...recentDays.map((day) => day.count), 1)

  async function handleExportBackup() {
    try {
      const { data } = await adminClient(token).get('/api/admin/backup', {
        responseType: 'blob',
      })
      const url = URL.createObjectURL(data as Blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      message.success('Encrypted collections exported to JSON backup')
    } catch {
      message.error('Backup export failed')
    }
  }

  async function handleResetAnalytics() {
    try {
      const { data } = await adminClient(token).delete<{ analytics: AnalyticsData }>(
        '/api/admin/analytics',
      )
      setAnalytics(data.analytics)
      message.success('Analytics counters reset')
    } catch {
      message.error('Could not reset analytics')
    }
  }

  async function handleGenerateHash() {
    if (newPassword.length < 6) {
      message.warning('Enter a password with at least 6 characters')
      return
    }
    try {
      const { data } = await adminClient(token).post<{ envLine: string }>('/api/admin/security', {
        password: newPassword,
      })
      setGeneratedEnv(data.envLine)
      message.success('Password hash generated')
    } catch {
      message.error('Could not generate hash')
    }
  }

  const collections = [
    {
      to: '/admin/profile',
      title: 'Profile, Theme & Labels',
      icon: <UserOutlined style={{ fontSize: 22, color: 'var(--accent)' }} />,
      count: content?.profile?.name || 'Harsh Mani Singh',
      desc: 'Identity, color pickers, portrait upload, Hero/Footer labels, SEO & kinetic text',
    },
    {
      to: '/admin/sections',
      title: 'Sections Order & Headings',
      icon: <LayoutOutlined style={{ fontSize: 22, color: 'var(--accent)' }} />,
      count: '9 Sections Managed',
      desc: 'Reorder sections, toggle visibility & customize dividers, eyebrows & kickers',
    },
    {
      to: '/admin/achievements',
      title: 'Key Achievements',
      icon: <TrophyOutlined style={{ fontSize: 22, color: '#f59e0b' }} />,
      count: `${content?.achievements?.length || 0} Telemetry Stats`,
      desc: 'Payroll, performance, stream latency, sync & accuracy wins',
    },
    {
      to: '/admin/skills',
      title: 'Technical Skills',
      icon: <ToolOutlined style={{ fontSize: 22, color: 'var(--secondary)' }} />,
      count: `${content?.skills?.categories?.length || 0} Tech Groups`,
      desc: 'Frontend, backend, databases, tools, DevOps, and testing',
    },
    {
      to: '/admin/experience',
      title: 'Work Experience',
      icon: <HistoryOutlined style={{ fontSize: 22, color: '#10b981' }} />,
      count: `${content?.experience?.length || 0} Roles Logged`,
      desc: 'Software Engineer roles, dates, location & measurable bullets',
    },
    {
      to: '/admin/projects',
      title: 'Key Projects',
      icon: <ProjectOutlined style={{ fontSize: 22, color: '#8b5cf6' }} />,
      count: `${content?.projects?.length || 0} Production Systems`,
      desc: 'Projects, screenshots, classification, visibility & sub-modules',
    },
    {
      to: '/admin/anime',
      title: 'Anime Vault & Canon',
      icon: <PlaySquareOutlined style={{ fontSize: 22, color: '#ec4899' }} />,
      count: `${content?.anime?.watchedAnime?.length || 0} Shows · ${content?.anime?.chapters?.length || 0} Arcs`,
      desc: 'Ratings, reviews, Japanese titles, episodes, posters & story arcs',
    },
    {
      to: '/admin/novels',
      title: 'Novel Ideas & Pages',
      icon: <BookOutlined style={{ fontSize: 22, color: '#38bdf8' }} />,
      count: `${content?.novels?.length || 0} Manuscripts · ${totalPages} Pages`,
      desc: 'Write novels page by page, encrypted and published on the site',
    },
    {
      to: '/admin/resume',
      title: 'Resume Document',
      icon: <FilePdfOutlined style={{ fontSize: 22, color: '#ef4444' }} />,
      count: 'PDF Sync Ready',
      desc: 'Upload, preview, or replace resume PDF for portfolio visitors',
    },
    {
      to: '/admin/media',
      title: 'Media Library',
      icon: <PictureOutlined style={{ fontSize: 22, color: '#14b8a6' }} />,
      count: 'Image Assets',
      desc: 'Upload, copy URLs, preview & clean up uploaded images',
    },
    {
      to: '/admin/messages',
      title: 'Visitor Inbox',
      icon: <MailOutlined style={{ fontSize: 22, color: '#06b6d4' }} />,
      count: `${content?.unreadMessages || 0} Unread Messages`,
      desc: 'Read and manage encrypted contact inquiries sent from the portfolio',
    },
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            Portfolio Control Plane
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: '4px 0 0 0' }}>
            Full-stack Next.js CMS for Harsh Mani Singh&apos;s portfolio.
          </Typography.Paragraph>
        </div>

        <Tag color="success" icon={<SafetyCertificateOutlined />}>
          AES-256 Encrypted Store Active
        </Tag>
      </div>

      {/* Telemetry Analytics Summary */}
      <Card
        loading={loading}
        title={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <BarChartOutlined style={{ color: 'var(--accent)' }} />
              <span>Privacy-First Portfolio Telemetry</span>
            </span>
            <Link href="/admin/analytics"><Button size="small" icon={<BarChartOutlined />}>Open Analytics Report</Button></Link>
            <Popconfirm
              title="Reset all analytics counters to zero?"
              onConfirm={handleResetAnalytics}
              okText="Reset"
              cancelText="Cancel"
            >
              <Button size="small">Reset Counters</Button>
            </Popconfirm>
          </div>
        }
        className="shadow-sm"
      >
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={6}>
            <Statistic title="Site Views" value={analytics?.pageViews || 0} />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic title="CV Downloads" value={analytics?.resumeDownloads || 0} />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic title="Project Inspects" value={totalProjectClicks} />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic title="Case Study Views" value={analytics?.projectDetailViews || 0} />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic title="Novel Opens" value={totalNovelReads} />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic title="Contact Submissions" value={analytics?.contactSubmissions || 0} />
          </Col>
        </Row>

        <div className="mt-6 border-t border-[var(--line)] pt-5">
          <Typography.Text strong>Visitor traffic · last 14 days</Typography.Text>
          <Typography.Paragraph type="secondary" style={{ margin: '2px 0 12px', fontSize: 12 }}>
            Daily views use UTC dates. One homepage view is counted per browser session.
          </Typography.Paragraph>
          <div className="flex h-28 items-end gap-1 sm:gap-2" aria-label="Daily visitor views">
            {recentDays.map((day) => (
              <div key={day.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${day.key}: ${day.count} views`}>
                <span className="text-[10px] text-[var(--text-secondary)]">{day.count}</span>
                <div className="w-full rounded-t-sm bg-[var(--accent)]" style={{ height: `${Math.max(2, day.count / maxDailyViews * 75)}%` }} />
                <span className="text-[8px] text-[var(--muted)]">{day.key.slice(-2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {(['search', 'referral', 'direct'] as const).map((source) => (
              <span key={source} className="traffic-source-badge">
                <span>{source}</span><strong>{(analytics?.viewSources?.[source] || 0).toLocaleString()}</strong>
              </span>
            ))}
          </div>
        </div>
        <div className="mt-6 border-t border-[var(--line)] pt-5">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <Typography.Text strong>Interaction overview</Typography.Text>
              <Typography.Paragraph type="secondary" style={{ margin: '2px 0 0', fontSize: 12 }}>
                Aggregate event counts recorded by the portfolio.
              </Typography.Paragraph>
            </div>
            <Tag color="blue">{interactionStats.reduce((sum, item) => sum + item.value, 0).toLocaleString()} events</Tag>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {interactionStats.map((item) => (
              <div key={item.label} className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface-soft)] p-3">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <Typography.Text type="secondary" ellipsis>{item.label}</Typography.Text>
                  <Typography.Text strong>{item.value.toLocaleString()}</Typography.Text>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-[var(--line)]"
                  role="meter"
                  aria-label={`${item.label} relative count`}
                  aria-valuemin={0}
                  aria-valuemax={maxInteraction}
                  aria-valuenow={item.value}
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-700 ease-out"
                    style={{ width: `${(item.value / maxInteraction) * 100}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Collection Cards */}
      <Row gutter={[16, 16]}>
        {collections.map((c) => (
          <Col xs={24} sm={12} lg={8} key={c.to}>
            <Link href={c.to} style={{ textDecoration: 'none' }} className="block h-full">
              <Card
                hoverable
                loading={loading}
                className="h-full transition-all hover:-translate-y-1 shadow-sm border border-[var(--line)]"
                styles={{ body: { padding: '20px' } }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--line)]">
                    {c.icon}
                  </div>
                  <ArrowRightOutlined style={{ color: 'var(--muted)', fontSize: 13 }} />
                </div>
                <Typography.Title level={5} style={{ margin: '0 0 4px 0' }}>
                  {c.title}
                </Typography.Title>
                <Typography.Text
                  strong
                  style={{
                    color: 'var(--accent)',
                    fontSize: '13px',
                    display: 'block',
                    marginBottom: '6px',
                  }}
                >
                  {c.count}
                </Typography.Text>
                <Typography.Paragraph
                  type="secondary"
                  style={{ margin: 0, fontSize: '12px', lineHeight: 1.4 }}
                >
                  {c.desc}
                </Typography.Paragraph>
              </Card>
            </Link>
          </Col>
        ))}
      </Row>

      {/* Backup & Security Utilities */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Encrypted Store Backup & Restore" className="h-full shadow-sm">
            <Typography.Paragraph type="secondary" className="text-xs sm:text-sm">
              Export all decrypted collections into a single JSON snapshot, or restore a previous snapshot into your encrypted store.
            </Typography.Paragraph>
            <Space wrap>
              <Button type="primary" icon={<DownloadOutlined />} onClick={handleExportBackup}>
                Export Full Backup (.json)
              </Button>
              <Upload
                accept="application/json,.json"
                showUploadList={false}
                customRequest={async (options: CustomRequestOption) => {
                  const { file, onSuccess, onError } = options
                  try {
                    const text = await (file as File).text()
                    const parsed = JSON.parse(text)
                    await adminClient(token).post('/api/admin/backup', parsed)
                    message.success('Backup restored successfully')
                    onSuccess?.('ok')
                    await loadAll()
                  } catch (err) {
                    message.error('Invalid backup file or restore failed')
                    onError?.(err as Error)
                  }
                }}
              >
                <Button icon={<UploadOutlined />}>Restore from JSON</Button>
              </Upload>
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={
              <span className="flex items-center gap-2">
                <KeyOutlined style={{ color: 'var(--accent)' }} />
                <span>Admin Password Hash Generator</span>
              </span>
            }
            className="h-full shadow-sm"
          >
            <Typography.Paragraph type="secondary" className="text-xs sm:text-sm">
              Generate a bcrypt hash to set <code>ADMIN_PASSWORD_HASH</code> in <code>.env.local</code> instead of plaintext password.
            </Typography.Paragraph>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input.Password
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New admin password (min 6 chars)"
              />
              <Button onClick={handleGenerateHash}>Generate Hash</Button>
            </div>
            {generatedEnv && (
              <div className="mt-3 flex items-center gap-2">
                <Input value={generatedEnv} readOnly className="font-mono text-xs" />
                <Button
                  icon={<CopyOutlined />}
                  onClick={() => {
                    navigator.clipboard.writeText(generatedEnv)
                    message.success('Copied to clipboard')
                  }}
                />
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  )
}
