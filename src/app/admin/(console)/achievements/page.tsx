'use client'

import { useEffect, useState, ReactElement } from 'react'
import { Button, Form, Input, Card, Typography, Tag, App } from 'antd'
import { PlusOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons'
import { useAppSelector } from '@/store/hooks'
import { adminClient } from '@/lib/adminClient'
import ReorderButtons from '@/components/admin/ReorderButtons'
import { useUnsavedWarning } from '@/hooks/useUnsavedWarning'
import { AchievementItem, PublicContent } from '@/types/content'

interface FormValues {
  items: AchievementItem[]
}

export default function AdminAchievementsPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const [form] = Form.useForm<FormValues>()
  const [loading, setLoading] = useState(false)
  const [dirty, setDirty] = useState(false)
  const { message } = App.useApp()

  useUnsavedWarning(dirty)

  useEffect(() => {
    adminClient(token)
      .get<PublicContent>('/api/admin/content')
      .then((r) => {
        const achievements = r.data.achievements || []
        form.setFieldsValue({
          items: achievements.map((a) => ({
            ...a,
            id: a.id || crypto.randomUUID(),
          })),
        })
        setDirty(false)
      })
      .catch(() => message.error('Could not load achievements'))
  }, [token, form, message])

  async function onFinish(values: FormValues) {
    setLoading(true)
    try {
      const items = (values.items || []).filter((a) => a.label?.trim() || a.value?.trim())
      const { data } = await adminClient(token).put<{ data: AchievementItem[] }>(
        '/api/admin/achievements',
        items,
      )
      form.setFieldsValue({ items: data.data })
      setDirty(false)
      message.success('Key achievements saved successfully')
    } catch {
      message.error('Save failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      onValuesChange={() => setDirty(true)}
      className="max-w-4xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            Key Achievements &amp; Telemetry
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            Manage and reorder quantifiable performance benchmarks and impact metrics.
          </Typography.Paragraph>
        </div>
        <div className="flex items-center gap-2">
          {dirty && <Tag color="warning">Unsaved changes</Tag>}
          <Button
            type="primary"
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={loading}
            size="large"
            style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
          >
            Save All Achievements
          </Button>
        </div>
      </div>

      <Card
        title={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Production Scale Metrics</span>
            <Tag color="gold">Telemetry Cards</Tag>
          </div>
        }
        className="mb-6 shadow-sm"
      >
        <Form.List name="items">
          {(fields, { add, remove, move }) => (
            <>
              <div className="space-y-4">
                {fields.map(({ key, ...field }, index) => (
                  <div
                    key={key}
                    className="p-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] relative transition-all hover:border-[var(--accent)]"
                  >
                    <div className="flex items-center justify-between mb-3 gap-2">
                      <span className="text-xs font-mono font-bold text-[#f59e0b]">
                        METRIC #{index + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <ReorderButtons
                          index={index}
                          total={fields.length}
                          onMoveUp={() => {
                            move(index, index - 1)
                            setDirty(true)
                          }}
                          onMoveDown={() => {
                            move(index, index + 1)
                            setDirty(true)
                          }}
                        />
                        <Button
                          danger
                          size="small"
                          icon={<DeleteOutlined />}
                          onClick={() => remove(field.name)}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>

                    <Form.Item {...field} name={[field.name, 'id']} hidden>
                      <Input />
                    </Form.Item>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Form.Item
                        {...field}
                        name={[field.name, 'value']}
                        label="Metric Value / Percentage"
                        rules={[{ required: true, message: 'Value required' }]}
                      >
                        <Input placeholder="e.g. 40%, ~30%, 50%, 100%" />
                      </Form.Item>

                      <Form.Item
                        {...field}
                        name={[field.name, 'label']}
                        label="Headline Label"
                        rules={[{ required: true, message: 'Label required' }]}
                      >
                        <Input placeholder="e.g. Payroll Automation" />
                      </Form.Item>
                    </div>

                    <Form.Item
                      {...field}
                      name={[field.name, 'detail']}
                      label="Impact Detail / System Context"
                      style={{ marginBottom: 0 }}
                    >
                      <Input.TextArea rows={2} placeholder="Impact context..." />
                    </Form.Item>
                  </div>
                ))}
              </div>

              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                onClick={() => add({ id: crypto.randomUUID(), value: '', label: '', detail: '' })}
                className="mt-4"
                size="large"
              >
                Add Key Achievement
              </Button>
            </>
          )}
        </Form.List>
      </Card>

      <div className="flex justify-end mb-12">
        <Button
          type="primary"
          htmlType="submit"
          icon={<SaveOutlined />}
          loading={loading}
          size="large"
          style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
        >
          Save All Achievements
        </Button>
      </div>
    </Form>
  )
}
