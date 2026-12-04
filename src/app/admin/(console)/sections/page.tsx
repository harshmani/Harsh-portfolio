'use client'

import { useEffect, useState, ReactElement } from 'react'
import { Card, Switch, Typography, Button, Divider, Tag, Input, Collapse, App } from 'antd'
import { SaveOutlined, EyeOutlined, EyeInvisibleOutlined, LayoutOutlined } from '@ant-design/icons'
import { adminClient } from '@/lib/adminClient'
import { useAppSelector } from '@/store/hooks'
import ReorderButtons from '@/components/admin/ReorderButtons'
import { useUnsavedWarning } from '@/hooks/useUnsavedWarning'
import {
  DEFAULT_SECTION_HEADINGS,
  DEFAULT_SECTION_ORDER,
  DEFAULT_SECTION_VISIBILITY,
} from '@/lib/defaults'
import type {
  Profile,
  ReorderableSectionKey,
  SectionHeadingsMap,
  SectionVisibility,
} from '@/types/content'

interface SectionMeta {
  key: ReorderableSectionKey
  label: string
  description: string
  icon: string
}

const SECTION_META: Record<ReorderableSectionKey, SectionMeta> = {
  about: {
    key: 'about',
    label: 'Origin Arc & Philosophy',
    description: 'Bio, education, and personal engineering ethos',
    icon: '👤',
  },
  achievements: {
    key: 'achievements',
    label: 'Production Wins & Telemetry',
    description: 'Key achievement stats and metrics',
    icon: '🏆',
  },
  skills: {
    key: 'skills',
    label: 'Arsenal & Tech Stack',
    description: 'Technical skills categories and tools',
    icon: '⚡',
  },
  experience: {
    key: 'experience',
    label: 'Career Timeline',
    description: 'Work history and company roles',
    icon: '📅',
  },
  projects: {
    key: 'projects',
    label: 'Shipped Platforms & Builds',
    description: 'Production projects with modules and tech',
    icon: '🚀',
  },
  anime: {
    key: 'anime',
    label: 'Anime Vault & Story Canon',
    description: 'Watchlist, ratings, chapters and thematic arcs',
    icon: '🎌',
  },
  novels: {
    key: 'novels',
    label: 'Novel Codex & Manuscripts',
    description: 'Original novels and page-by-page reader',
    icon: '📖',
  },
  contact: {
    key: 'contact',
    label: 'Transmission Link',
    description: 'Contact form, links, and socials',
    icon: '📡',
  },
}

export default function AdminSectionsPage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const [visibility, setVisibility] = useState<SectionVisibility>(DEFAULT_SECTION_VISIBILITY)
  const [order, setOrder] = useState<ReorderableSectionKey[]>(DEFAULT_SECTION_ORDER)
  const [headings, setHeadings] = useState<SectionHeadingsMap>(DEFAULT_SECTION_HEADINGS)
  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)
  const [dirty, setDirty] = useState<boolean>(false)
  const { message } = App.useApp()

  useUnsavedWarning(dirty)

  useEffect(() => {
    let active = true
    setLoading(true)
    adminClient(token)
      .get<{ profile?: Profile }>('/api/admin/content')
      .then(({ data }) => {
        if (!active) return
        if (data.profile?.sectionVisibility) {
          setVisibility({ ...DEFAULT_SECTION_VISIBILITY, ...data.profile.sectionVisibility })
        }
        if (data.profile?.sectionOrder?.length) {
          const seen = new Set<ReorderableSectionKey>()
          const mergedOrder: ReorderableSectionKey[] = []
          for (const k of [...data.profile.sectionOrder, ...DEFAULT_SECTION_ORDER]) {
            if (!seen.has(k) && SECTION_META[k]) {
              seen.add(k)
              mergedOrder.push(k)
            }
          }
          setOrder(mergedOrder)
        }
        const merged: SectionHeadingsMap = { ...DEFAULT_SECTION_HEADINGS }
        const savedHeadings = data.profile?.sectionHeadings || {}
        for (const key of Object.keys(DEFAULT_SECTION_HEADINGS) as Array<keyof SectionHeadingsMap>) {
          merged[key] = { ...DEFAULT_SECTION_HEADINGS[key], ...(savedHeadings[key] || {}) }
        }
        setHeadings(merged)
        setDirty(false)
      })
      .catch(() => message.error('Failed to load section settings'))
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token, message])

  async function save() {
    setSaving(true)
    try {
      const { data: profileData } = await adminClient(token).get<{ profile?: Profile }>(
        '/api/admin/content',
      )
      const currentProfile = profileData.profile || ({} as Profile)
      const updated = {
        ...currentProfile,
        sectionVisibility: visibility,
        sectionOrder: order,
        sectionHeadings: headings,
      }
      await adminClient(token).put('/api/admin/profile', updated)
      setDirty(false)
      message.success('Section order, visibility & labels saved!')
    } catch {
      message.error('Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  function updateHeading(
    key: ReorderableSectionKey,
    field: 'filmStripLabel' | 'eyebrow' | 'title' | 'kicker',
    val: string,
  ) {
    setDirty(true)
    setHeadings((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || {}),
        [field]: val,
      },
    }))
  }

  function moveSection(index: number, to: number) {
    if (to < 0 || to >= order.length) return
    const next = [...order]
    const [item] = next.splice(index, 1)
    next.splice(to, 0, item)
    setOrder(next)
    setDirty(true)
  }

  const hiddenCount = Object.values(visibility).filter((v) => !v).length
  const visibleCount = 9 - hiddenCount

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <Typography.Title level={2} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <LayoutOutlined style={{ color: 'var(--accent)' }} />
            Sections Order, Visibility &amp; Headings
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: '4px 0 0 0' }}>
            Reorder sections, toggle visibility, and customize every section divider, eyebrow, title, and intro.
          </Typography.Paragraph>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {dirty && <Tag color="warning">Unsaved changes</Tag>}
          <Tag color="success" icon={<EyeOutlined />}>
            {visibleCount} Visible
          </Tag>
          {hiddenCount > 0 && (
            <Tag color="default" icon={<EyeInvisibleOutlined />}>
              {hiddenCount} Hidden
            </Tag>
          )}
        </div>
      </div>

      <Card loading={loading} className="shadow-sm">
        {/* Hero Stage (Always pinned at top) */}
        <div className="flex items-center justify-between gap-3 py-3 px-1">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl shrink-0">🎬</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Typography.Text strong style={{ fontSize: 14 }}>
                  Hero Stage
                </Typography.Text>
                <Tag color="blue" style={{ fontSize: 10 }}>
                  Top Banner
                </Tag>
                {!visibility.hero && (
                  <Tag color="default" style={{ fontSize: 10 }}>
                    Hidden
                  </Tag>
                )}
              </div>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Main intro with portrait, name, title, metrics and CTA buttons
              </Typography.Text>
            </div>
          </div>
          <Switch
            checked={visibility.hero}
            onChange={(val) => {
              setVisibility((prev) => ({ ...prev, hero: val }))
              setDirty(true)
            }}
            checkedChildren={<EyeOutlined />}
            unCheckedChildren={<EyeInvisibleOutlined />}
            className="shrink-0"
            style={visibility.hero ? { background: 'var(--accent)' } : undefined}
          />
        </div>
        <Divider style={{ margin: '6px 0', opacity: 0.4 }} />

        {/* Reorderable Sections */}
        <div className="space-y-1">
          {order.map((secKey, idx) => {
            const section = SECTION_META[secKey]
            return (
              <div key={secKey}>
                <div className="flex items-center justify-between gap-3 py-3 px-1">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl shrink-0">{section.icon}</span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Typography.Text strong style={{ fontSize: 14 }}>
                          {section.label}
                        </Typography.Text>
                        {!visibility[secKey] && (
                          <Tag
                            color="default"
                            style={{ fontSize: 10, lineHeight: '16px', padding: '0 4px' }}
                          >
                            Hidden
                          </Tag>
                        )}
                      </div>
                      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                        {section.description}
                      </Typography.Text>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ReorderButtons
                      index={idx}
                      total={order.length}
                      onMoveUp={() => moveSection(idx, idx - 1)}
                      onMoveDown={() => moveSection(idx, idx + 1)}
                    />
                    <Switch
                      checked={visibility[secKey]}
                      onChange={(val) => {
                        setVisibility((prev) => ({ ...prev, [secKey]: val }))
                        setDirty(true)
                      }}
                      checkedChildren={<EyeOutlined />}
                      unCheckedChildren={<EyeInvisibleOutlined />}
                      style={visibility[secKey] ? { background: 'var(--accent)' } : undefined}
                    />
                  </div>
                </div>

                <Collapse
                  ghost
                  size="small"
                  items={[
                    {
                      key: secKey,
                      label: (
                        <span className="text-xs font-mono text-[var(--accent)]">
                          Customize section divider, title &amp; intro copy
                        </span>
                      ),
                      children: (
                        <div className="grid gap-3 sm:grid-cols-2 p-3 rounded-xl border border-[var(--line)] bg-[var(--surface)]">
                          <div>
                            <label className="block text-xs font-semibold mb-1">
                              Divider Strip Label
                            </label>
                            <Input
                              value={headings[secKey]?.filmStripLabel || ''}
                              onChange={(e) =>
                                updateHeading(secKey, 'filmStripLabel', e.target.value)
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold mb-1">
                              Eyebrow Badge
                            </label>
                            <Input
                              value={headings[secKey]?.eyebrow || ''}
                              onChange={(e) => updateHeading(secKey, 'eyebrow', e.target.value)}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold mb-1">
                              Section Heading Title
                            </label>
                            <Input
                              value={headings[secKey]?.title || ''}
                              onChange={(e) => updateHeading(secKey, 'title', e.target.value)}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold mb-1">
                              Section Kicker / Intro Text
                            </label>
                            <Input.TextArea
                              rows={2}
                              value={headings[secKey]?.kicker || ''}
                              onChange={(e) => updateHeading(secKey, 'kicker', e.target.value)}
                            />
                          </div>
                        </div>
                      ),
                    },
                  ]}
                />

                {idx < order.length - 1 && <Divider style={{ margin: '6px 0', opacity: 0.4 }} />}
              </div>
            )
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {hiddenCount === 0
              ? 'All sections are visible on the public portfolio.'
              : `${hiddenCount} section${hiddenCount > 1 ? 's' : ''} will be hidden from visitors.`}
          </Typography.Text>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            onClick={save}
            style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
          >
            Save Order, Visibility &amp; Labels
          </Button>
        </div>
      </Card>
    </div>
  )
}
