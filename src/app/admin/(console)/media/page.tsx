'use client'

import { useEffect, useState, ReactElement } from 'react'
import { Button, Card, Empty, Popconfirm, Space, Typography, Upload, App } from 'antd'
import type { UploadProps } from 'antd'
import {
  CopyOutlined,
  DeleteOutlined,
  PictureOutlined,
  ReloadOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import { useAppSelector } from '@/store/hooks'
import { adminClient } from '@/lib/adminClient'

type CustomRequestOption = Parameters<NonNullable<UploadProps['customRequest']>>[0]

interface MediaFile {
  filename: string
  url: string
  size: number
  updatedAt: string
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
}

export default function AdminMediaPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const { message } = App.useApp()
  const [files, setFiles] = useState<MediaFile[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const { data } = await adminClient(token).get<{ files: MediaFile[] }>('/api/admin/media')
      setFiles(data.files || [])
    } catch {
      message.error('Could not load media library')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [token])

  async function remove(filename: string) {
    try {
      await adminClient(token).delete(`/api/admin/media?filename=${encodeURIComponent(filename)}`)
      message.success('Image deleted')
      await load()
    } catch {
      message.error('Could not delete image')
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <Typography.Title level={2} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <PictureOutlined style={{ color: 'var(--accent)' }} />
            <span>Media Library</span>
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            Upload, preview, copy URLs, or clean up portrait, project, and anime poster images.
          </Typography.Paragraph>
        </div>

        <Space wrap>
          <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>
            Refresh
          </Button>
          <Upload
            accept="image/*"
            showUploadList={false}
            customRequest={async (options: CustomRequestOption) => {
              const { file, onSuccess, onError } = options
              const body = new FormData()
              body.append('file', file as Blob)
              try {
                await adminClient(token).post('/api/admin/upload', body, {
                  headers: { 'Content-Type': 'multipart/form-data' },
                })
                message.success('Image uploaded')
                onSuccess?.('ok')
                await load()
              } catch (err) {
                message.error('Upload failed')
                onError?.(err as Error)
              }
            }}
          >
            <Button
              type="primary"
              icon={<UploadOutlined />}
              style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
            >
              Upload Image
            </Button>
          </Upload>
        </Space>
      </div>

      {files.length === 0 && !loading ? (
        <Card className="shadow-sm">
          <Empty description="No uploaded images yet. Upload portraits or project screenshots here or from their respective forms." />
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          {files.map((f) => (
            <Card
              key={f.filename}
              loading={loading}
              className="overflow-hidden shadow-sm"
              cover={
                <div className="aspect-[16/10] bg-[var(--surface)] overflow-hidden border-b border-[var(--line)]">
                  <img src={f.url} alt={f.filename} className="h-full w-full object-cover" />
                </div>
              }
              actions={[
                <Button
                  key="copy"
                  type="text"
                  size="small"
                  icon={<CopyOutlined />}
                  onClick={() => {
                    navigator.clipboard.writeText(f.url)
                    message.success(`Copied ${f.url}`)
                  }}
                >
                  Copy URL
                </Button>,
                <Popconfirm
                  key="del"
                  title="Delete this image?"
                  description="Pages using this URL will lose the image."
                  onConfirm={() => remove(f.filename)}
                  okText="Delete"
                  cancelText="Cancel"
                >
                  <Button type="text" danger size="small" icon={<DeleteOutlined />}>
                    Delete
                  </Button>
                </Popconfirm>,
              ]}
            >
              <Typography.Text strong className="block truncate font-mono text-xs">
                {f.filename}
              </Typography.Text>
              <Typography.Text type="secondary" className="text-[11px]">
                {formatBytes(f.size)} · {new Date(f.updatedAt).toLocaleDateString()}
              </Typography.Text>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
