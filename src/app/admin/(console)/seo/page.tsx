'use client'

import { useEffect, useState, ReactElement } from 'react'
import axios from 'axios'
import {
  App,
  Button,
  Card,
  Input,
  InputNumber,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd'
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  CopyOutlined,
  DeleteOutlined,
  ExperimentOutlined,
  ExportOutlined,
  GlobalOutlined,
  PlusOutlined,
  SaveOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import { adminClient } from '@/lib/adminClient'
import { DEFAULT_SEO_CONFIG } from '@/lib/defaults'
import { useAppSelector } from '@/store/hooks'
import type { SeoConfig, SeoCustomSitemapUrl, SeoRuleGroup } from '@/types/content'

interface SitemapEntryRow {
  url: string
  lastModified: string
  changeFrequency: string
  priority: number
}

interface DiagnosticCheck {
  id: string
  category: 'SEO' | 'PWA' | 'OG' | 'Route'
  name: string
  target: string
  status: 'pass' | 'warn' | 'fail'
  httpStatus: number | null
  latencyMs: number
  detail: string
}

interface DiagnosticsReport {
  ranAt: string
  summary: {
    passed: number
    warnings: number
    failed: number
    total: number
    score: number
  }
  checks: DiagnosticCheck[]
  pathSimulation: {
    path: string
    allowed: boolean
    matchedRule: string
    directive: string
    inSitemap: boolean
  }
}

export default function AdminSeoPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const { message } = App.useApp()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)

  const [seo, setSeo] = useState<Required<SeoConfig>>(DEFAULT_SEO_CONFIG)
  const [baseUrl, setBaseUrl] = useState('http://localhost:3000')
  const [robotsPreview, setRobotsPreview] = useState('')
  const [sitemapYamlPreview, setSitemapYamlPreview] = useState('')
  const [sitemapEntries, setSitemapEntries] = useState<SitemapEntryRow[]>([])

  const [simPath, setSimPath] = useState('/admin/login')
  const [report, setReport] = useState<DiagnosticsReport | null>(null)

  async function load() {
    setLoading(true)
    try {
      const { data } = await adminClient(token).get<{
        seo: Required<SeoConfig>
        baseUrl: string
        robotsPreview: string
        sitemapEntries: SitemapEntryRow[]
        sitemapYamlPreview: string
      }>('/api/admin/seo')
      setSeo(data.seo)
      setBaseUrl(data.baseUrl)
      setRobotsPreview(data.robotsPreview)
      setSitemapEntries(data.sitemapEntries || [])
      setSitemapYamlPreview(data.sitemapYamlPreview || '')
    } catch {
      message.error('Could not load SEO settings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [token])

  async function handleSave() {
    setSaving(true)
    try {
      const { data } = await adminClient(token).put<{
        seo: Required<SeoConfig>
        baseUrl: string
        robotsPreview: string
        sitemapEntries: SitemapEntryRow[]
        sitemapYamlPreview: string
      }>('/api/admin/seo', seo)
      setSeo(data.seo)
      setBaseUrl(data.baseUrl)
      setRobotsPreview(data.robotsPreview)
      setSitemapEntries(data.sitemapEntries || [])
      setSitemapYamlPreview(data.sitemapYamlPreview || '')
      message.success('Saved dynamic robots.txt & sitemap rules (snapshot recorded)')
    } catch (error) {
      message.error(axios.isAxiosError(error) && typeof error.response?.data?.error === 'string'
        ? error.response.data.error
        : 'Failed to save SEO configuration')
    } finally {
      setSaving(false)
    }
  }

  async function runDiagnostics() {
    setTesting(true)
    try {
      const { data } = await adminClient(token).post<DiagnosticsReport>('/api/admin/seo/test', {
        testPath: simPath,
        targetUrls: seo.testingFactor?.targetUrls || ['/', '/resume'],
      })
      setReport(data)
      message.success(
        `Diagnostics complete: ${data.summary.passed}/${data.summary.total} checks passed (${data.summary.score}%)`,
      )
    } catch {
      message.error('Diagnostics run failed')
    } finally {
      setTesting(false)
    }
  }

  function updateRule(idx: number, patch: Partial<SeoRuleGroup>) {
    const next = [...(seo.robotsRules || [])]
    next[idx] = { ...next[idx], ...patch }
    setSeo((s) => ({ ...s, robotsRules: next }))
  }

  function addRule() {
    setSeo((s) => ({
      ...s,
      robotsRules: [
        ...(s.robotsRules || []),
        { userAgent: 'Googlebot', allow: ['/'], disallow: ['/admin'] },
      ],
    }))
  }

  function removeRule(idx: number) {
    setSeo((s) => ({
      ...s,
      robotsRules: (s.robotsRules || []).filter((_, i) => i !== idx),
    }))
  }

  function updateExtraUrl(idx: number, patch: Partial<SeoCustomSitemapUrl>) {
    const next = [...(seo.sitemapExtraUrls || [])]
    next[idx] = { ...next[idx], ...patch }
    setSeo((s) => ({ ...s, sitemapExtraUrls: next }))
  }

  function addExtraUrl() {
    setSeo((s) => ({
      ...s,
      sitemapExtraUrls: [
        ...(s.sitemapExtraUrls || []),
        { path: '/custom-page', changeFrequency: 'monthly', priority: 0.7 },
      ],
    }))
  }

  function removeExtraUrl(idx: number) {
    setSeo((s) => ({
      ...s,
      sitemapExtraUrls: (s.sitemapExtraUrls || []).filter((_, i) => i !== idx),
    }))
  }

  const tabs = [
    {
      key: 'robots',
      label: 'robots.txt Builder',
      children: (
        <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
          <div className="space-y-4">
            <Card size="small" title="Global Crawler Settings">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Typography.Text strong>Allow Search Engine Indexing</Typography.Text>
                    <Typography.Paragraph type="secondary" style={{ margin: 0, fontSize: 12 }}>
                      Disable only in staging to disallow `/` globally.
                    </Typography.Paragraph>
                  </div>
                  <Switch
                    checked={seo.robotsEnabled !== false}
                    onChange={(v) => setSeo((s) => ({ ...s, robotsEnabled: v }))}
                  />
                </div>

                <div>
                  <Typography.Text strong style={{ fontSize: 12 }}>
                    Canonical Base URL
                  </Typography.Text>
                  <Input
                    value={seo.canonicalBaseUrl}
                    onChange={(e) => setSeo((s) => ({ ...s, canonicalBaseUrl: e.target.value }))}
                    placeholder={baseUrl}
                    className="mt-1"
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Button size="small" onClick={() => setSeo((s) => ({ ...s, canonicalBaseUrl: '' }))}>
                      Detect automatically
                    </Button>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      Current saved URL · {baseUrl}
                    </Typography.Text>
                  </div>
                  <Typography.Paragraph type="secondary" style={{ margin: '6px 0 0', fontSize: 12 }}>
                    Leave blank to use the deployment URL. Saving updates the robots and sitemap outputs.
                  </Typography.Paragraph>
                </div>

                <div className="flex flex-wrap gap-6">
                  <label className="flex items-center gap-2 text-xs">
                    <Switch
                      size="small"
                      checked={seo.robotsIncludeSitemap !== false}
                      onChange={(v) => setSeo((s) => ({ ...s, robotsIncludeSitemap: v }))}
                    />
                    <span>Reference `/sitemap.xml`</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs">
                    <Switch
                      size="small"
                      checked={Boolean(seo.robotsIncludeYmlSitemap)}
                      onChange={(v) => setSeo((s) => ({ ...s, robotsIncludeYmlSitemap: v }))}
                    />
                    <span>Reference `/sitemap.yml`</span>
                  </label>
                </div>
              </div>
            </Card>

            <Card
              size="small"
              title="Crawler Rule Groups"
              extra={
                <Button size="small" icon={<PlusOutlined />} onClick={addRule}>
                  Add User-Agent
                </Button>
              }
            >
              <div className="space-y-3">
                {(seo.robotsRules || []).map((rule, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Space.Compact style={{ maxWidth: 260 }}>
                        <Input value="User-Agent" readOnly style={{ width: 105 }} />
                        <Input
                          value={rule.userAgent}
                          onChange={(e) => updateRule(idx, { userAgent: e.target.value })}
                          placeholder="*"
                        />
                      </Space.Compact>
                      <Space>
                        <Space.Compact>
                          <Input value="Delay (s)" readOnly style={{ width: 95 }} />
                          <InputNumber
                            min={0}
                            max={60}
                            value={rule.crawlDelay}
                            onChange={(v) => updateRule(idx, { crawlDelay: v ?? undefined })}
                          />
                        </Space.Compact>
                        <Button
                          danger
                          size="small"
                          icon={<DeleteOutlined />}
                          onClick={() => removeRule(idx)}
                          disabled={(seo.robotsRules || []).length <= 1}
                        />
                      </Space>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <Typography.Text style={{ fontSize: 12 }}>Allow Paths</Typography.Text>
                        <Select
                          mode="tags"
                          value={rule.allow}
                          onChange={(val) => updateRule(idx, { allow: val })}
                          placeholder="/, /novels"
                          style={{ width: '100%', marginTop: 4 }}
                        />
                      </div>
                      <div>
                        <Typography.Text style={{ fontSize: 12 }}>Disallow Paths</Typography.Text>
                        <Select
                          mode="tags"
                          value={rule.disallow}
                          onChange={(val) => updateRule(idx, { disallow: val })}
                          placeholder="/admin, /api"
                          style={{ width: '100%', marginTop: 4 }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card
            size="small"
            title="Live /robots.txt Output"
            extra={
              <Space>
                <Button
                  size="small"
                  icon={<CopyOutlined />}
                  onClick={() => {
                    navigator.clipboard.writeText(robotsPreview)
                    message.success('Copied robots.txt content')
                  }}
                >
                  Copy
                </Button>
                <Button size="small" icon={<ExportOutlined />} href="/robots.txt" target="_blank">
                  Open
                </Button>
              </Space>
            }
          >
            <pre className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
              {robotsPreview || 'Save to refresh preview...'}
            </pre>
          </Card>
        </div>
      ),
    },
    {
      key: 'sitemap',
      label: 'sitemap.xml & sitemap.yml',
      children: (
        <div className="space-y-4">
          <div className="grid gap-5 lg:grid-cols-2">
            <Card size="small" title="Dynamic Route Sources">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Typography.Text strong>Enable Sitemap Generation</Typography.Text>
                  <Switch
                    checked={seo.sitemapEnabled !== false}
                    onChange={(v) => setSeo((s) => ({ ...s, sitemapEnabled: v }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--line)] text-xs">
                  <label className="flex items-center gap-2">
                    <Switch
                      size="small"
                      checked={seo.sitemapIncludeHome !== false}
                      onChange={(v) => setSeo((s) => ({ ...s, sitemapIncludeHome: v }))}
                    />
                    <span>Portfolio Home (`/`)</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <Switch
                      size="small"
                      checked={seo.sitemapIncludeResume !== false}
                      onChange={(v) => setSeo((s) => ({ ...s, sitemapIncludeResume: v }))}
                    />
                    <span>Live Resume (`/resume`)</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <Switch
                      size="small"
                      checked={seo.sitemapIncludeProjects !== false}
                      onChange={(v) => setSeo((s) => ({ ...s, sitemapIncludeProjects: v }))}
                    />
                    <span>Case Studies (`/projects/[id]`)</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <Switch
                      size="small"
                      checked={seo.sitemapIncludeNovels !== false}
                      onChange={(v) => setSeo((s) => ({ ...s, sitemapIncludeNovels: v }))}
                    />
                    <span>Novels (`/novels/[id]`)</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <Switch
                      size="small"
                      checked={seo.sitemapIncludeNotes !== false}
                      onChange={(v) => setSeo((s) => ({ ...s, sitemapIncludeNotes: v }))}
                    />
                    <span>Tech Notes (`/notes/[id]`)</span>
                  </label>
                </div>

                <div>
                  <Typography.Text style={{ fontSize: 12 }}>
                    Excluded Paths (never indexed in XML/YAML)
                  </Typography.Text>
                  <Select
                    mode="tags"
                    value={seo.sitemapExcludedPaths}
                    onChange={(val) => setSeo((s) => ({ ...s, sitemapExcludedPaths: val }))}
                    placeholder="/draft-route"
                    style={{ width: '100%', marginTop: 4 }}
                  />
                </div>
              </div>
            </Card>

            <Card
              size="small"
              title="Custom Extra Sitemap URLs"
              extra={
                <Button size="small" icon={<PlusOutlined />} onClick={addExtraUrl}>
                  Add URL
                </Button>
              }
            >
              <div className="space-y-2.5">
                {(seo.sitemapExtraUrls || []).length === 0 ? (
                  <Typography.Text type="secondary" className="text-xs">
                    No custom extra URLs added. Auto-discovered routes are already included.
                  </Typography.Text>
                ) : (
                  (seo.sitemapExtraUrls || []).map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-[1.5fr_1fr_.7fr_auto] gap-2 items-center"
                    >
                      <Input
                        value={item.path}
                        onChange={(e) => updateExtraUrl(idx, { path: e.target.value })}
                        placeholder="/custom-route"
                      />
                      <Select
                        value={item.changeFrequency}
                        onChange={(val) => updateExtraUrl(idx, { changeFrequency: val })}
                        options={[
                          { label: 'weekly', value: 'weekly' },
                          { label: 'monthly', value: 'monthly' },
                          { label: 'daily', value: 'daily' },
                          { label: 'yearly', value: 'yearly' },
                        ]}
                      />
                      <InputNumber
                        min={0.1}
                        max={1}
                        step={0.1}
                        value={item.priority}
                        onChange={(val) => updateExtraUrl(idx, { priority: val ?? 0.6 })}
                        style={{ width: '100%' }}
                      />
                      <Button
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={() => removeExtraUrl(idx)}
                      />
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
            <Card
              size="small"
              title={`Indexed URLs (${sitemapEntries.length})`}
              extra={
                <Space>
                  <Button size="small" icon={<ExportOutlined />} href="/sitemap.xml" target="_blank">
                    sitemap.xml
                  </Button>
                  <Button size="small" icon={<ExportOutlined />} href="/sitemap.yml" target="_blank">
                    sitemap.yml
                  </Button>
                </Space>
              }
            >
              <Table
                size="small"
                rowKey="url"
                pagination={{ pageSize: 6 }}
                dataSource={sitemapEntries}
                columns={[
                  {
                    title: 'URL',
                    dataIndex: 'url',
                    render: (u: string) => <span className="font-mono text-xs">{u}</span>,
                  },
                  {
                    title: 'Freq',
                    dataIndex: 'changeFrequency',
                    render: (f: string) => <Tag>{f}</Tag>,
                  },
                  {
                    title: 'Priority',
                    dataIndex: 'priority',
                    render: (p: number) => <Tag color="cyan">{p.toFixed(2)}</Tag>,
                  },
                ]}
              />
            </Card>

            <Card
              size="small"
              title="Live /sitemap.yml Preview"
              extra={
                <Button
                  size="small"
                  icon={<CopyOutlined />}
                  onClick={() => {
                    navigator.clipboard.writeText(sitemapYamlPreview)
                    message.success('Copied sitemap.yml content')
                  }}
                >
                  Copy YAML
                </Button>
              }
            >
              <pre className="max-h-72 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-xs font-mono overflow-auto whitespace-pre">
                {sitemapYamlPreview || 'Save to refresh YAML preview...'}
              </pre>
            </Card>
          </div>
        </div>
      ),
    },
    {
      key: 'testing',
      label: 'Testing Factor & Diagnostics',
      children: (
        <div className="space-y-4">
          <Card size="small" title="Live Testing Factor Controls">
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <Typography.Text strong style={{ fontSize: 12 }}>
                  Routes to Probe Live (status, &lt;title&gt;, &lt;h1&gt;, latency)
                </Typography.Text>
                <Select
                  mode="tags"
                  value={seo.testingFactor?.targetUrls || []}
                  onChange={(val) =>
                    setSeo((s) => ({
                      ...s,
                      testingFactor: { ...s.testingFactor, targetUrls: val },
                    }))
                  }
                  placeholder="/, /resume, /projects/proj-cctv"
                  style={{ width: '100%', marginTop: 6 }}
                />
              </div>

              <div>
                <Typography.Text strong style={{ fontSize: 12 }}>
                  Robots Rule Simulator Path (test Allow vs Disallow)
                </Typography.Text>
                <div className="flex gap-2 mt-1.5">
                  <Input
                    value={simPath}
                    onChange={(e) => setSimPath(e.target.value)}
                    placeholder="/admin/login or /projects/proj-cctv"
                  />
                  <Button
                    type="primary"
                    icon={<ExperimentOutlined />}
                    loading={testing}
                    onClick={runDiagnostics}
                    style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
                  >
                    Run Live Diagnostics
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {report && (
            <>
              <div className="grid gap-4 sm:grid-cols-4">
                <Card size="small">
                  <Typography.Text type="secondary" className="text-xs">
                    HEALTH SCORE
                  </Typography.Text>
                  <div className="text-2xl font-black text-[var(--accent)] mt-1">
                    {report.summary.score}%
                  </div>
                </Card>
                <Card size="small">
                  <Typography.Text type="secondary" className="text-xs">
                    PASSED CHECKS
                  </Typography.Text>
                  <div className="text-2xl font-black text-emerald-500 mt-1">
                    {report.summary.passed} / {report.summary.total}
                  </div>
                </Card>
                <Card size="small">
                  <Typography.Text type="secondary" className="text-xs">
                    WARNINGS / FAILS
                  </Typography.Text>
                  <div className="text-2xl font-black mt-1">
                    {report.summary.warnings} / {report.summary.failed}
                  </div>
                </Card>
                <Card size="small">
                  <Typography.Text type="secondary" className="text-xs">
                    ROBOTS SIM ({report.pathSimulation.path})
                  </Typography.Text>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Tag color={report.pathSimulation.allowed ? 'green' : 'red'}>
                      {report.pathSimulation.allowed ? 'ALLOWED' : 'BLOCKED'}
                    </Tag>
                    <span className="text-[11px] font-mono text-[var(--muted)] truncate">
                      {report.pathSimulation.matchedRule}
                    </span>
                  </div>
                </Card>
              </div>

              <Card size="small" title={`Diagnostic Checks (${new Date(report.ranAt).toLocaleTimeString()})`}>
                <Table
                  size="small"
                  rowKey="id"
                  pagination={false}
                  scroll={{ x: 640 }}
                  dataSource={report.checks}
                  columns={[
                    {
                      title: 'Category',
                      dataIndex: 'category',
                      render: (c: string) => <Tag color="blue">{c}</Tag>,
                    },
                    { title: 'Check', dataIndex: 'name' },
                    {
                      title: 'Target',
                      dataIndex: 'target',
                      render: (t: string) => <span className="font-mono text-xs">{t}</span>,
                    },
                    {
                      title: 'Result',
                      dataIndex: 'status',
                      render: (st: DiagnosticCheck['status']) =>
                        st === 'pass' ? (
                          <Tag icon={<CheckCircleOutlined />} color="success">
                            PASS
                          </Tag>
                        ) : st === 'warn' ? (
                          <Tag icon={<WarningOutlined />} color="warning">
                            WARN
                          </Tag>
                        ) : (
                          <Tag icon={<CloseCircleOutlined />} color="error">
                            FAIL
                          </Tag>
                        ),
                    },
                    {
                      title: 'Latency',
                      dataIndex: 'latencyMs',
                      render: (ms: number) => <span className="font-mono text-xs">{ms} ms</span>,
                    },
                    { title: 'Details', dataIndex: 'detail' },
                  ]}
                />
              </Card>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>
            <GlobalOutlined style={{ color: 'var(--accent)', marginRight: 8 }} />
            SEO, Sitemaps &amp; Testing Factor
          </Typography.Title>
          <Typography.Text type="secondary">
            Manage dynamic `/robots.txt`, `/sitemap.xml`, `/sitemap.yml`, and run live endpoint diagnostics.
          </Typography.Text>
        </div>

        <Space wrap>
          <Button icon={<ExportOutlined />} href="/robots.txt" target="_blank" rel="noopener noreferrer">
            Open robots.txt
          </Button>
          <Button icon={<ExportOutlined />} href="/sitemap.xml" target="_blank" rel="noopener noreferrer">
            Open sitemap.xml
          </Button>
          <Button icon={<ExportOutlined />} href="/sitemap.yml" target="_blank" rel="noopener noreferrer">
            Open sitemap.yml
          </Button>
          <Button onClick={load} loading={loading} title="Refresh previews from saved SEO rules">
            Refresh saved previews
          </Button>
          <Button
            icon={<ExperimentOutlined />}
            loading={testing}
            onClick={runDiagnostics}
          >
            Run Tests
          </Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            onClick={handleSave}
            style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
          >
            Save SEO Rules
          </Button>
        </Space>
      </div>

      <Card loading={loading}>
        <Tabs items={tabs} />
      </Card>
    </div>
  )
}
