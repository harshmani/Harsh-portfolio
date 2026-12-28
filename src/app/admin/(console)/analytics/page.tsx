'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { App, Button, Card, Select, Statistic, Table, Typography } from 'antd'
import { DownloadOutlined, ReloadOutlined } from '@ant-design/icons'
import { adminClient } from '@/lib/adminClient'
import { useAppSelector } from '@/store/hooks'
import type { AnalyticsData, ProjectItem } from '@/types/content'

export default function AnalyticsReportPage() {
  const token = useAppSelector((s) => s.auth.token)
  const { message } = App.useApp()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [days, setDays] = useState(14)
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [report, content] = await Promise.all([
        adminClient(token).get<AnalyticsData>('/api/admin/analytics'),
        adminClient(token).get<{ projects: ProjectItem[] }>('/api/admin/content'),
      ])
      setData(report.data)
      setProjects(content.data.projects || [])
    } catch {
      message.error('Could not load the analytics report')
    } finally {
      setLoading(false)
    }
  }, [token, message])

  useEffect(() => { void refresh() }, [refresh])

  const daily = useMemo(() => {
    const now = new Date()
    return Array.from({ length: days }, (_, index) => {
      const date = new Date(now)
      date.setUTCDate(date.getUTCDate() - (days - 1 - index))
      const key = date.toISOString().slice(0, 10)
      return { date: key, views: data?.dailyViews?.[key] || 0 }
    })
  }, [days, data])
  const peak = Math.max(1, ...daily.map((day) => day.views))
  const projectRows = Object.entries(data?.projectClicks || {})
    .map(([id, count]) => ({ id, title: projects.find((p) => p.id === id)?.title || id, count }))
    .sort((a, b) => b.count - a.count)

  function downloadCsv() {
    const rows = [
      ['Date (UTC)', 'Homepage views'],
      ...daily.map((day) => [day.date, String(day.views)]),
    ]
    const blob = new Blob([rows.map((row) => row.join(',')).join('\n') + '\n'], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `portfolio-traffic-${days}-days.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const stats = [
    ['Homepage views', data?.pageViews || 0],
    ['Case study views', data?.projectDetailViews || 0],
    ['Résumé downloads', data?.resumeDownloads || 0],
    ['Contact submissions', data?.contactSubmissions || 0],
    ['Project opens', projectRows.reduce((sum, row) => sum + row.count, 0)],
    ['Novel opens', Object.values(data?.novelReads || {}).reduce((sum, count) => sum + count, 0)],
  ] as const

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>Analytics Report</Typography.Title>
          <Typography.Text type="secondary">Portfolio traffic and engagement</Typography.Text>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button icon={<ReloadOutlined />} loading={loading} onClick={() => void refresh()}>Refresh</Button>
          <Button icon={<DownloadOutlined />} disabled={!data} onClick={downloadCsv}>Export traffic CSV</Button>
        </div>
      </div>
      <Card title="All time overview" loading={loading}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {stats.map(([label, count]) => <Statistic key={label} title={label} value={count} />)}
        </div>
      </Card>
      <Card title="Daily homepage views" extra={
        <Select value={days} onChange={setDays} options={[7, 14, 30].map((n) => ({ value: n, label: `Last ${n} days` }))} />
      }>
        <Typography.Paragraph type="secondary">
          Dates use UTC. Each browser session counts one homepage view. Selected period total
          {' '}{daily.reduce((sum, day) => sum + day.views, 0).toLocaleString()}.
        </Typography.Paragraph>
        <div className="flex h-44 items-end gap-1 sm:gap-2" role="img" aria-label="Daily homepage views, detailed in the table below">
          {daily.map((day) => (
            <div key={day.date} className="flex h-full min-w-0 flex-1 flex-col justify-end" title={`${day.date} · ${day.views} views`}>
              <div className="rounded-t-sm bg-[var(--accent)]" style={{ height: `${Math.max(1, day.views / peak * 100)}%` }} />
            </div>
          ))}
        </div>
        <Table className="mt-4" size="small" rowKey="date" dataSource={[...daily].reverse()}
          pagination={{ pageSize: 7, showSizeChanger: false }}
          columns={[{ title: 'Date (UTC)', dataIndex: 'date' }, { title: 'Views', dataIndex: 'views' }]} />
      </Card>
      <Card title="Traffic sources · all time">
        <div className="grid grid-cols-3 gap-3">
          {(['search', 'referral', 'direct'] as const).map((source) => (
            <Statistic key={source} title={source[0].toUpperCase() + source.slice(1)} value={data?.viewSources?.[source] || 0} />
          ))}
        </div>
        <Typography.Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
          Source counts are available for views recorded since source tracking was enabled.
        </Typography.Paragraph>
      </Card>
      <Card title="Project interactions · all time">
        <Table size="small" rowKey="id" dataSource={projectRows} pagination={{ pageSize: 10 }}
          columns={[{ title: 'Project', dataIndex: 'title' }, { title: 'Opens', dataIndex: 'count' }]} />
      </Card>
    </div>
  )
}
