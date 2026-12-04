'use client'

import { useEffect, useState, ReactElement } from 'react'
import { Button, Card, Empty, Popconfirm, Space, Tag, Typography, App } from 'antd'
import {
  CheckOutlined,
  DeleteOutlined,
  MailOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { adminClient } from '@/lib/adminClient'
import { useAppSelector } from '@/store/hooks'
import type { ContactMessage } from '@/types/content'

export default function AdminMessagesPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const { message } = App.useApp()
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const { data } = await adminClient(token).get<{ messages: ContactMessage[] }>(
        '/api/admin/messages',
      )
      setMessages(data.messages || [])
    } catch {
      message.error('Could not load messages')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [token])

  async function toggleRead(item: ContactMessage) {
    try {
      const { data } = await adminClient(token).patch<{ messages: ContactMessage[] }>(
        `/api/admin/messages/${item.id}`,
        { read: !item.read },
      )
      setMessages(data.messages || [])
    } catch {
      message.error('Update failed')
    }
  }

  async function remove(id: string) {
    try {
      const { data } = await adminClient(token).delete<{ messages: ContactMessage[] }>(
        `/api/admin/messages/${id}`,
      )
      setMessages(data.messages || [])
      message.success('Message deleted')
    } catch {
      message.error('Delete failed')
    }
  }

  const unread = messages.filter((m) => !m.read).length

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <Typography.Title level={2} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <MailOutlined style={{ color: 'var(--accent)' }} />
            <span>Transmission Inbox</span>
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            Encrypted inquiries submitted from the public Contact section.
          </Typography.Paragraph>
        </div>
        <Space>
          <Tag color={unread > 0 ? 'volcano' : 'default'}>{unread} Unread</Tag>
          <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>
            Refresh
          </Button>
        </Space>
      </div>

      {messages.length === 0 && !loading ? (
        <Card className="shadow-sm">
          <Empty description="No visitor messages yet" />
        </Card>
      ) : (
        <div className="space-y-4">
          {messages.map((item) => (
            <Card
              key={item.id}
              loading={loading}
              className={`shadow-sm border ${
                !item.read ? 'border-[var(--accent)]' : 'border-[var(--line)]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Typography.Text strong style={{ fontSize: 15 }}>
                      {item.subject || 'Portfolio Inquiry'}
                    </Typography.Text>
                    {!item.read ? <Tag color="red">New</Tag> : <Tag>Read</Tag>}
                  </div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    From <strong>{item.name}</strong> ({item.email}) ·{' '}
                    {new Date(item.createdAt).toLocaleString()}
                  </Typography.Text>
                </div>

                <Space className="shrink-0">
                  <Button
                    size="small"
                    icon={<CheckOutlined />}
                    onClick={() => toggleRead(item)}
                  >
                    {item.read ? 'Mark Unread' : 'Mark Read'}
                  </Button>
                  <Popconfirm
                    title="Delete this message?"
                    onConfirm={() => remove(item.id)}
                    okText="Yes"
                    cancelText="No"
                  >
                    <Button size="small" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </Space>
              </div>

              <div className="p-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm whitespace-pre-wrap text-[var(--text)]">
                {item.message}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
