import {
  SiAntdesign, SiAxios, SiBootstrap, SiChartdotjs, SiDocker, SiDotnet, SiEslint,
  SiExpress, SiFfmpeg, SiFigma, SiGit, SiGithub, SiGithubcopilot, SiHtml5,
  SiJest, SiJavascript, SiMaterialdesign, SiMongodb, SiNextdotjs, SiNodedotjs,
  SiNpm, SiPostman, SiPrettier, SiReact, SiRedux, SiTailwindcss, SiTypescript, SiWebpack,
} from 'react-icons/si'
import { TbBrandCss3, TbBrandCSharp, TbBrandVscode, TbDatabase, TbApi, TbCode, TbShieldLock, TbNetwork } from 'react-icons/tb'
import type { IconType } from 'react-icons'
import type { SkillLogoConfig } from '@/types/content'

const icons: Record<string, IconType> = {
  'github-copilot': SiGithubcopilot, github: SiGithub, react: SiReact, redux: SiRedux,
  nextjs: SiNextdotjs, typescript: SiTypescript, javascript: SiJavascript, html: SiHtml5,
  tailwind: SiTailwindcss, bootstrap: SiBootstrap, css: TbBrandCss3, node: SiNodedotjs,
  express: SiExpress, csharp: TbBrandCSharp, dotnet: SiDotnet, ffmpeg: SiFfmpeg,
  mongodb: SiMongodb, database: TbDatabase, 'ant-design': SiAntdesign, material: SiMaterialdesign,
  chartjs: SiChartdotjs, figma: SiFigma, jest: SiJest, eslint: SiEslint, prettier: SiPrettier,
  vscode: TbBrandVscode, webpack: SiWebpack, postman: SiPostman, npm: SiNpm, axios: SiAxios,
  git: SiGit, docker: SiDocker, security: TbShieldLock, api: TbApi, network: TbNetwork, code: TbCode,
}

export default function SkillLogo({ logo, size = 22 }: { logo?: SkillLogoConfig; size?: number }) {
  const Icon = icons[logo?.icon || 'code'] || TbCode
  return (
    <span className="skill-logo" aria-hidden="true" style={{ color: logo?.color || 'var(--accent)' }}>
      <Icon size={size} focusable="false" />
    </span>
  )
}
