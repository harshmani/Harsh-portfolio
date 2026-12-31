export interface Education {
  id: string
  degree: string
  school: string
  years: string
}

export interface KineticTypography {
  watermarks: string[]
  marqueeTrack1: string[]
  marqueeTrack2: string[]
  marqueeTrack3: string[]
  ribbonLeft: string[]
  ribbonRight: string[]
  marqueeEnabled?: boolean
  marqueePixelsPerSecond?: number
}

export interface ThemeConfig {
  /** Saved visual palette preset; individual color controls remain editable afterward. */
  themePreset?: 'sumi-e' | 'blueprint' | 'moss-paper' | 'sepia-scroll'
  accentColor: string
  secondaryColor: string
  tertiaryColor: string
  brandShort: string
  brandTagline: string
  statusIndicator: string
  nightStartHour?: number
  nightEndHour?: number
  defaultLowFx?: boolean
  enableCustomCursor?: boolean
  enableAurora?: boolean
  auroraColor?: string
  cursorColor?: string
  cursorHoverColor?: string
  enableWaterRipple?: boolean
  waterRippleStrength?: number
  typographyStyle?: 'editorial' | 'modern' | 'sumi-e'
  // Sumi-e art direction and motion controls, persisted with the editable profile.
  paperColor?: string
  agedPaperColor?: string
  paperWhiteColor?: string
  nightWaterColor?: string
  inkColor?: string
  inkWetColor?: string
  inkSmokeColor?: string
  mistColor?: string
  mistLightColor?: string
  nightInkColor?: string
  sealColor?: string
  shuDeepColor?: string
  shuGlowColor?: string
  goldColor?: string
  heroArtworkUrl?: string
  heroArtworkMobileUrl?: string
  footerArtworkUrl?: string
  openingEnabled?: boolean
  enableInkCursor?: boolean
  enableParallax?: boolean
  enableChapterWipes?: boolean
  enableAmbientMotion?: boolean
  enableSmoothScroll?: boolean
  soundDefaultEnabled?: boolean
  openingDurationMs?: number
  parallaxStrength?: number
  inkTrailStrength?: number
}

export interface SectionVisibility {
  hero: boolean
  about: boolean
  achievements: boolean
  skills: boolean
  learning?: boolean
  experience: boolean
  projects: boolean
  anime: boolean
  novels: boolean
  contact: boolean
}

export type ReorderableSectionKey =
  | 'about'
  | 'achievements'
  | 'skills'
  | 'learning'
  | 'experience'
  | 'projects'
  | 'anime'
  | 'novels'
  | 'contact'

export interface SectionHeadingConfig {
  filmStripLabel?: string
  eyebrow?: string
  title?: string
  kicker?: string
}

export interface SectionHeadingsMap {
  about?: SectionHeadingConfig
  achievements?: SectionHeadingConfig
  skills?: SectionHeadingConfig
  learning?: SectionHeadingConfig
  experience?: SectionHeadingConfig
  projects?: SectionHeadingConfig
  anime?: SectionHeadingConfig
  novels?: SectionHeadingConfig
  contact?: SectionHeadingConfig
}

export interface HeroLabelsConfig {
  jpBadge?: string
  experienceLabel?: string
  systemUptimeLabel?: string
  animeLoggedLabel?: string
  resumeButtonLabel?: string
  projectsButtonLabel?: string
  animeButtonLabel?: string
  scrollCueLabel?: string
  portraitHudTop?: string
  portraitHudBottom?: string
  portraitCornerTag?: string
  portraitOverlayLabel?: string
  portraitOverlayNote?: string
}

export interface AboutLabelsConfig {
  ethosBadge?: string
  specialtyLabel?: string
  levelTag?: string
  academicBadge?: string
  classOfLabel?: string
}

export interface FooterConfig {
  copyrightNote?: string
  statusText?: string
}

export interface SiteMetaConfig {
  siteTitle?: string
  siteDescription?: string
  faviconUrl?: string
  appName?: string
  appShortName?: string
}

export interface SeoRuleGroup {
  userAgent: string
  allow: string[]
  disallow: string[]
  crawlDelay?: number
}

export interface SeoCustomSitemapUrl {
  path: string
  changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
  priority: number
}

export interface SeoConfig {
  canonicalBaseUrl?: string
  robotsEnabled?: boolean
  robotsRules?: SeoRuleGroup[]
  robotsIncludeSitemap?: boolean
  robotsIncludeYmlSitemap?: boolean
  sitemapEnabled?: boolean
  sitemapIncludeHome?: boolean
  sitemapIncludeResume?: boolean
  sitemapIncludeProjects?: boolean
  sitemapIncludeNovels?: boolean
  sitemapIncludeNotes?: boolean
  sitemapExcludedPaths?: string[]
  sitemapExtraUrls?: SeoCustomSitemapUrl[]
  testingFactor?: {
    lastRunAt?: string
    targetUrls?: string[]
  }
}

export interface ResumeTrack {
  slug: string
  label: string
  headline?: string
  summary?: string
  featuredSkillCategories?: string[]
  featuredProjectIds?: string[]
  featuredExperienceIds?: string[]
  accentNote?: string
}

export type SocialPlatform =
  | 'linkedin'
  | 'github'
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'twitter'
  | 'youtube'
  | 'discord'

export type SocialIconSettings = Partial<Record<SocialPlatform, string>>

export interface SocialLink {
  id: string
  label: string
  url: string
  icon: string
}

export interface MusicConfig {
  enabled: boolean
  title: string
  audioUrl: string
  volume?: number
}

export interface Profile {
  name: string
  title: string
  tagline: string
  /** Short personal bio line displayed in the hero when configured. */
  bioLine?: string
  /** ISO date (YYYY-MM-DD); the site uses only month/day for birthday greetings. */
  dateOfBirth?: string
  /** Server-derived public flag; the full date of birth is kept admin-only. */
  birthdayToday?: boolean
  statusText: string
  experienceYears: string
  systemUptime: string
  animeLogged: string
  email: string
  phone: string
  emails?: string[]
  phoneNumbers?: string[]
  whatsapp: string
  location: string
  portraitImage: string
  siteUrl: string
  linkedin: string
  github: string
  instagram: string
  facebook: string
  twitter?: string
  youtube?: string
  discord?: string
  socialIcons?: SocialIconSettings
  socialLinks?: SocialLink[]
  about: string
  education: Education[]
  kineticTypography: KineticTypography
  themeConfig: ThemeConfig
  sectionVisibility?: SectionVisibility
  sectionOrder?: ReorderableSectionKey[]
  sectionHeadings?: SectionHeadingsMap
  heroLabels?: HeroLabelsConfig
  aboutLabels?: AboutLabelsConfig
  footerConfig?: FooterConfig
  siteMeta?: SiteMetaConfig
  seoConfig?: SeoConfig
  resumeTracks?: ResumeTrack[]
  musicConfig?: MusicConfig
  projectPresentation?: {
    layout: 'grid' | 'horizontal'
    initialVisibleCount: number
    showMoreButton: boolean
  }
}

export interface SkillCategory {
  id: string
  name: string
  items: string[]
}

export interface SkillsData {
  categories: SkillCategory[]
  currentlyLearning?: string[]
  logos?: Record<string, SkillLogoConfig>
}

export interface SkillLogoConfig {
  icon: string
  color?: string
}

export interface ExperienceItem {
  id: string
  role: string
  company: string
  location: string
  start: string
  end: string
  bullets: string[]
}

export interface ProjectModule {
  name: string
  detail: string
}

export interface ProjectLinks {
  live?: string
  github?: string
}

export interface ProjectBenchmark {
  metric: string
  value: string
  note?: string
}

export interface ProjectGalleryItem {
  url: string
  caption?: string
}

export interface ProjectCaseStudy {
  problem?: string
  outcome?: string
  architecture?: string[]
  tradeoffs?: string[]
  takeaways?: string[]
  benchmarks?: ProjectBenchmark[]
  gallery?: ProjectGalleryItem[]
}

export interface ProjectItem {
  id: string
  title: string
  subtitle: string
  role?: string
  projectType?: 'company' | 'individual' | 'open-source' | string
  visible?: boolean
  description: string
  modules: ProjectModule[]
  tech: string[]
  links: ProjectLinks
  image?: string
  featured?: boolean
  showCommentary?: boolean
  commentary?: string
  caseStudy?: ProjectCaseStudy
}

export interface AchievementItem {
  id: string
  value: string
  label: string
  detail: string
}

export interface AnimeItem {
  id: string
  title: string
  jpTitle?: string
  status?: string
  year?: string
  rating?: string
  genre: string[]
  note?: string
  review?: string
  poster?: string
  episodes?: string
  favorite?: boolean
}

export interface AnimeChapter {
  id: string
  title: string
  icon?: string
  note?: string
  shows: string[]
}

export interface AnimeData {
  kicker: string
  watchedAnime?: AnimeItem[]
  watchingNow?: AnimeItem[]
  chapters?: AnimeChapter[]
}

export interface NovelPage {
  id: string
  chapter: string
  chapterTitle: string
  pageNumber: number
  content: string
}

export interface NovelItem {
  id: string
  title: string
  jpTitle?: string
  author: string
  genre: string[]
  status: string
  coverColor?: string
  synopsis: string
  tagline?: string
  visible?: boolean
  createdAt?: string
  updatedAt?: string
  pages: NovelPage[]
}

export interface ContactMessage {
  followUpAt?: string
  followUpNote?: string
  id: string
  name: string
  email: string
  subject: string
  message: string
  read: boolean
  status?: 'new' | 'handled' | 'spam'
  createdAt: string
}

export interface AnalyticsData {
  dailyViews?: Record<string, number>
  viewSources?: Record<string, number>
  pageViews: number
  resumeDownloads: number
  novelReads: Record<string, number>
  projectClicks: Record<string, number>
  projectDetailViews: number
  contactSubmissions: number
  updatedAt: string
}

export interface EngineeringNote {
  id: string
  title: string
  subtitle?: string
  tags: string[]
  publishedAt: string
  updatedAt?: string
  visible?: boolean
  featured?: boolean
  readingMinutes?: number
  content: string
  category?: 'engineering' | 'learning' | 'changelog'
}

export interface PublicContent {
  profile: Profile | null
  skills: SkillsData
  experience: ExperienceItem[]
  projects: ProjectItem[]
  achievements: AchievementItem[]
  anime: AnimeData
  novels: NovelItem[]
  notes?: EngineeringNote[]
}
