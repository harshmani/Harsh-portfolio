'use client'

import { useEffect, useState, ReactElement } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { Button, Card, Form, Input, Typography, App } from 'antd'
import {
  ArrowLeftOutlined,
  LockOutlined,
  UserOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setCredentials } from '@/store/features/authSlice'
import ThemeToggle from '@/components/ThemeToggle'
import ThemeStudioPopover from '@/components/ThemeStudioPopover'

interface LoginFormValues {
  username: string
  password?: string
}

export default function AdminLoginPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (token) {
      router.replace('/admin')
      return
    }
    axios
      .get<{ authenticated: boolean; username?: string }>('/api/auth/me')
      .then((r) => {
        if (r.data.authenticated) {
          dispatch(setCredentials({ token: 'cookie-session', username: r.data.username || 'admin' }))
          router.replace('/admin')
        }
      })
      .catch(() => {})
  }, [token, dispatch, router])

  async function onFinish(values: LoginFormValues) {
    setLoading(true)
    try {
      const { data } = await axios.post<{ token: string; username: string }>(
        '/api/auth/login',
        values,
      )
      dispatch(setCredentials(data))
      message.success('Welcome back.')
      router.replace('/admin')
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { error?: string } } }
      message.error(errorObj.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-console min-h-screen flex items-center justify-center px-4 py-12 bg-[var(--bg)] relative">
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] transition-colors no-underline"
        >
          <ArrowLeftOutlined />
          <span>Back to Portfolio</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeStudioPopover compact />
          <ThemeToggle />
        </div>
      </div>

      <Card
        className="ui-panel w-full max-w-md shadow-2xl border border-[var(--manga-panel-line)]"
        title={
          <div className="flex items-center gap-2">
            <SafetyCertificateOutlined style={{ color: 'var(--accent)' }} />
            <span>Director&apos;s Cut — Admin Console</span>
          </div>
        }
      >
        <Typography.Paragraph type="secondary" className="text-xs sm:text-sm">
          Single-operator login. All portfolio edits are encrypted at rest with AES-256-GCM.
        </Typography.Paragraph>
        <Form<LoginFormValues>
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ username: 'admin' }}
        >
          <Form.Item name="username" label="Username" rules={[{ required: true }]}>
            <Input prefix={<UserOutlined />} autoComplete="username" size="large" />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true }]}>
            <Input.Password prefix={<LockOutlined />} autoComplete="current-password" size="large" />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            size="large"
            block
            style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
          >
            Sign in
          </Button>
        </Form>
      </Card>
    </div>
  )
}
