import {
  AboutLabelsConfig,
  AnalyticsData,
  FooterConfig,
  HeroLabelsConfig,
  ReorderableSectionKey,
  ResumeTrack,
  SectionHeadingsMap,
  SectionVisibility,
  SeoConfig,
  SiteMetaConfig,
} from '@/types/content'

export const DEFAULT_SECTION_VISIBILITY: SectionVisibility = {
  hero: true,
  about: true,
  achievements: true,
  skills: true,
  learning: true,
  experience: true,
  projects: true,
  anime: true,
  novels: true,
  contact: true,
}

export const DEFAULT_SECTION_ORDER: ReorderableSectionKey[] = [
  'about',
  'achievements',
  'skills',
  'learning',
  'experience',
  'projects',
  'anime',
  'novels',
  'contact',
]

export function mergeSectionOrder(saved?: readonly ReorderableSectionKey[]): ReorderableSectionKey[] {
  const merged: ReorderableSectionKey[] = []
  for (const key of saved || []) {
    if (DEFAULT_SECTION_ORDER.includes(key) && !merged.includes(key)) merged.push(key)
  }
  DEFAULT_SECTION_ORDER.forEach((key, index) => {
    if (merged.includes(key)) return
    const nextDefault = DEFAULT_SECTION_ORDER.slice(index + 1).find((next) => merged.includes(next))
    const insertAt = nextDefault ? merged.indexOf(nextDefault) : merged.length
    merged.splice(insertAt, 0, key)
  })
  return merged
}

export const DEFAULT_ANALYTICS: AnalyticsData = {
  pageViews: 0,
  resumeDownloads: 0,
  novelReads: {},
  projectClicks: {},
  projectDetailViews: 0,
  contactSubmissions: 0,
  updatedAt: '',
}

export const DEFAULT_SECTION_HEADINGS: Required<{
  [K in keyof SectionHeadingsMap]: Required<{
    filmStripLabel: string
    eyebrow: string
    title: string
    kicker: string
  }>
}> = {
  about: {
    filmStripLabel: 'SEC // 01 · ORIGIN ARC & PHILOSOPHY',
    eyebrow: 'Origin Arc // プロフィール',
    title: 'Builder Profile & Philosophy',
    kicker:
      'A software engineer shaped by architectural thinking, distributed system patterns, and the relentless drive to ship high-stakes systems.',
  },
  achievements: {
    filmStripLabel: 'SEC // 02 · PRODUCTION WINS & TELEMETRY',
    eyebrow: 'Power Telemetry // 実績',
    title: 'Production Scale & Impact',
    kicker:
      'Measured milestones achieved across mission-critical enterprise systems — payroll engines, real-time sync, database optimization, and high-throughput streaming.',
  },
  skills: {
    filmStripLabel: 'SEC // 03 · ARSENAL & TECH STACK',
    eyebrow: 'Loadout // スキルセット',
    title: 'Technical Arsenal & Stack',
    kicker:
      'Languages, distributed frameworks, cloud architectures, and databases leveraged across production builds.',
  },
  learning: {
    filmStripLabel: 'SEC // 04 · CURRENT STUDIES',
    eyebrow: 'Learning Log // 学習中',
    title: 'Currently Learning',
    kicker: 'New tools, ideas, and systems I’m exploring right now.',
  },
  experience: {
    filmStripLabel: 'SEC // 05 · CAREER TIMELINE',
    eyebrow: 'Career Timeline // 経歴ログ',
    title: 'Battle-Tested Experience',
    kicker:
      'Track record of architecting, scaling, and maintaining mission-critical platforms across tech enterprises.',
  },
  projects: {
    filmStripLabel: 'SEC // 06 · SHIPPED PLATFORMS & BUILDS',
    eyebrow: 'Architected Platforms // 開発プロジェクト',
    title: 'Featured Systems & Projects',
    kicker:
      'Production platforms, distributed modules, and high-performance business applications engineered from scratch.',
  },
  anime: {
    filmStripLabel: 'SEC // 07 · ANIME VAULT & STORY CANON',
    eyebrow: 'Anime Vault // 世界観',
    title: 'Watched Series & Canon',
    kicker:
      'Curated database of masterclass anime series, manga adaptations, and psychological epics that fuel my engineering mindset and creative architecture.',
  },
  novels: {
    filmStripLabel: 'SEC // 08 · NOVEL CODEX & MANUSCRIPTS',
    eyebrow: 'Novel Codex // 小説',
    title: 'Story Ideas & Original Manuscripts',
    kicker:
      'Original light-novel concepts, cyberpunk thrillers, and philosophical sci-fi — stored page by page as encrypted JSON. Open a title to read the manuscript.',
  },
  contact: {
    filmStripLabel: 'SEC // 09 · TRANSMISSION LINK',
    eyebrow: 'Transmission Link // 連絡窓口',
    title: 'Initiate Direct Uplink',
    kicker:
      'Available for full-time software engineering roles, high-scale architecture consulting, and product engineering initiatives.',
  },
}

export const DEFAULT_HERO_LABELS: Required<HeroLabelsConfig> = {
  jpBadge: '// 新世紀・開発',
  experienceLabel: 'Engineering',
  systemUptimeLabel: 'System Uptime',
  animeLoggedLabel: 'Anime Logged',
  resumeButtonLabel: 'Download CV',
  projectsButtonLabel: 'Projects',
  animeButtonLabel: 'Anime Vault',
  scrollCueLabel: 'Explore Profile',
  portraitHudTop: 'ARCHITECT // LVL.99',
  portraitHudBottom: 'FULL-STACK DEV',
  portraitCornerTag: 'OTAKU BUILDER',
  portraitOverlayLabel: 'Creator Profile',
  portraitOverlayNote:
    'Building scalable, mission-critical systems with anime-tier dedication and focus.',
}

export const DEFAULT_ABOUT_LABELS: Required<AboutLabelsConfig> = {
  ethosBadge: 'ENGINEERING ETHOS',
  specialtyLabel: 'SPECIALTY: DISTRIBUTED ARCHITECTURE & ERP',
  levelTag: '// LVL.99 BUILDER',
  academicBadge: 'Academic Foundation',
  classOfLabel: 'CLASS OF',
}

export const DEFAULT_FOOTER_CONFIG: Required<FooterConfig> = {
  copyrightNote: 'All systems operational.',
  statusText: 'STATUS // 200 OK',
}

export const DEFAULT_SITE_META: Required<SiteMetaConfig> = {
  siteTitle: 'Harsh Mani Singh — Software Developer | Aspiring Software Architect',
  siteDescription:
    'Harsh Mani Singh — Software Developer aspiring to grow into software architecture. ERP, HRMS, and real-time platforms.',
  faviconUrl: '',
  appName: 'Harsh Mani Singh — Full-Stack Engineer & Author',
  appShortName: 'Harsh.dev',
}

export const DEFAULT_SEO_CONFIG: Required<SeoConfig> = {
  canonicalBaseUrl: '',
  robotsEnabled: true,
  robotsRules: [
    {
      userAgent: '*',
      allow: ['/'],
      disallow: ['/admin', '/admin/', '/api', '/api/'],
    },
  ],
  robotsIncludeSitemap: true,
  robotsIncludeYmlSitemap: true,
  sitemapEnabled: true,
  sitemapIncludeHome: true,
  sitemapIncludeResume: true,
  sitemapIncludeProjects: true,
  sitemapIncludeNovels: true,
  sitemapIncludeNotes: true,
  sitemapExcludedPaths: [],
  sitemapExtraUrls: [],
  testingFactor: {
    lastRunAt: '',
    targetUrls: [
      '/',
      '/resume',
      '/notes',
      '/notes/note-ffmpeg-rtsp-recovery',
      '/projects/proj-cctv',
      '/novels/novel-emotional-oxygen',
    ],
  },
}

export const DEFAULT_RESUME_TRACKS: ResumeTrack[] = [
  {
    slug: 'fullstack',
    label: 'Full-Stack & Real-Time',
    headline: 'Software Developer | Aspiring Software Architect (Next.js · React · Node.js · ASP.NET)',
    summary:
      'Full-stack engineer shipping low-latency React/Next.js interfaces, adaptive FFmpeg/RTSP streaming pipelines, and enterprise ERP/HRMS platforms with 99.9% production reliability.',
    featuredSkillCategories: ['frontend', 'backend', 'realtime', 'Frontend', 'Backend'],
    featuredProjectIds: ['proj-cctv', 'proj-payroll', 'proj-apimgr'],
    accentNote: 'Tailored for Full-Stack Product & Real-Time Platform teams',
  },
  {
    slug: 'backend',
    label: 'Backend & ERP / .NET',
    headline: 'Backend & Systems Engineer (ASP.NET C# · SQL Server · Node.js)',
    summary:
      'Systems-focused backend engineer designing transactional SQL Server synchronization engines, zero-drift ERP-HRMS replication, automated 500+ workforce payroll batches, and resilient API gateways.',
    featuredSkillCategories: ['backend', 'database', 'systems', 'Backend', 'Database', 'DevOps'],
    featuredProjectIds: ['proj-updatedb', 'proj-payroll', 'proj-apimgr', 'proj-support'],
    accentNote: 'Tailored for Backend Architecture, ERP/FinTech & Distributed Systems roles',
  },
]
