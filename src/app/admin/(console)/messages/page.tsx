'use client'

import { useEffect, useState, ReactElement } from 'react'
import { Button, Card, Empty, Popconfirm, Space, Tag, Typography, App } from 'antd'
import {
  CheckOutlined,
  DeleteOutlined,
  MailOutlined,
  ReloadOutlined,
  StopOutlined,
} from '@ant-design/icons'
import { adminClient } from '@/lib/adminClient'
import { useAppSelector } from '@/store/hooks'
import type { ContactMessage } from '@/types/content'

function FollowUpEditor({ item, onSave }: {
  item: ContactMessage
  onSave: (id: string, date: string, note: string) => Promise<boolean>
}) {
  const [date, setDate] = useState(item.followUpAt || '')
  const [note, setNote] = useState(item.followUpNote || '')
  const [saved, setSaved] = useState(false)
  return (
    <div className="mt-3 flex flex-wrap items-end gap-2 border-t border-[var(--line)] pt-3">
      <label className="text-xs">Follow-up date
        <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setSaved(false) }}
          className="mt-1 block rounded border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--text)]" />
      </label>
      <label className="min-w-0 flex-1 text-xs">Private reminder
        <input value={note} maxLength={500} onChange={(e) => { setNote(e.target.value); setSaved(false) }}
          className="mt-1 block w-full rounded border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--text)]" />
      </label>
      <Button size="small" onClick={async () => { setSaved(await onSave(item.id, date, note)) }}>
        {saved ? 'Saved' : 'Save reminder'}
      </Button>
    </div>
  )
}

export default function AdminMessagesPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const { message } = App.useApp()
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'new' | 'handled' | 'spam'>('all')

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

  async function setStatus(item: ContactMessage, status: 'new' | 'handled' | 'spam') {
    try {
      const { data } = await adminClient(token).patch<{ messages: ContactMessage[] }>(
        `/api/admin/messages/${item.id}`,
        { status },
      )
      setMessages(data.messages || [])
    } catch {
      message.error('Could not update message status')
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

  async function saveFollowUp(id: string, followUpAt: string, followUpNote: string) {
    try {
      const { data } = await adminClient(token).patch<{ messages: ContactMessage[] }>(
        `/api/admin/messages/${id}`, { followUpAt, followUpNote },
      )
      setMessages(data.messages || [])
      message.success('Reminder saved')
      return true
    } catch {
      message.error('Could not save reminder')
      return false
    }
  }

  const getStatus = (m: ContactMessage) => m.status || (m.read ? 'handled' : 'new')
  const unread = messages.filter((m) => getStatus(m) === 'new').length
  const filteredMessages = filter === 'all' ? messages : messages.filter((m) => getStatus(m) === filter)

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

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter messages">
        {(['all', 'new', 'handled', 'spam'] as const).map((status) => (
          <Button key={status} type={filter === status ? 'primary' : 'default'} onClick={() => setFilter(status)}>
            {status === 'all' ? `All (${messages.length})` : `${status[0].toUpperCase()}${status.slice(1)} (${messages.filter((m) => getStatus(m) === status).length})`}
          </Button>
        ))}
      </div>

      {filteredMessages.length === 0 && !loading ? (
        <Card className="shadow-sm">
          <Empty description={messages.length ? `No ${filter} messages` : 'No visitor messages yet'} />
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredMessages.map((item) => {
            const status = getStatus(item)
            return (
            <Card
              key={item.id}
              loading={loading}
              className={`shadow-sm border ${
                status === 'new' ? 'border-[var(--accent)]' : 'border-[var(--line)]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Typography.Text strong style={{ fontSize: 15 }}>
                      {item.subject || 'Portfolio Inquiry'}
                    </Typography.Text>
                    <Tag color={status === 'new' ? 'red' : status === 'spam' ? 'orange' : 'green'}>{status}</Tag>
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
                    onClick={() => setStatus(item, status === 'new' ? 'handled' : 'new')}
                  >
                    {status === 'new' ? 'Mark Handled' : 'Mark New'}
                  </Button>
                  <Button size="small" icon={<StopOutlined />} onClick={() => setStatus(item, status === 'spam' ? 'new' : 'spam')}>
                    {status === 'spam' ? 'Restore' : 'Spam'}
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
              <FollowUpEditor item={item} onSave={saveFollowUp} />
            </Card>
          )})}
        </div>
      )}
    </div>
  )
}
