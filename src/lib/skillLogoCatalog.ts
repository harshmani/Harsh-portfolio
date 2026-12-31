import type { SkillLogoConfig, SkillsData } from '@/types/content'

// Asset identifiers, not portfolio content. The selected identifiers and colors
// are stored with the skills document and can be changed in Admin.
const entries: Array<[string, string, string, RegExp]> = [
  ['github-copilot', 'GitHub Copilot', '#64748b', /github copilot/i],
  ['github', 'GitHub', '#8492a6', /github/i],
  ['react', 'React', '#149eca', /react/i],
  ['redux', 'Redux', '#764abc', /redux/i],
  ['nextjs', 'Next.js', '#8492a6', /next\.?js/i],
  ['typescript', 'TypeScript', '#3178c6', /typescript/i],
  ['javascript', 'JavaScript', '#c5a600', /javascript/i],
  ['html', 'HTML5', '#e34f26', /html/i],
  ['tailwind', 'Tailwind CSS', '#06a6bd', /tailwind/i],
  ['bootstrap', 'Bootstrap', '#7952b3', /bootstrap/i],
  ['css', 'CSS3', '#2876c5', /css3|css$/i],
  ['node', 'Node.js', '#579c43', /node\.?js/i],
  ['express', 'Express', '#8492a6', /express/i],
  ['csharp', 'C#', '#8b5fc7', /c#|csharp/i],
  ['dotnet', '.NET', '#7952b3', /asp\.net|\.net/i],
  ['ffmpeg', 'FFmpeg', '#319449', /ffmpeg/i],
  ['mongodb', 'MongoDB', '#35a56b', /mongodb/i],
  ['database', 'Database', '#6589aa', /sql|database/i],
  ['ant-design', 'Ant Design', '#1677ff', /ant design/i],
  ['material', 'Material UI', '#1683df', /material ui/i],
  ['chartjs', 'Chart.js', '#d95168', /chart\.js/i],
  ['figma', 'Figma', '#a259ff', /figma/i],
  ['jest', 'Jest', '#c44560', /jest/i],
  ['eslint', 'ESLint', '#5b55c5', /eslint/i],
  ['prettier', 'Prettier', '#a96aa5', /prettier/i],
  ['vscode', 'VS Code', '#1688cf', /vs code|visual studio code/i],
  ['webpack', 'Webpack', '#459ed1', /webpack/i],
  ['postman', 'Postman', '#ed6b37', /postman/i],
  ['npm', 'npm', '#cb3837', /npm/i],
  ['axios', 'Axios', '#7954c8', /axios/i],
  ['git', 'Git', '#e85b40', /^git$/i],
  ['docker', 'Docker', '#2489d9', /docker/i],
  ['security', 'Security', '#a47c48', /jwt|auth|security/i],
  ['api', 'API', '#6589aa', /api|rest/i],
  ['network', 'Network', '#6589aa', /sync|network|pipeline/i],
  ['code', 'Code', '#8492a6', /$^/],
]

export const SKILL_LOGO_OPTIONS = entries.map(([value, label]) => ({ value, label }))
export const SKILL_LOGO_IDS = new Set(entries.map(([id]) => id))

// Legacy skills without a saved logo receive a suggestion until saved in Admin.
export function suggestSkillLogo(name: string): SkillLogoConfig {
  const match = entries.find(([, , , pattern]) => pattern.test(name)) || entries[entries.length - 1]
  return { icon: match[0], color: match[2] }
}

export function withSkillLogos(skills: SkillsData): SkillsData {
  const names = [...(skills.categories || []).flatMap((category) => category.items || []), ...(skills.currentlyLearning || [])]
  const logos = Object.fromEntries(names.filter(Boolean).map((name) => {
    const saved = skills.logos?.[name]
    const fallback = suggestSkillLogo(name)
    const icon = saved && SKILL_LOGO_IDS.has(saved.icon) ? saved.icon : fallback.icon
    const color = saved?.color && /^#[0-9a-f]{6}$/i.test(saved.color) ? saved.color : fallback.color
    return [name, { icon, color }]
  }))
  return { ...skills, logos }
}
