'use client'

import { AntdRegistry } from '@ant-design/nextjs-registry'
import { App as AntdApp, ConfigProvider, theme as antdTheme } from 'antd'
import { ReactNode } from 'react'
import { useAppSelector } from '@/store/hooks'

export default function AdminProviders({ children }: { children: ReactNode }) {
  const mode = useAppSelector((s) => s.theme.mode)
  const isNight = mode === 'night'
  const colorPrimary = isNight ? '#F7F6F1' : '#234B90'
  const colorTextLightSolid = isNight ? '#090D16' : '#FCFBF7'

  return (
    <AntdRegistry>
      <ConfigProvider
        theme={{
          algorithm: isNight ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
          token: {
            colorPrimary,
            colorTextLightSolid,
            fontFamily: 'var(--font-sans)',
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
