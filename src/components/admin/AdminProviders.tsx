'use client'

import { AntdRegistry } from '@ant-design/nextjs-registry'
import { App as AntdApp, ConfigProvider, theme as antdTheme } from 'antd'
import { ReactNode } from 'react'
import { useAppSelector } from '@/store/hooks'

export default function AdminProviders({ children }: { children: ReactNode }) {
  const mode = useAppSelector((s) => s.theme.mode)
  const themeConfig = useAppSelector((s) => s.content.profile?.themeConfig)
  const isNight = mode === 'night'
  const savedInkAccent = themeConfig?.sealColor || themeConfig?.accentColor
  const hasCustomAccent = Boolean(savedInkAccent && /^#[0-9a-f]{6}$/i.test(savedInkAccent))
  const colorPrimary = hasCustomAccent ? savedInkAccent! : '#B33A2F'
  const colorTextLightSolid = '#FFFFFF'

  return (
    <AntdRegistry>
      <ConfigProvider
        theme={{
          algorithm: isNight ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
          token: {
            colorPrimary,
            colorTextLightSolid,
            fontFamily: 'var(--font-sans)',
            colorBgBase: 'var(--bg)',
            colorBgContainer: 'var(--surface)',
            colorBgElevated: 'var(--bg-elevated)',
            colorBgLayout: 'var(--bg)',
            colorText: 'var(--text)',
            colorTextSecondary: 'var(--text-secondary)',
            colorBorder: 'var(--line)',
            borderRadius: 8,
          },
          components: {
            Button: {
              primaryColor: colorTextLightSolid,
            },
          },
        }}
      >
        <AntdApp>{children}</AntdApp>
      </ConfigProvider>
    </AntdRegistry>
  )
}
