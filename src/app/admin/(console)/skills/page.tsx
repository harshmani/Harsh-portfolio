'use client'

import { useEffect, useState, ReactElement } from 'react'
import { Button, Form, Input, Select, Card, Typography, Tag, App } from 'antd'
import { PlusOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons'
import { useAppSelector } from '@/store/hooks'
import { adminClient } from '@/lib/adminClient'
import ReorderButtons from '@/components/admin/ReorderButtons'
import { useUnsavedWarning } from '@/hooks/useUnsavedWarning'
import { SkillCategory, SkillsData, PublicContent } from '@/types/content'

interface FormValues {
  categories: SkillCategory[]
  currentlyLearning: string[]
}

export default function AdminSkillsPage(): ReactElement {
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
        const skills = r.data.skills || { categories: [] }
        form.setFieldsValue({
          categories: (skills.categories || []).map((cat) => ({
            ...cat,
            id: cat.id || crypto.randomUUID(),
            items: Array.isArray(cat.items) ? cat.items : [],
          })),
          currentlyLearning: skills.currentlyLearning || [],
        })
        setDirty(false)
      })
      .catch(() => message.error('Could not load skills data'))
  }, [token, form, message])

  async function onFinish(values: FormValues) {
    setLoading(true)
    try {
      const payload: SkillsData = {
        categories: (values.categories || []).filter((c) => c.name?.trim()),
        currentlyLearning: (values.currentlyLearning || []).map((technology) => technology.trim()).filter(Boolean),
      }
      const { data } = await adminClient(token).put<{ data: SkillsData }>('/api/admin/skills', payload)
      form.setFieldsValue(data.data)
      setDirty(false)
      message.success('Technical skills saved successfully')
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
            Technical Arsenal &amp; Stack
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            Manage and reorder categorized skill groups, tools, and technologies.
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
            Save All Skills
          </Button>
        </div>
      </div>

      <Card
        title={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Skill Category Groups</span>
            <Tag color="blue">Arsenal Loadout</Tag>
          </div>
        }
        className="mb-6 shadow-sm"
      >
        <Form.List name="categories">
          {(fields, { add, remove, move }) => (
            <>
              <div className="space-y-4">
                {fields.map(({ key, ...field }, index) => (
                  <div
                    key={key}
                    className="p-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] relative transition-all hover:border-[var(--secondary)]"
                  >
                    <div className="flex items-center justify-between mb-3 gap-2">
                      <span className="text-xs font-mono font-bold text-[var(--secondary)]">
                        CATEGORY GROUP #{index + 1}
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
                          Remove Group
                        </Button>
                      </div>
                    </div>

                    <Form.Item {...field} name={[field.name, 'id']} hidden>
                      <Input />
                    </Form.Item>

                    <Form.Item
                      {...field}
                      name={[field.name, 'name']}
                      label="Category Group Name"
                      rules={[{ required: true, message: 'Category name is required' }]}
                    >
                      <Input placeholder="e.g. Frontend Engineering" />
                    </Form.Item>

                    <Form.Item
                      {...field}
                      name={[field.name, 'items']}
                      label="Technologies / Tools (Type and press Enter)"
                      style={{ marginBottom: 0 }}
                    >
                      <Select
                        mode="tags"
                        tokenSeparators={[',']}
                        placeholder="Type technology name and press Enter"
                      />
                    </Form.Item>
                  </div>
                ))}
              </div>

              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                onClick={() => add({ id: crypto.randomUUID(), name: '', items: [] })}
                className="mt-4"
                size="large"
              >
                Add Skill Category Group
              </Button>
            </>
          )}
        </Form.List>
      </Card>

      <Card
        title="Currently Learning Stack"
        extra={<Tag color="purple">Shown in Skills</Tag>}
        className="mb-6 shadow-sm"
      >
        <Typography.Paragraph type="secondary">
          List technologies and topics you are actively studying. Add an item and press Enter.
        </Typography.Paragraph>
        <Form.Item name="currentlyLearning" label="Learning now (Type and press Enter)" style={{ marginBottom: 0 }}>
          <Select mode="tags" tokenSeparators={[',']} placeholder="e.g. WebGL, Kubernetes, System Design" />
        </Form.Item>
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
          Save All Skills
        </Button>
      </div>
    </Form>
  )
}
