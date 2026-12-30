import {
  SiAntdesign, SiAxios, SiBootstrap, SiChartdotjs, SiDocker, SiDotnet, SiEslint,
  SiExpress, SiFfmpeg, SiFigma, SiGit, SiGithub, SiGithubcopilot, SiHtml5,
  SiJest, SiJavascript, SiMaterialdesign, SiMongodb, SiNextdotjs, SiNodedotjs,
  SiNpm, SiPostman, SiPrettier, SiReact, SiRedux, SiTailwindcss, SiTypescript, SiWebpack,
} from 'react-icons/si'
import { TbBrandCss3, TbBrandCSharp, TbBrandVscode, TbDatabase, TbApi, TbCode, TbShieldLock, TbNetwork } from 'react-icons/tb'
import type { IconType } from 'react-icons'

// Match specific technologies first. Skills without a brand use a category symbol.
const logos: Array<[RegExp, IconType, string]> = [
  [/github copilot/i, SiGithubcopilot, '#64748b'],
  [/github/i, SiGithub, '#8492a6'],
  [/react/i, SiReact, '#149eca'],
  [/redux/i, SiRedux, '#764abc'],
  [/next\.?js/i, SiNextdotjs, '#8492a6'],
  [/typescript/i, SiTypescript, '#3178c6'],
  [/javascript/i, SiJavascript, '#c5a600'],
  [/html/i, SiHtml5, '#e34f26'],
  [/tailwind/i, SiTailwindcss, '#06a6bd'],
  [/bootstrap/i, SiBootstrap, '#7952b3'],
  [/css3|css$/i, TbBrandCss3, '#2876c5'],
  [/node\.?js/i, SiNodedotjs, '#579c43'],
  [/express/i, SiExpress, '#8492a6'],
  [/c#|csharp/i, TbBrandCSharp, '#8b5fc7'],
  [/asp\.net|\.net/i, SiDotnet, '#7952b3'],
  [/ffmpeg/i, SiFfmpeg, '#319449'],
  [/mongodb/i, SiMongodb, '#35a56b'],
  [/sql server|database|sql/i, TbDatabase, '#6589aa'],
  [/ant design/i, SiAntdesign, '#1677ff'],
  [/material ui/i, SiMaterialdesign, '#1683df'],
  [/chart\.js/i, SiChartdotjs, '#d95168'],
  [/figma/i, SiFigma, '#a259ff'],
  [/jest/i, SiJest, '#c44560'],
  [/eslint/i, SiEslint, '#5b55c5'],
  [/prettier/i, SiPrettier, '#a96aa5'],
  [/vs code|visual studio code/i, TbBrandVscode, '#1688cf'],
  [/webpack/i, SiWebpack, '#459ed1'],
  [/postman/i, SiPostman, '#ed6b37'],
  [/npm/i, SiNpm, '#cb3837'],
  [/axios/i, SiAxios, '#7954c8'],
  [/^git$/i, SiGit, '#e85b40'],
  [/docker/i, SiDocker, '#2489d9'],
  [/jwt|auth|security/i, TbShieldLock, '#a47c48'],
  [/api|rest/i, TbApi, '#6589aa'],
  [/sync|network|pipeline/i, TbNetwork, '#6589aa'],
]

export default function SkillLogo({ name, size = 22 }: { name: string; size?: number }) {
  const match = logos.find(([pattern]) => pattern.test(name))
  const Icon = match?.[1] || TbCode
  return (
    <span className="skill-logo" aria-hidden="true" style={{ color: match?.[2] || 'var(--accent)' }}>
      <Icon size={size} focusable="false" />
    </span>
  )
}
