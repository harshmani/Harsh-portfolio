'use client'

import { AntdRegistry } from '@ant-design/nextjs-registry'
import { App as AntdApp, ConfigProvider, theme as antdTheme } from 'antd'
import { ReactNode } from 'react'
import { useAppSelector } from '@/store/hooks'

export default function AdminProviders({ children }: { children: ReactNode }) {
  const mode = useAppSelector((s) => s.theme.mode)
  const isNight = mode === 'night'
  const profile = useAppSelector((s) => s.content.profile)
  const accentColor =
    profile?.themeConfig?.accentColor || (isNight ? '#ff4d57' : '#d61f26')

  return (
    <AntdRegistry>
      <ConfigProvider
        theme={{
          algorithm: isNight ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
          token: {
            colorPrimary: accentColor,
            fontFamily: 'var(--font-sans)',
          },
        }}
      >
        <AntdApp>{children}</AntdApp>
      </ConfigProvider>
    </AntdRegistry>
  )
}
