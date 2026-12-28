'use client'

import { useEffect, useState, ReactElement } from 'react'
import {
  Button,
  Form,
  Input,
  InputNumber,
  Card,
  Typography,
  Tag,
  Select,
  Upload,
  App,
  Collapse,
  ColorPicker,
  Switch,
  Slider,
} from 'antd'
import type { UploadProps } from 'antd'
import { SaveOutlined, PlusOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons'
import { useAppSelector } from '@/store/hooks'
import { adminClient } from '@/lib/adminClient'
import ReorderButtons from '@/components/admin/ReorderButtons'
import { useUnsavedWarning } from '@/hooks/useUnsavedWarning'
import {
  DEFAULT_ABOUT_LABELS,
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_HERO_LABELS,
  DEFAULT_SITE_META,
} from '@/lib/defaults'
import { Profile, PublicContent, SocialLink } from '@/types/content'
import { SOCIAL_ICON_OPTIONS } from '@/lib/socialIcons'

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => {
  const ampm = i >= 12 ? 'PM' : 'AM'
  const h12 = i % 12 === 0 ? 12 : i % 12
  const hh = String(i).padStart(2, '0')
  return {
    value: i,
    label: `${hh}:00 (${h12}:00 ${ampm})`,
  }
})

type CustomRequestOption = Parameters<NonNullable<UploadProps['customRequest']>>[0]

function getLegacySocialLinks(profile: Profile): SocialLink[] {
  const items: SocialLink[] = [
    { id: 'social-linkedin', label: 'LinkedIn', url: profile.linkedin || '', icon: profile.socialIcons?.linkedin || 'FaLinkedin' },
    { id: 'social-github', label: 'GitHub', url: profile.github || '', icon: profile.socialIcons?.github || 'FaGithub' },
    {
      id: 'social-whatsapp',
      label: 'WhatsApp',
      url: profile.whatsapp
        ? profile.whatsapp.startsWith('http')
          ? profile.whatsapp
          : `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`
        : '',
      icon: profile.socialIcons?.whatsapp || 'FaWhatsapp',
    },
    { id: 'social-instagram', label: 'Instagram', url: profile.instagram || '', icon: profile.socialIcons?.instagram || 'FaInstagram' },
    { id: 'social-facebook', label: 'Facebook', url: profile.facebook || '', icon: profile.socialIcons?.facebook || 'FaFacebook' },
    { id: 'social-twitter', label: 'X / Twitter', url: profile.twitter || '', icon: profile.socialIcons?.twitter || 'FaXTwitter' },
    { id: 'social-youtube', label: 'YouTube', url: profile.youtube || '', icon: profile.socialIcons?.youtube || 'FaYoutube' },
    { id: 'social-discord', label: 'Discord', url: profile.discord || '', icon: profile.socialIcons?.discord || 'FaDiscord' },
  ]
  return items.filter((item) => item.url.trim())
}

export default function AdminProfilePage(): ReactElement {
  const token = useAppSelector((s) => s.auth.token)
  const [form] = Form.useForm<Profile>()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadingFavicon, setUploadingFavicon] = useState(false)
  const [uploadingMusic, setUploadingMusic] = useState(false)
  const [uploadingArtwork, setUploadingArtwork] = useState(false)
  const [musicVolume, setMusicVolume] = useState(20)
  const [dirty, setDirty] = useState(false)
  const { message } = App.useApp()

  useUnsavedWarning(dirty)

  useEffect(() => {
    adminClient(token)
      .get<PublicContent>('/api/admin/content')
      .then((r) => {
        const profile = r.data.profile || ({} as Profile)
        const savedMusicVolume = profile.musicConfig?.volume ?? 20
        setMusicVolume(savedMusicVolume)
        form.setFieldsValue({
          ...profile,
          themeConfig: {
            ...profile.themeConfig,
            accentColor: profile.themeConfig?.sealColor || '#B33A2F',
            secondaryColor: profile.themeConfig?.secondaryColor || '#4A4741',
            tertiaryColor: profile.themeConfig?.tertiaryColor || '#171715',
            nightStartHour: profile.themeConfig?.nightStartHour ?? 19,
            nightEndHour: profile.themeConfig?.nightEndHour ?? 8,
            defaultLowFx: Boolean(profile.themeConfig?.defaultLowFx),
            enableCustomCursor: profile.themeConfig?.enableCustomCursor !== false,
            enableAurora: profile.themeConfig?.enableAurora === true,
            auroraColor: profile.themeConfig?.auroraColor || '#68645C',
            cursorColor: profile.themeConfig?.cursorColor || '#B33A2F',
            cursorHoverColor: profile.themeConfig?.cursorHoverColor || '#9E2F26',
            enableWaterRipple: profile.themeConfig?.enableWaterRipple !== false,
            waterRippleStrength: profile.themeConfig?.waterRippleStrength ?? 18,
            typographyStyle: profile.themeConfig?.typographyStyle || 'sumi-e',
            themePreset: profile.themeConfig?.themePreset || 'sumi-e',
            paperColor: profile.themeConfig?.paperColor || '#F1EBDD',
            agedPaperColor: profile.themeConfig?.agedPaperColor || '#E7DECD',
            paperWhiteColor: profile.themeConfig?.paperWhiteColor || '#F8F5EC',
            nightWaterColor: profile.themeConfig?.nightWaterColor || '#0B0B0A',
            inkColor: profile.themeConfig?.inkColor || '#171715',
            inkWetColor: profile.themeConfig?.inkWetColor || '#4A4741',
            inkSmokeColor: profile.themeConfig?.inkSmokeColor || '#615D55',
            mistColor: profile.themeConfig?.mistColor || '#8A8378',
            mistLightColor: profile.themeConfig?.mistLightColor || '#B9B2A4',
            nightInkColor: profile.themeConfig?.nightInkColor || '#F1EBDD',
            sealColor: profile.themeConfig?.sealColor || '#B33A2F',
            shuDeepColor: profile.themeConfig?.shuDeepColor || '#9E2F26',
            shuGlowColor: profile.themeConfig?.shuGlowColor || '#E87568',
            goldColor: profile.themeConfig?.goldColor || '#9C7C3C',
            heroArtworkUrl: profile.themeConfig?.heroArtworkUrl || '/art/ronin-hero.webp',
            heroArtworkMobileUrl: profile.themeConfig?.heroArtworkMobileUrl || '/art/ronin-hero-mobile.webp',
            footerArtworkUrl: profile.themeConfig?.footerArtworkUrl || '/art/ronin-hero.webp',
            openingEnabled: profile.themeConfig?.openingEnabled !== false,
            enableInkCursor: profile.themeConfig?.enableInkCursor !== false,
            enableParallax: profile.themeConfig?.enableParallax !== false,
            enableChapterWipes: profile.themeConfig?.enableChapterWipes !== false,
            enableAmbientMotion: profile.themeConfig?.enableAmbientMotion !== false,
            enableSmoothScroll: profile.themeConfig?.enableSmoothScroll !== false,
            soundDefaultEnabled: profile.themeConfig?.soundDefaultEnabled === true,
            openingDurationMs: profile.themeConfig?.openingDurationMs ?? 3250,
            parallaxStrength: profile.themeConfig?.parallaxStrength ?? 8,
            inkTrailStrength: profile.themeConfig?.inkTrailStrength ?? 70,
          },
          musicConfig: {
            enabled: profile.musicConfig?.enabled ?? true,
            title: profile.musicConfig?.title || 'Featured track',
            audioUrl: profile.musicConfig?.audioUrl || '',
            volume: savedMusicVolume,
          },
          heroLabels: { ...DEFAULT_HERO_LABELS, ...(profile.heroLabels || {}) },
          aboutLabels: { ...DEFAULT_ABOUT_LABELS, ...(profile.aboutLabels || {}) },
          footerConfig: { ...DEFAULT_FOOTER_CONFIG, ...(profile.footerConfig || {}) },
          siteMeta: { ...DEFAULT_SITE_META, ...(profile.siteMeta || {}) },
          education: (profile.education || []).map((ed) => ({
            ...ed,
            id: ed.id || crypto.randomUUID(),
          })),
          emails: Array.isArray(profile.emails) ? profile.emails : profile.email ? [profile.email] : [],
          phoneNumbers: Array.isArray(profile.phoneNumbers) ? profile.phoneNumbers : profile.phone ? [profile.phone] : [],
          socialLinks: Array.isArray(profile.socialLinks)
            ? profile.socialLinks
            : getLegacySocialLinks(profile),
          kineticTypography: {
            watermarks: profile.kineticTypography?.watermarks || ['ARCHITECT', 'SYSTEMS', 'FULLSTACK'],
            marqueeTrack1: profile.kineticTypography?.marqueeTrack1 || ['// HARSH MANI SINGH', 'FULL-STACK SOFTWARE ENGINEER', '// ERP & HRMS SYSTEMS'],
            marqueeTrack2: profile.kineticTypography?.marqueeTrack2 || ['// REAL-TIME STREAMING', 'REACT · ASP.NET · NODE.JS', 'SQL SERVER · SYSTEM DESIGN'],
            marqueeTrack3: profile.kineticTypography?.marqueeTrack3 || ['MODULAR DISTRIBUTED DESIGN', 'SUB-SECOND LATENCY', 'AUTOMATED PAYROLL & ESS'],
            ribbonLeft: profile.kineticTypography?.ribbonLeft || ['// REAL-TIME SYSTEMS', 'RTSP & FFMPEG', 'DELHI · INDIA'],
            ribbonRight: profile.kineticTypography?.ribbonRight || ['// FULL-STACK DEVELOPMENT', 'DISTRIBUTED SYSTEMS', 'EST. 2024'],
          },
        })
        setDirty(false)
      })
      .catch(() => message.error('Could not load profile data'))
  }, [token, form, message])

  async function onFinish(values: Profile) {
    setLoading(true)
    try {
      const currentRes = await adminClient(token).get<PublicContent>('/api/admin/content')
      const existing = currentRes.data.profile || ({} as Profile)
      const payload: Profile = {
        ...existing,
        ...values,
        emails: (values.emails || []).map((email) => email.trim()).filter(Boolean),
        phoneNumbers: (values.phoneNumbers || []).map((phone) => phone.trim()).filter(Boolean),
        email: (values.emails || []).map((email) => email.trim()).find(Boolean) || '',
        phone: (values.phoneNumbers || []).map((phone) => phone.trim()).find(Boolean) || '',
        education: (values.education || []).filter((ed) => ed.degree?.trim()),
        socialLinks: (values.socialLinks || [])
          .map((item, index) => ({
            ...item,
            id: item.id || `social-${index}-${crypto.randomUUID()}`,
            label: item.label?.trim() || '',
            url: item.url?.trim() || '',
            icon: item.icon || 'FaGlobe',
          }))
          .filter((item) => item.label && item.url),
      }
      const { data } = await adminClient(token).put<{ data: Profile }>('/api/admin/profile', payload)
      form.setFieldsValue(data.data)
      setMusicVolume(data.data.musicConfig?.volume ?? 20)
      setDirty(false)
      message.success('Profile saved successfully')
    } catch {
      message.error('Save failed')
    } finally {
      setLoading(false)
    }
  }

  async function uploadThemeArtwork(file: Blob, field: 'heroArtworkUrl' | 'heroArtworkMobileUrl' | 'footerArtworkUrl') {
    setUploadingArtwork(true)
    const body = new FormData()
    body.append('file', file)
    try {
      const { data } = await adminClient(token).post<{ url: string }>(
        '/api/admin/upload', body, { headers: { 'Content-Type': 'multipart/form-data' } },
      )
      form.setFieldValue(['themeConfig', field], data.url)
      setDirty(true)
      message.success('Artwork uploaded — save profile changes to publish')
      return data.url
    } finally {
      setUploadingArtwork(false)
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
            Profile &amp; Character Sheet
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            Manage identity, portrait, Hero/About/Footer labels, SEO metadata, theme &amp; degrees.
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
            Save Profile
          </Button>
        </div>
      </div>

      {/* Identity & Headline */}
      <Card title="Hero Identity & Portrait" className="mb-6 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, message: 'Name is required' }]}
          >
            <Input placeholder="e.g. HARSH MANI SINGH" />
          </Form.Item>
          <Form.Item name="location" label="Location">
            <Input placeholder="e.g. Delhi, India" />
          </Form.Item>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Form.Item name="title" label="Professional Title / Specializations">
            <Input placeholder="e.g. Software Engineer | Full-Stack Development" />
          </Form.Item>
          <Form.Item
            name="siteUrl"
            label="View Site Target URL / Domain"
            extra="Used by the View Site button in Admin. Default is '/'"
          >
            <Input placeholder="e.g. / or https://harsh-portfolio.vercel.app" />
          </Form.Item>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto] items-start">
          <Form.Item
            name="portraitImage"
            label="Hero Portrait Image URL / Path"
            extra="Paste URL/path or upload a new photo directly."
          >
            <Input placeholder="/harsh-portrait.jpeg or /api/uploads/..." />
          </Form.Item>

          <Form.Item label="Upload Photo">
            <Upload
              accept="image/*"
              showUploadList={false}
              customRequest={async (options: CustomRequestOption) => {
                const { file, onSuccess, onError } = options
                setUploading(true)
                const body = new FormData()
                body.append('file', file as Blob)
                try {
                  const { data } = await adminClient(token).post<{ url: string }>(
                    '/api/admin/upload',
                    body,
                    { headers: { 'Content-Type': 'multipart/form-data' } },
                  )
                  form.setFieldValue('portraitImage', data.url)
                  setDirty(true)
                  message.success('Portrait uploaded — click Save Profile to publish')
                  onSuccess?.('ok')
                } catch (err) {
                  message.error('Image upload failed')
                  onError?.(err as Error)
                } finally {
                  setUploading(false)
                }
              }}
            >
              <Button icon={<UploadOutlined />} loading={uploading}>
                Upload Image
              </Button>
            </Upload>
          </Form.Item>

          <Form.Item
            shouldUpdate={(prev: Profile, cur: Profile) => prev.portraitImage !== cur.portraitImage}
            label="Preview"
          >
            {({ getFieldValue }) => {
              const imgUrl = (getFieldValue('portraitImage') as string) || '/harsh-portrait.jpeg'
              return (
                <div className="h-16 w-16 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-inner">
                  <img
                    src={imgUrl}
                    alt="Preview"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/harsh-portrait.jpeg'
                    }}
                  />
                </div>
              )
            }}
          </Form.Item>
        </div>

        <Form.Item name="tagline" label="One-Line Mission Pitch">
          <Input.TextArea rows={2} placeholder="Brief pitch displayed in the Hero header..." />
        </Form.Item>

        <Form.Item name="about" label="Professional Summary (Origin Story & Philosophy)">
          <Input.TextArea rows={5} placeholder="Full professional summary for the About section..." />
        </Form.Item>
      </Card>

      <Card title="Personal Bio & Birthday" className="mb-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(220px,1fr)]">
          <Form.Item
            name="bioLine"
            label="Short Bio Line"
            extra="Shown beneath your hero introduction. Keep it to one concise sentence."
          >
            <Input.TextArea rows={2} maxLength={180} showCount placeholder="e.g. Curious about reliable systems, thoughtful engineering, and the details that make software feel human." />
          </Form.Item>
          <Form.Item
            name="dateOfBirth"
            label="Date of Birth"
            extra="Used only to show a small birthday greeting on your birthday. The date is never displayed publicly."
          >
            <Input type="date" />
          </Form.Item>
        </div>
      </Card>

      {/* Hero Metrics & Customizable Labels */}
      <Card title="Hero Live Status, Metrics & UI Labels" className="mb-6 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <Form.Item
            name="statusText"
            label="Live Status Pill Text"
            extra="Displayed with green radar ping at the top of Hero."
          >
            <Input placeholder="e.g. ONLINE // AVAILABLE FOR ROLES" />
          </Form.Item>
          <Form.Item name={['heroLabels', 'jpBadge']} label="Hero Japanese Accent Tag">
            <Input placeholder="// 新世紀・開発" />
          </Form.Item>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Form.Item name="experienceYears" label="Metric #1 Value">
              <Input placeholder="2+ Yrs" />
            </Form.Item>
            <Form.Item name={['heroLabels', 'experienceLabel']} label="Metric #1 Label">
              <Input placeholder="Engineering" />
            </Form.Item>
          </div>
          <div>
            <Form.Item name="systemUptime" label="Metric #2 Value">
              <Input placeholder="99.9%" />
            </Form.Item>
            <Form.Item name={['heroLabels', 'systemUptimeLabel']} label="Metric #2 Label">
              <Input placeholder="System Uptime" />
            </Form.Item>
          </div>
          <div>
            <Form.Item name="animeLogged" label="Metric #3 Value">
              <Input placeholder="60+" />
            </Form.Item>
            <Form.Item name={['heroLabels', 'animeLoggedLabel']} label="Metric #3 Label">
              <Input placeholder="Anime Logged" />
            </Form.Item>
          </div>
        </div>

        <Collapse
          ghost
          items={[
            {
              key: 'hero-advanced',
              label: 'Edit Hero Buttons, Portrait HUD Tags & About/Footer/SEO Copy',
              children: (
                <div className="space-y-4 pt-2">
                  <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                    <Form.Item name={['heroLabels', 'resumeButtonLabel']} label="Resume CTA Label">
                      <Input placeholder="Download CV" />
                    </Form.Item>
                    <Form.Item name={['heroLabels', 'projectsButtonLabel']} label="Projects CTA Label">
                      <Input placeholder="Projects" />
                    </Form.Item>
                    <Form.Item name={['heroLabels', 'animeButtonLabel']} label="Anime CTA Label">
                      <Input placeholder="Anime Vault" />
                    </Form.Item>
                    <Form.Item name={['heroLabels', 'scrollCueLabel']} label="Scroll Cue Label">
                      <Input placeholder="Explore Profile" />
                    </Form.Item>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                    <Form.Item name={['heroLabels', 'portraitHudTop']} label="Portrait Top HUD Tag">
                      <Input placeholder="ARCHITECT // LVL.99" />
                    </Form.Item>
                    <Form.Item name={['heroLabels', 'portraitHudBottom']} label="Portrait Bottom HUD Tag">
                      <Input placeholder="FULL-STACK DEV" />
                    </Form.Item>
                    <Form.Item name={['heroLabels', 'portraitCornerTag']} label="Portrait Corner Badge">
                      <Input placeholder="OTAKU BUILDER" />
                    </Form.Item>
                    <Form.Item name={['heroLabels', 'portraitOverlayLabel']} label="Overlay Label">
                      <Input placeholder="Creator Profile" />
                    </Form.Item>
                  </div>

                  <Form.Item name={['heroLabels', 'portraitOverlayNote']} label="Portrait Overlay Quote">
                    <Input />
                  </Form.Item>

                  <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 pt-2 border-t border-[var(--line)]">
                    <Form.Item name={['aboutLabels', 'ethosBadge']} label="About Card Badge">
                      <Input placeholder="ENGINEERING ETHOS" />
                    </Form.Item>
                    <Form.Item name={['aboutLabels', 'specialtyLabel']} label="About Specialty Footer">
                      <Input placeholder="SPECIALTY: DISTRIBUTED ARCHITECTURE & ERP" />
                    </Form.Item>
                    <Form.Item name={['aboutLabels', 'levelTag']} label="About Level Tag">
                      <Input placeholder="// LVL.99 BUILDER" />
                    </Form.Item>
                    <Form.Item name={['aboutLabels', 'academicBadge']} label="Education Card Badge">
                      <Input placeholder="Academic Foundation" />
                    </Form.Item>
                    <Form.Item name={['aboutLabels', 'classOfLabel']} label="Graduation Label">
                      <Input placeholder="CLASS OF" />
                    </Form.Item>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-[var(--line)]">
                    <Form.Item name={['footerConfig', 'copyrightNote']} label="Footer Copyright Note">
                      <Input placeholder="All systems operational." />
                    </Form.Item>
                    <Form.Item name={['footerConfig', 'statusText']} label="Footer Status Indicator">
                      <Input placeholder="STATUS // 200 OK" />
                    </Form.Item>
                    <Form.Item name={['siteMeta', 'siteTitle']} label="Browser Tab SEO Title">
                      <Input placeholder="Harsh Mani Singh — Software Engineer" />
                    </Form.Item>
                    <Form.Item name={['siteMeta', 'siteDescription']} label="SEO Meta Description">
                      <Input placeholder="Full-Stack Software Engineer..." />
                    </Form.Item>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Contact & Social Links */}
      <Card title="Footer Social Links" className="mb-6 shadow-sm">
        <Typography.Paragraph type="secondary">
          Add as many links as you want, including multiple accounts on the same platform. Each row has its own label, URL, and React Icons selection.
        </Typography.Paragraph>
        <Form.List name="socialLinks">
          {(fields, { add, remove, move }) => (
            <>
              <div className="space-y-3">
                {fields.map(({ key, name }, index) => (
                  <div key={key} className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <Typography.Text strong>Social link {index + 1}</Typography.Text>
                      <div className="flex items-center gap-2">
                        <ReorderButtons index={index} total={fields.length} onMoveUp={() => move(index, index - 1)} onMoveDown={() => move(index, index + 1)} />
                        <Button danger size="small" icon={<DeleteOutlined />} onClick={() => remove(name)}>Remove</Button>
                      </div>
                    </div>
                    <Form.Item name={[name, 'id']} hidden><Input /></Form.Item>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_2fr_1fr]">
                      <Form.Item name={[name, 'label']} label="Label" rules={[{ required: true, message: 'Enter a link label' }]}>
                        <Input placeholder="e.g. WhatsApp Work" />
                      </Form.Item>
                      <Form.Item name={[name, 'url']} label="URL" rules={[{ required: true, message: 'Enter a URL' }]}>
                        <Input placeholder="https://… or mailto:…" />
                      </Form.Item>
                      <Form.Item name={[name, 'icon']} label="React Icon" rules={[{ required: true, message: 'Choose an icon' }]}>
                        <Select showSearch optionFilterProp="label" placeholder="Choose icon" options={SOCIAL_ICON_OPTIONS.map((option) => ({ value: option.value, label: option.label }))} />
                      </Form.Item>
                    </div>
                  </div>
                ))}
              </div>
              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                className="mt-4"
                onClick={() => add({ id: crypto.randomUUID(), label: '', url: '', icon: 'FaGlobe' })}
              >
                Add Social Link
              </Button>
            </>
          )}
        </Form.List>
        <div className="mt-5 grid gap-5 border-t border-[var(--line)] pt-4 sm:grid-cols-2">
          <Form.List name="emails">
            {(fields, { add, remove }) => (
              <div className="space-y-2">
                <Typography.Text strong>Email Addresses</Typography.Text>
                {fields.map(({ key, name }, index) => (
                  <div key={key} className="flex items-start gap-2">
                    <Form.Item name={name} className="mb-0 flex-1" rules={[{ type: 'email', message: 'Enter a valid email address' }]}>
                      <Input placeholder={index === 0 ? 'Primary email address' : 'Additional email address'} />
                    </Form.Item>
                    <Button danger aria-label={`Remove email ${index + 1}`} icon={<DeleteOutlined />} onClick={() => remove(name)} />
                  </div>
                ))}
                <Button type="dashed" block icon={<PlusOutlined />} onClick={() => add('')}>Add email address</Button>
              </div>
            )}
          </Form.List>
          <Form.List name="phoneNumbers">
            {(fields, { add, remove }) => (
              <div className="space-y-2">
                <Typography.Text strong>Phone Numbers</Typography.Text>
                {fields.map(({ key, name }, index) => (
                  <div key={key} className="flex items-start gap-2">
                    <Form.Item name={name} className="mb-0 flex-1">
                      <Input type="tel" placeholder={index === 0 ? 'Primary phone number' : 'Additional phone number'} />
                    </Form.Item>
                    <Button danger aria-label={`Remove phone ${index + 1}`} icon={<DeleteOutlined />} onClick={() => remove(name)} />
                  </div>
                ))}
                <Button type="dashed" block icon={<PlusOutlined />} onClick={() => add('')}>Add phone number</Button>
              </div>
            )}
          </Form.List>
        </div>
      </Card>

      {/* Theme & Visual Branding */}
      <Card
        title={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Paper, Ink &amp; Editorial Theme</span>
            <Tag color="volcano">Live Theme Engine</Tag>
          </div>
        }
        className="mb-6 shadow-sm"
      >
        <div className="mb-5 p-3 rounded-xl border border-[var(--line)] bg-[var(--surface)]">
          <Typography.Text strong style={{ fontSize: '12px', display: 'block', marginBottom: '8px' }}>
            Theme Presets · paper and night palettes:
          </Typography.Text>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'Classic Sumi-e', id: 'sumi-e', a: '#B33A2F', s: '#4A4741', t: '#171715', paper: '#F1EBDD', aged: '#E7DECD', white: '#F8F5EC', night: '#0B0B0A', ink: '#171715', nightInk: '#F1EBDD', glow: '#E87568', deep: '#9E2F26' },
              { name: 'Indigo Blueprint', id: 'blueprint', a: '#205C8B', s: '#3A5262', t: '#132C3B', paper: '#EDF2F3', aged: '#DAE3E6', white: '#F8FBFC', night: '#101A22', ink: '#14202A', nightInk: '#E9F1F5', glow: '#8EC8E8', deep: '#19496F' },
              { name: 'Moss & Paper', id: 'moss-paper', a: '#536A45', s: '#53574D', t: '#292C25', paper: '#F1F0E6', aged: '#E1E0D2', white: '#F7F6ED', night: '#171A15', ink: '#20231C', nightInk: '#EEEFE5', glow: '#B5C994', deep: '#405336' },
              { name: 'Sepia Scroll', id: 'sepia-scroll', a: '#8B3D2E', s: '#655548', t: '#382D24', paper: '#EFE4CF', aged: '#E2D2B6', white: '#F6EFDF', night: '#191713', ink: '#2B2119', nightInk: '#F5E9D3', glow: '#D88B6D', deep: '#713022' },
            ].map((preset) => (
              <Button
                key={preset.name}
                size="small"
                onClick={() => {
                  form.setFieldsValue({
                    themeConfig: {
                      ...form.getFieldValue('themeConfig'),
                      themePreset: preset.id as NonNullable<Profile['themeConfig']['themePreset']>,
                      accentColor: preset.a,
                      secondaryColor: preset.s,
                      tertiaryColor: preset.t,
                      sealColor: preset.a,
                      shuDeepColor: preset.deep,
                      shuGlowColor: preset.glow,
                      paperColor: preset.paper,
                      agedPaperColor: preset.aged,
                      paperWhiteColor: preset.white,
                      nightWaterColor: preset.night,
                      inkColor: preset.ink,
                      inkWetColor: preset.s,
                      inkSmokeColor: preset.s,
                      nightInkColor: preset.nightInk,
                    },
                  })
                  setDirty(true)
                }}
                style={{ borderColor: preset.a, color: preset.a }}
              >
                <span aria-hidden="true" className="mr-1 inline-flex items-center gap-0.5 align-middle">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: preset.a }} />
                  <span className="h-2.5 w-2.5 rounded-full border border-black/10" style={{ background: preset.paper }} />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: preset.night }} />
                </span>{preset.name}
              </Button>
            ))}
          </div>
        </div>

        <Form.Item noStyle shouldUpdate={(previous, current) => previous.themeConfig !== current.themeConfig}>
          {({ getFieldValue }) => {
            const theme = getFieldValue('themeConfig') as Profile['themeConfig'] | undefined
            return (
              <div className="mb-5">
                <Typography.Text strong>Theme studio preview</Typography.Text>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {[
                    { label: 'Paper mode', bg: theme?.paperColor || '#F1EBDD', ink: theme?.inkColor || '#171715', accent: theme?.sealColor || '#B33A2F' },
                    { label: 'Night mode', bg: theme?.nightWaterColor || '#0B0B0A', ink: theme?.nightInkColor || '#F1EBDD', accent: theme?.shuGlowColor || '#E87568' },
                  ].map((sample) => <div key={sample.label} className="border p-4" style={{ background: sample.bg, color: sample.ink, borderColor: sample.accent }}>
                    <p className="font-mono text-xs uppercase" style={{ color: sample.accent }}>{sample.label}</p>
                    <p className="mt-2 font-display text-2xl font-bold">{getFieldValue('name') || 'Portfolio'}</p>
                    <p className="mt-1 text-sm">Heading, body and accent preview</p>
                    <span className="mt-3 inline-block px-3 py-1 text-xs" style={{ background: sample.accent, color: sample.label === 'Paper mode' ? '#fff' : '#0B0B0A' }}>Primary action</span>
                  </div>)}
                </div>
              </div>
            )
          }}
        </Form.Item>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Form.Item
            name={['themeConfig', 'sealColor']}
            label="Primary Vermilion / Hanko Seal"
            getValueFromEvent={(c) => (typeof c === 'string' ? c : c.toHexString())}
          >
            <ColorPicker showText format="hex" />
          </Form.Item>
          <Form.Item
            name={['themeConfig', 'secondaryColor']}
            label="Secondary Ink Detail"
            getValueFromEvent={(c) => (typeof c === 'string' ? c : c.toHexString())}
          >
            <ColorPicker showText format="hex" />
          </Form.Item>
          <Form.Item
            name={['themeConfig', 'tertiaryColor']}
            label="Tertiary Ink Detail"
            getValueFromEvent={(c) => (typeof c === 'string' ? c : c.toHexString())}
          >
            <ColorPicker showText format="hex" />
          </Form.Item>
          {([
            ['paperColor', 'Washi paper'],
            ['agedPaperColor', 'Aged paper panels'],
            ['paperWhiteColor', 'Bleached paper sky'],
            ['nightWaterColor', 'Night water'],
            ['inkColor', 'Ink on paper'],
            ['inkWetColor', 'Wet ink'],
            ['inkSmokeColor', 'Ink smoke captions'],
            ['mistColor', 'Mist decoration'],
            ['mistLightColor', 'Mist on dark chapters'],
            ['nightInkColor', 'Ink on night water'],
            ['shuDeepColor', 'Dried vermilion'],
            ['shuGlowColor', 'Lantern vermilion'],
            ['goldColor', 'Rare crest accent'],
          ] as const).map(([key, label]) => (
            <Form.Item
              key={key}
              name={['themeConfig', key]}
              label={label}
              getValueFromEvent={(color) => (typeof color === 'string' ? color : color.toHexString())}
            >
              <ColorPicker showText format="hex" />
            </Form.Item>
          ))}
        </div>

        <div className="mt-4 grid gap-4 border-t border-[var(--line)] pt-4 sm:grid-cols-2">
          {([
            ['heroArtworkUrl', 'Desktop Hero Artwork'],
            ['heroArtworkMobileUrl', 'Mobile Hero Artwork'],
            ['footerArtworkUrl', 'Footer Artwork'],
          ] as const).map(([field, label]) => (
            <div key={field} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
              <Form.Item name={['themeConfig', field]} label={label} className="mb-0 min-w-0">
                <Input placeholder="/art/ronin-hero.webp" />
              </Form.Item>
              <Upload
                accept="image/png,image/jpeg,image/webp,image/avif,.png,.jpg,.jpeg,.webp,.avif"
                showUploadList={false}
                customRequest={async (options: CustomRequestOption) => {
                  const { file, onSuccess, onError } = options
                  try {
                    await uploadThemeArtwork(file as Blob, field)
                    onSuccess?.('ok')
                  } catch (error) {
                    message.error('Artwork upload failed')
                    onError?.(error as Error)
                  }
                }}
              >
                <Button icon={<UploadOutlined />} loading={uploadingArtwork}>Upload</Button>
              </Upload>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 mt-2">
          <Form.Item name={['themeConfig', 'brandShort']} label="Header Brand Mark (Logo Name)">
            <Input placeholder="HARSH" />
          </Form.Item>
          <Form.Item name={['themeConfig', 'brandTagline']} label="Header Brand Subtitle">
            <Input placeholder="// SOFTWARE ARCHITECT" />
          </Form.Item>
        </div>

        <div className="mt-4 pt-4 border-t border-[var(--line)] space-y-4">
          <Typography.Text strong style={{ fontSize: '13px', display: 'block' }}>
            Browser Favicon &amp; Mobile App (PWA) Icon
          </Typography.Text>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto] items-start">
            <Form.Item
              name={['siteMeta', 'faviconUrl']}
              label="Favicon / App Icon URL"
              extra="Upload a PNG/ICO/WebP icon (recommended 512x512 PNG) or leave blank for default."
            >
              <Input placeholder="/favicon.svg or /api/uploads/..." />
            </Form.Item>

            <Form.Item label="Upload Icon">
              <Upload
                accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,.ico"
                showUploadList={false}
                customRequest={async (options: CustomRequestOption) => {
                  const { file, onSuccess, onError } = options
                  setUploadingFavicon(true)
                  const body = new FormData()
                  body.append('file', file as Blob)
                  try {
                    const { data } = await adminClient(token).post<{ url: string }>(
                      '/api/admin/upload',
                      body,
                      { headers: { 'Content-Type': 'multipart/form-data' } },
                    )
                    form.setFieldValue(['siteMeta', 'faviconUrl'], data.url)
                    setDirty(true)
                    message.success('Favicon uploaded — click Save Profile to publish')
                    onSuccess?.('ok')
                  } catch (err) {
                    message.error('Icon upload failed')
                    onError?.(err as Error)
                  } finally {
                    setUploadingFavicon(false)
                  }
                }}
              >
                <Button icon={<UploadOutlined />} loading={uploadingFavicon}>
                  Upload Icon
                </Button>
              </Upload>
            </Form.Item>

            <Form.Item
              shouldUpdate={(prev: Profile, cur: Profile) =>
                prev.siteMeta?.faviconUrl !== cur.siteMeta?.faviconUrl
              }
              label="Icon Preview"
            >
              {({ getFieldValue }) => {
                const iconUrl =
                  (getFieldValue(['siteMeta', 'faviconUrl']) as string) || '/icon-192.png'
                return (
                  <div className="h-12 w-12 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 shadow-inner">
                    <img
                      src={iconUrl}
                      alt="Favicon preview"
                      className="h-full w-full object-contain rounded-lg"
                      onError={(e) => {
                        e.currentTarget.src = '/icon-192.png'
                      }}
                    />
                  </div>
                )
              }}
            </Form.Item>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name={['siteMeta', 'appName']} label="Mobile App Full Name (PWA)">
              <Input placeholder="Harsh Mani Singh — Full-Stack Engineer & Author" />
            </Form.Item>
            <Form.Item name={['siteMeta', 'appShortName']} label="Mobile App Home Screen Name">
              <Input placeholder="Harsh.dev" />
            </Form.Item>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-2 pt-4 border-t border-[var(--line)]">
          <Form.Item
            name={['themeConfig', 'defaultLowFx']}
            label="Default Calm / Low-FX Mode (Disable heavy canvas animations by default)"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name={['themeConfig', 'enableCustomCursor']}
            label="Enable Custom Arc Cursor by default on Desktop"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name={['themeConfig', 'enableAurora']}
            label="Enable Ambient Ink Wash"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name={['themeConfig', 'auroraColor']}
            label="Wash Tint Color"
            getValueFromEvent={(color) => (typeof color === 'string' ? color : color.toHexString())}
          >
            <ColorPicker showText format="hex" />
          </Form.Item>
          <Form.Item
            name={['themeConfig', 'cursorColor']}
            label="Cursor Core & Ring Color"
            getValueFromEvent={(color) => (typeof color === 'string' ? color : color.toHexString())}
          >
            <ColorPicker showText format="hex" />
          </Form.Item>
          <Form.Item
            name={['themeConfig', 'cursorHoverColor']}
            label="Cursor Interactive / Hover Color"
            getValueFromEvent={(color) => (typeof color === 'string' ? color : color.toHexString())}
          >
            <ColorPicker showText format="hex" />
          </Form.Item>
          <Form.Item
            name={['themeConfig', 'enableWaterRipple']}
            label="Enable Water Refraction on Pointer"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item name={['themeConfig', 'openingEnabled']} label="First-Visit Ink Opening" valuePropName="checked"><Switch /></Form.Item>
          <Form.Item name={['themeConfig', 'enableInkCursor']} label="Ink Trail on Desktop Pointer" valuePropName="checked"><Switch /></Form.Item>
          <Form.Item name={['themeConfig', 'enableParallax']} label="Hero and Chapter Parallax" valuePropName="checked"><Switch /></Form.Item>
          <Form.Item name={['themeConfig', 'enableChapterWipes']} label="Chapter Sword-Stroke Wipes" valuePropName="checked"><Switch /></Form.Item>
          <Form.Item name={['themeConfig', 'enableAmbientMotion']} label="Ambient Artwork Motion" valuePropName="checked"><Switch /></Form.Item>
          <Form.Item name={['themeConfig', 'enableSmoothScroll']} label="Lenis Smooth Scroll" valuePropName="checked"><Switch /></Form.Item>
          <Form.Item name={['themeConfig', 'soundDefaultEnabled']} label="Start Music Automatically (off by default)" valuePropName="checked"><Switch /></Form.Item>
          <Form.Item
            name={['themeConfig', 'waterRippleStrength']}
            label="Water Refraction Strength (0–24)"
          >
            <InputNumber min={0} max={24} step={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name={['themeConfig', 'typographyStyle']} label="Typography Style">
            <Select options={[
              { value: 'sumi-e', label: 'Sumi-e · Cormorant / Zen Kaku / JetBrains' },
              { value: 'editorial', label: 'Editorial serif headings' },
              { value: 'modern', label: 'Modern sans headings' },
            ]} />
          </Form.Item>
          <Form.Item name={['themeConfig', 'openingDurationMs']} label="Opening Length (2.5–3.5 seconds)">
            <InputNumber min={2500} max={3500} step={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name={['themeConfig', 'parallaxStrength']} label="Parallax Strength (0–16)">
            <Slider min={0} max={16} step={1} />
          </Form.Item>
          <Form.Item name={['themeConfig', 'inkTrailStrength']} label="Ink Trail Strength (0–100)">
            <Slider min={0} max={100} step={1} />
          </Form.Item>
        </div>

        <div className="mt-4 pt-4 border-t border-[var(--line)]">
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item
              name={['themeConfig', 'nightStartHour']}
              label="Night Mode Starts At (Evening)"
            >
              <Select options={HOUR_OPTIONS} placeholder="19:00" />
            </Form.Item>
            <Form.Item
              name={['themeConfig', 'nightEndHour']}
              label="Daybreak Mode Starts At (Morning)"
            >
              <Select options={HOUR_OPTIONS} placeholder="08:00" />
            </Form.Item>
          </div>
        </div>
      </Card>

      <Card title="Portfolio Music Player" className="mb-5">
        <p className="mb-4 text-sm text-[var(--muted)]">
          Upload an audio track or paste a direct audio file URL. YouTube watch links are videos and cannot be used as an audio-only track here. Click Save Profile Changes after uploading.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Form.Item
            name={['musicConfig', 'enabled']}
            label="Show Music Disc on Site"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item name={['musicConfig', 'title']} label="Track Label">
            <Input placeholder="Featured track" maxLength={80} />
          </Form.Item>
          <Form.Item name={['musicConfig', 'audioUrl']} label="Audio File URL / Path">
            <Input placeholder="/api/uploads/your-track.mp3 or https://.../track.mp3" />
          </Form.Item>
          <Form.Item
            label="Site Playback Volume"
            extra="Saved default volume for visitors. Stop and Play remain under visitor control."
          >
            <div>
              <Slider
                min={0}
                max={100}
                step={1}
                marks={{ 0: '0%', 20: '20%', 50: '50%', 100: '100%' }}
                value={musicVolume}
                onChange={(value) => {
                  const nextVolume = Array.isArray(value) ? value[0] : value
                  setMusicVolume(nextVolume)
                  form.setFieldValue(['musicConfig', 'volume'], nextVolume)
                  setDirty(true)
                }}
              />
              <span className="font-mono text-xs font-semibold text-[var(--accent)]">{musicVolume}%</span>
            </div>
          </Form.Item>
          <Form.Item label="Upload Music File" extra="MP3, M4A, OGG, WAV, AAC, or WebM audio · max 20 MB">
            <Upload
              accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/x-wav,audio/aac,audio/webm,.mp3,.m4a,.ogg,.wav,.aac,.webm"
              showUploadList={false}
              customRequest={async (options: CustomRequestOption) => {
                const { file, onSuccess, onError } = options
                setUploadingMusic(true)
                const body = new FormData()
                body.append('file', file as Blob)
                try {
                  const { data } = await adminClient(token).post<{ url: string }>(
                    '/api/admin/upload', body, { headers: { 'Content-Type': 'multipart/form-data' } },
                  )
                  form.setFieldValue(['musicConfig', 'audioUrl'], data.url)
                  setDirty(true)
                  message.success('Music uploaded — save profile changes to publish')
                  onSuccess?.('ok')
                } catch (err) {
                  message.error('Music upload failed')
                  onError?.(err as Error)
                } finally {
                  setUploadingMusic(false)
                }
              }}
            >
              <Button icon={<UploadOutlined />} loading={uploadingMusic}>Upload Audio</Button>
            </Upload>
          </Form.Item>
        </div>
      </Card>

      <Card title="Floating Marquee & Background Typography" className="mb-5">
        <p className="mb-4 text-sm text-[var(--muted)]">
          Edit the quiet editorial words and scrolling background ribbons behind the portfolio. Add or remove phrases with Enter, then save profile changes.
        </p>
        <div className="grid gap-x-5 sm:grid-cols-2">
          <Form.Item name={['kineticTypography', 'watermarks']} label="Large Background Watermarks">
            <Select mode="tags" tokenSeparators={[',']} placeholder="ARCHITECT, SYSTEMS, FULLSTACK" />
          </Form.Item>
          <Form.Item name={['kineticTypography', 'marqueeTrack1']} label="Marquee Track 1">
            <Select mode="tags" tokenSeparators={[',']} placeholder="Portfolio name, role, experience" />
          </Form.Item>
          <Form.Item name={['kineticTypography', 'marqueeTrack2']} label="Marquee Track 2">
            <Select mode="tags" tokenSeparators={[',']} placeholder="Technologies and systems" />
          </Form.Item>
          <Form.Item name={['kineticTypography', 'marqueeTrack3']} label="Marquee Track 3">
            <Select mode="tags" tokenSeparators={[',']} placeholder="Engineering highlights" />
          </Form.Item>
          <Form.Item name={['kineticTypography', 'ribbonLeft']} label="Left Edge Ribbon (Desktop)">
            <Select mode="tags" tokenSeparators={[',']} placeholder="Short vertical labels" />
          </Form.Item>
          <Form.Item name={['kineticTypography', 'ribbonRight']} label="Right Edge Ribbon (Desktop)">
            <Select mode="tags" tokenSeparators={[',']} placeholder="Short vertical labels" />
          </Form.Item>
        </div>
      </Card>

      {/* Education History */}
      <Card
        title={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Academic Background</span>
            <Tag color="cyan">Degrees</Tag>
          </div>
        }
        className="mb-6 shadow-sm"
      >
        <Form.List name="education">
          {(fields, { add, remove, move }) => (
            <>
              <div className="space-y-4">
                {fields.map(({ key, ...field }, index) => (
                  <div
                    key={key}
                    className="p-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] relative"
                  >
                    <div className="flex items-center justify-between mb-3 gap-2">
                      <span className="text-xs font-mono font-bold text-[var(--accent)]">
                        DEGREE #{index + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <ReorderButtons
                          index={index}
                          total={fields.length}
                          onMoveUp={() => move(index, index - 1)}
                          onMoveDown={() => move(index, index + 1)}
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

                    <div className="grid gap-3 sm:grid-cols-3">
                      <Form.Item
                        {...field}
                        name={[field.name, 'degree']}
                        label="Degree Title"
                        rules={[{ required: true, message: 'Degree title required' }]}
                      >
                        <Input placeholder="e.g. MCA" />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'school']}
                        label="University / Institution"
                        rules={[{ required: true, message: 'Institution required' }]}
                      >
                        <Input placeholder="e.g. Bundelkhand University" />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'years']} label="Graduation Years">
                        <Input placeholder="e.g. 2021 – 2023" />
                      </Form.Item>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                onClick={() => add({ id: crypto.randomUUID(), degree: '', school: '', years: '' })}
                className="mt-4"
                size="large"
              >
                Add Academic Degree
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
          Save Profile Changes
        </Button>
      </div>
    </Form>
  )
}
