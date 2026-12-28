'use client'

import { useState, useEffect, ReactElement, ReactNode } from 'react'
import { Layout, Menu, Button, Typography, Space, Drawer, Spin, Badge, Tag, Popconfirm, Empty, App } from 'antd'
import type { MenuProps } from 'antd'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import axios from 'axios'
import {
  EyeOutlined,
  LogoutOutlined,
  MenuOutlined,
  DashboardOutlined,
  BarChartOutlined,
  UserOutlined,
  TrophyOutlined,
  AppstoreOutlined,
  HistoryOutlined,
  ProjectOutlined,
  VideoCameraOutlined,
  FilePdfOutlined,
  BookOutlined,
  LayoutOutlined,
  MailOutlined,
  PictureOutlined,
  RollbackOutlined,
  GlobalOutlined,
  FileTextOutlined,
} from '@ant-design/icons'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { logout, setCredentials } from '@/store/features/authSlice'
import { setContent } from '@/store/features/contentSlice'
import { adminClient } from '@/lib/adminClient'
import ThemeToggle from '@/components/ThemeToggle'
import CodeBracketsIcon from '@/components/CodeBracketsIcon'
import { PublicContent } from '@/types/content'

const { Header, Sider, Content } = Layout
type MenuItem = Required<MenuProps>['items'][number]

interface RevisionMeta {
  id: string
  collection: string
  savedAt: string
  summary: string
}

export default function AdminShell({ children }: { children: ReactNode }): ReactElement {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [revisions, setRevisions] = useState<RevisionMeta[]>([])
  const [restoringId, setRestoringId] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const [checking, setChecking] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)
  const { message } = App.useApp()

  const pathname = usePathname()
  const router = useRouter()
  const dispatch = useAppDispatch()
  const token = useAppSelector((s) => s.auth.token)
  const hydrated = useAppSelector((s) => s.auth.hydrated)
  const profile = useAppSelector((s) => s.content.profile)
  const isNight = useAppSelector((s) => s.theme.mode === 'night')
  const targetSiteUrl = profile?.siteUrl || '/'

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024)
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    let active = true

    async function verifyAndLoad() {
      try {
        if (!token) {
          const { data } = await axios.get<{ authenticated: boolean; username?: string }>(
            '/api/auth/me',
          )
          if (!data.authenticated) {
            router.replace('/admin/login')
            return
          }
          dispatch(setCredentials({ token: 'cookie-session', username: data.username || 'admin' }))
        }
        const { data } = await adminClient(token).get<
          PublicContent & { unreadMessages?: number }
        >('/api/admin/content')
        if (!active) return
        dispatch(setContent(data))
        setUnreadCount(data.unreadMessages || 0)
        setChecking(false)
        adminClient(token)
          .get<{ revisions?: RevisionMeta[] }>('/api/admin/revisions')
          .then((r) => {
            if (active) setRevisions(r.data.revisions || [])
          })
          .catch(() => {})
      } catch {
        if (!active) return
        dispatch(logout())
        router.replace('/admin/login')
      }
    }

    verifyAndLoad()
    return () => {
      active = false
    }
  }, [hydrated, token, dispatch, router])

  async function loadRevisions() {
    try {
      const { data } = await adminClient(token).get<{ revisions?: RevisionMeta[] }>(
        '/api/admin/revisions',
      )
      setRevisions(data.revisions || [])
    } catch {
      // Ignore
    }
  }

  async function handleRestoreSnapshot(id: string) {
    setRestoringId(id)
    try {
      const res = await adminClient(token).post<{
        ok: boolean
        restoredCollection: string
        revisions: RevisionMeta[]
      }>('/api/admin/revisions', { id })
      setRevisions(res.data.revisions || [])
      const refreshed = await adminClient(token).get<PublicContent & { unreadMessages?: number }>(
        '/api/admin/content',
      )
      dispatch(setContent(refreshed.data))
      message.success(`Restored "${res.data.restoredCollection}" snapshot!`)
      setHistoryOpen(false)
      router.refresh()
    } catch {
      message.error('Could not restore snapshot')
    } finally {
      setRestoringId(null)
    }
  }

  const items: MenuItem[] = [
    { key: '/admin', icon: <DashboardOutlined />, label: <Link href="/admin">Dashboard</Link> },
    { key: '/admin/analytics', icon: <BarChartOutlined />, label: <Link href="/admin/analytics">Analytics Report</Link> },
    {
      key: '/admin/profile',
      icon: <UserOutlined />,
      label: <Link href="/admin/profile">Profile & Theme</Link>,
    },
    {
      key: '/admin/sections',
      icon: <LayoutOutlined />,
      label: <Link href="/admin/sections">Sections & Labels</Link>,
    },
    {
      key: '/admin/seo',
      icon: <GlobalOutlined />,
      label: <Link href="/admin/seo">SEO & Testing</Link>,
    },
    {
      key: '/admin/achievements',
      icon: <TrophyOutlined />,
      label: <Link href="/admin/achievements">Achievements</Link>,
    },
    { key: '/admin/skills', icon: <AppstoreOutlined />, label: <Link href="/admin/skills">Skills</Link> },
    {
      key: '/admin/experience',
      icon: <HistoryOutlined />,
      label: <Link href="/admin/experience">Experience</Link>,
    },
    {
      key: '/admin/projects',
      icon: <ProjectOutlined />,
      label: <Link href="/admin/projects">Projects</Link>,
    },
    {
      key: '/admin/anime',
      icon: <VideoCameraOutlined />,
      label: <Link href="/admin/anime">Anime List</Link>,
    },
    { key: '/admin/novels', icon: <BookOutlined />, label: <Link href="/admin/novels">Novel Codex</Link> },
    { key: '/admin/notes', icon: <FileTextOutlined />, label: <Link href="/admin/notes">Tech Notes</Link> },
    { key: '/admin/resume', icon: <FilePdfOutlined />, label: <Link href="/admin/resume">Resume PDF</Link> },
    {
      key: '/admin/media',
      icon: <PictureOutlined />,
      label: <Link href="/admin/media">Media Library</Link>,
    },
    {
      key: '/admin/messages',
      icon: <MailOutlined />,
      label: (
        <Link href="/admin/messages" className="flex items-center justify-between pr-2">
          <span>Messages</span>
          {unreadCount > 0 && <Badge count={unreadCount} size="small" />}
        </Link>
      ),
    },
  ]

  if (checking) {
    return (
      <div className="admin-console min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <Layout className="admin-console" style={{ minHeight: '100vh' }}>
      {!isMobile && (
        <Sider
          theme={isNight ? 'dark' : 'light'}
          className="admin-console__sider"
          width={250}
          style={{
            overflowY: 'auto',
            height: '100vh',
            position: 'sticky',
            top: 0,
            left: 0,
            zIndex: 100,
            boxShadow: '2px 0 8px color-mix(in srgb, var(--manga-panel-shadow) 22%, transparent)',
          }}
        >
          <div className="admin-console__brand px-5 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="admin-console__brand-mark" aria-hidden="true"><CodeBracketsIcon size={18} /></div>
              <div className="flex flex-col">
                <Typography.Text className="admin-console__brand-title">
                  {profile?.name ? `${profile.name.split(' ')[0]} ADMIN` : 'HMS DEV ADMIN'}
                </Typography.Text>
                <Typography.Text className="admin-console__brand-caption">
                  // CONTROL CONSOLE
                </Typography.Text>
              </div>
            </div>
          </div>
          <div className="py-2">
            <Menu theme={isNight ? 'dark' : 'light'} mode="inline" selectedKeys={[pathname]} items={items} />
          </div>
        </Sider>
      )}

      <Drawer
        title={
          <div className="flex items-center gap-3">
            <div className="admin-console__brand-mark" aria-hidden="true"><CodeBracketsIcon size={18} /></div>
            <div className="admin-console__drawer-title flex flex-col">
              <span className="admin-console__brand-title">
                {profile?.name ? `${profile.name.split(' ')[0]} ADMIN` : 'HMS DEV ADMIN'}
              </span>
              <span className="admin-console__brand-caption">
                // MOBILE NAVIGATION
              </span>
            </div>
          </div>
        }
        placement="left"
        onClose={() => setMobileOpen(false)}
        open={mobileOpen}
        className="admin-console__drawer"
        styles={{
          body: { padding: '8px 0' },
        }}
      >
        <Menu
          theme={isNight ? 'dark' : 'light'}
          mode="inline"
          selectedKeys={[pathname]}
          items={items}
          onClick={() => setMobileOpen(false)}
        />
      </Drawer>

      <Layout className="admin-console__workspace min-w-0">
        <Header
          className="admin-console__header flex items-center justify-between px-3 sm:px-6"
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 99,
            background: 'var(--surface-glass)',
            backdropFilter: 'blur(16px)',
            borderBottom: '1px solid var(--line)',
            height: '64px',
          }}
        >
          <Space>
            {isMobile && (
              <Button
                icon={<MenuOutlined />}
                onClick={() => setMobileOpen(true)}
                aria-label="Open sidebar menu"
              />
            )}

            <Button
              type="primary"
              icon={<EyeOutlined />}
              onClick={() => {
                if (targetSiteUrl.startsWith('http')) {
                  window.open(targetSiteUrl, '_blank')
                } else {
                  router.push(targetSiteUrl)
                }
              }}
              style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
            >
              <span className="hidden xs:inline sm:inline">View Site</span>
            </Button>
          </Space>

          <div className="flex items-center gap-2 sm:gap-3">
            <Badge count={revisions.length} size="small" overflowCount={5}>
              <Button
                icon={<HistoryOutlined />}
                onClick={() => {
                  setHistoryOpen(true)
                  loadRevisions()
                }}
              >
                <span className="hidden sm:inline">History</span>
              </Button>
            </Badge>
            <ThemeToggle />
            <Button
              icon={<LogoutOutlined />}
              onClick={async () => {
                await axios.post('/api/auth/logout').catch(() => {})
                dispatch(logout())
                router.replace('/admin/login')
              }}
            >
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </Header>

        <Content
          className="admin-console__content p-3 sm:p-6 md:p-8 overflow-x-hidden"
          style={{ minHeight: 'calc(100vh - 64px)' }}
        >
          {children}
        </Content>
      </Layout>

      <Drawer
        title="Edit History & 1-Click Rollback"
        placement="right"
        size={380}
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
      >
        <Typography.Paragraph type="secondary" className="text-xs">
          The last 5 AES-256-GCM snapshots are recorded automatically whenever portfolio content changes.
        </Typography.Paragraph>
        {revisions.length === 0 ? (
          <Empty description="No snapshots saved yet. Edit and save any collection to record history." />
        ) : (
          <div className="space-y-3">
            {revisions.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <Tag color="cyan">{rev.collection.toUpperCase()}</Tag>
                  <span className="font-mono text-[11px] text-[var(--muted)]">
                    {new Date(rev.savedAt).toLocaleString()}
                  </span>
                </div>
                <div className="text-xs font-medium text-[var(--text)]">{rev.summary}</div>
                <Popconfirm
                  title={`Restore "${rev.collection}" to this snapshot?`}
                  onConfirm={() => handleRestoreSnapshot(rev.id)}
                  okText="Restore"
                >
                  <Button
                    size="small"
                    type="primary"
                    icon={<RollbackOutlined />}
                    loading={restoringId === rev.id}
                    block
                  >
                    1-Click Restore
                  </Button>
                </Popconfirm>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </Layout>
  )
}
