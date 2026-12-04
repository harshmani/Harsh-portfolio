'use client'

import { useEffect, useState, ReactElement } from 'react'
import { Button, Form, Input, Card, Typography, Tag, App } from 'antd'
import { PlusOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons'
import { useAppSelector } from '@/store/hooks'
import { adminClient } from '@/lib/adminClient'
import ReorderButtons from '@/components/admin/ReorderButtons'
import { useUnsavedWarning } from '@/hooks/useUnsavedWarning'
import { ExperienceItem, PublicContent } from '@/types/content'

interface FormValues {
  items: ExperienceItem[]
}

export default function AdminExperiencePage(): ReactElement {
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
        const experience = r.data.experience || []
        form.setFieldsValue({
          items: experience.map((exp) => ({
            ...exp,
            id: exp.id || crypto.randomUUID(),
            bullets: Array.isArray(exp.bullets) ? exp.bullets : [],
          })),
        })
        setDirty(false)
      })
      .catch(() => message.error('Could not load experience data'))
  }, [token, form, message])

  async function onFinish(values: FormValues) {
    setLoading(true)
    try {
      const items = (values.items || [])
        .filter((exp) => exp.role?.trim() && exp.company?.trim())
        .map((exp) => ({
          ...exp,
          bullets: (exp.bullets || []).filter((b) => typeof b === 'string' && b.trim()),
        }))
      const { data } = await adminClient(token).put<{ data: ExperienceItem[] }>(
        '/api/admin/experience',
        items,
      )
      form.setFieldsValue({ items: data.data })
      setDirty(false)
      message.success('Work experience saved successfully')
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
            Work Experience Timeline
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            Manage and reorder professional roles, tenure dates, locations, and achievements.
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
            Save All Experience
          </Button>
        </div>
      </div>

      <Card
        title={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Career Roles &amp; Positions</span>
            <Tag color="green">Battle Timeline</Tag>
          </div>
        }
        className="mb-6 shadow-sm"
      >
        <Form.List name="items">
          {(fields, { add, remove, move }) => (
            <>
              <div className="space-y-6">
                {fields.map(({ key, ...field }, index) => (
                  <div
                    key={key}
                    className="p-4 sm:p-5 rounded-xl border border-[var(--line)] bg-[var(--surface)] relative transition-all hover:border-[var(--secondary)]"
                  >
                    <div className="flex items-center justify-between mb-4 gap-2">
                      <span className="text-xs font-mono font-bold text-[#10b981]">
                        ROLE #{index + 1}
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
                          Remove Role
                        </Button>
                      </div>
                    </div>

                    <Form.Item {...field} name={[field.name, 'id']} hidden>
                      <Input />
                    </Form.Item>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Form.Item
                        {...field}
                        name={[field.name, 'role']}
                        label="Job Role / Title"
                        rules={[{ required: true, message: 'Role title is required' }]}
                      >
                        <Input placeholder="e.g. Software Engineer" />
                      </Form.Item>

                      <Form.Item
                        {...field}
                        name={[field.name, 'company']}
                        label="Company / Enterprise"
                        rules={[{ required: true, message: 'Company is required' }]}
                      >
                        <Input placeholder="e.g. Megamind Technosoft" />
                      </Form.Item>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <Form.Item {...field} name={[field.name, 'location']} label="Location">
                        <Input placeholder="e.g. Delhi, India" />
                      </Form.Item>

                      <Form.Item {...field} name={[field.name, 'start']} label="Start Date">
                        <Input placeholder="e.g. January 2024" />
                      </Form.Item>

                      <Form.Item {...field} name={[field.name, 'end']} label="End Date">
                        <Input placeholder="e.g. Present" />
                      </Form.Item>
                    </div>

                    <div className="mt-2 pt-3 border-t border-[var(--line)]">
                      <Typography.Text
                        strong
                        style={{ fontSize: '13px', display: 'block', marginBottom: '8px' }}
                      >
                        Key Responsibilities &amp; Measurable Impact Bullets
                      </Typography.Text>

                      <Form.List name={[field.name, 'bullets']}>
                        {(bFields, { add: addBullet, remove: rmBullet, move: moveBullet }) => (
                          <div className="space-y-2">
                            {bFields.map((bField, bIdx) => (
                              <div key={bField.key} className="flex items-start gap-2">
                                <span className="mt-2 font-mono text-xs text-[var(--muted)]">
                                  {bIdx + 1}.
                                </span>
                                <Form.Item {...bField} style={{ flex: 1, marginBottom: 0 }}>
                                  <Input.TextArea
                                    rows={2}
                                    placeholder="Describe architecture, optimization, modules built, or measurable gain..."
                                  />
                                </Form.Item>
                                <div className="flex flex-col gap-1 mt-1">
                                  <ReorderButtons
                                    index={bIdx}
                                    total={bFields.length}
                                    onMoveUp={() => {
                                      moveBullet(bIdx, bIdx - 1)
                                      setDirty(true)
                                    }}
                                    onMoveDown={() => {
                                      moveBullet(bIdx, bIdx + 1)
                                      setDirty(true)
                                    }}
                                  />
                                  <Button
                                    danger
                                    size="small"
                                    icon={<DeleteOutlined />}
                                    onClick={() => rmBullet(bField.name)}
                                  />
                                </div>
                              </div>
                            ))}
                            <Button
                              type="dashed"
                              size="small"
                              icon={<PlusOutlined />}
                              onClick={() => addBullet('')}
                              className="mt-2"
                            >
                              Add Bullet Point
                            </Button>
                          </div>
                        )}
                      </Form.List>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                onClick={() =>
                  add({
                    id: crypto.randomUUID(),
                    role: '',
                    company: '',
                    location: 'Delhi, India',
                    start: 'January 2024',
                    end: 'Present',
                    bullets: [''],
                  })
                }
                className="mt-4"
                size="large"
              >
                Add Work Experience Position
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
          Save All Experience
        </Button>
      </div>
    </Form>
  )
}
