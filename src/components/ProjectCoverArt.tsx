import type { ProjectItem } from '@/types/content'

/** Original drafting illustration built from the project's documented modules. */
export default function ProjectCoverArt({ project }: { project: ProjectItem }) {
  const modules = (project.modules || []).slice(0, 4)
  const seed = [...project.id].reduce((n, c) => n + c.charCodeAt(0), 0)
  const patternId = `cover-hatch-${project.id.replace(/[^a-z0-9-]/gi, '')}`
  return <div className="project-ink-art" aria-hidden="true">
    <svg viewBox="0 0 480 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <pattern id={patternId} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d="M0 0V5" stroke="currentColor" strokeWidth="1" opacity=".36" />
        </pattern>
      </defs>
      <g stroke="currentColor" fill="none" strokeWidth=".7" opacity=".24">
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * 40} 0V250`} />)}
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M0 ${i * 40}H480`} />)}
        <circle cx="375" cy="68" r="39" /><circle cx="375" cy="68" r="32" />
      </g>
      <g stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5">
        {Array.from({ length: Math.max(2, modules.length) }, (_, i) => {
          const x = 70 + i * 84
          const y = 126 - ((seed + i * 17) % 37)
          const height = 158 - y
          return <g key={i}>
            <path d={`M${x} ${y}l37 -18 38 18 -38 18Z`} fill="var(--cover-paper)" />
            <path d={`M${x} ${y}v${height}l37 18v-${height}Z`} fill="var(--cover-paper)" />
            <path d={`M${x + 37} ${y + 18}l38 -18v${height}l-38 18Z`} fill={`url(#${patternId})`} />
            {Array.from({ length: 3 }, (_, j) => <path key={j} d={`M${x + 6 + j * 10} ${y + 10 + j * 5}v${Math.max(5, height - 9)}`} strokeWidth=".7" />)}
          </g>
        })}
        <path d="M35 188L240 235 450 176M35 194L240 241 450 182" fill="none" opacity=".65" />
        <path d="M23 211Q140 184 238 219T459 205" fill="none" opacity=".35" />
      </g>
      <path d="M18 30v-13h18M444 17h18v13M18 220v13h18M444 233h18v-13" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
    <span className="project-ink-art__label">SYSTEM PLATE / {String(modules.length).padStart(2, '0')} MODULES</span>
  </div>
}
