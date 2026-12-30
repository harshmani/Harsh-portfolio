'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useState, ReactElement } from 'react'
import axios from 'axios'
import { useAppDispatch } from '@/store/hooks'
import { setContent } from '@/store/features/contentSlice'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import FilmStrip from '@/components/FilmStrip'
import LineAndWashBackdrop from '@/components/LineAndWashBackdrop'
import SumiInkInteraction from '@/components/SumiInkInteraction'
import WaterSurfaceInteraction from '@/components/WaterSurfaceInteraction'
import ScrollInkDrawing from '@/components/ScrollInkDrawing'
import SectionProgressRail from '@/components/SectionProgressRail'
import MobileActionBar from '@/components/MobileActionBar'
import DeveloperTerminal from '@/components/DeveloperTerminal'
import RecruiterQuickView from '@/components/RecruiterQuickView'
import PortfolioScrollEffects from '@/components/PortfolioScrollEffects'
import WalkthroughController from '@/components/WalkthroughController'
import { smoothScrollTo } from '@/lib/smoothScroll'

const CommandPalette = dynamic(() => import('@/components/CommandPalette'), {
  ssr: false,
})
import Hero from '@/components/Hero'
import StoryFuel from '@/components/StoryFuel'
import About from '@/components/About'
import Achievements from '@/components/Achievements'
import Skills from '@/components/Skills'
import Experience from '@/components/Experience'
import Projects from '@/components/Projects'
import NotesSection from '@/components/NotesSection'
import LearningSection from '@/components/LearningSection'
import NovelIdeas from '@/components/NovelIdeas'
import Contact from '@/components/Contact'
import PortfolioChangelog, { publishedChangelog } from '@/components/PortfolioChangelog'
import Link from 'next/link'
import { DEFAULT_SECTION_HEADINGS, DEFAULT_SECTION_VISIBILITY, mergeSectionOrder } from '@/lib/defaults'
import { PublicContent, ReorderableSectionKey } from '@/types/content'

interface HomeClientProps {
  initialContent: PublicContent
}

export default function HomeClient({ initialContent }: HomeClientProps): ReactElement {
  const dispatch = useAppDispatch()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [selectedTech, setSelectedTech] = useState<string | null>(null)
  const [terminalOpen, setTerminalOpen] = useState(false)
  const [recruiterOpen, setRecruiterOpen] = useState(false)
  const [walkthroughOpen, setWalkthroughOpen] = useState(false)

  useEffect(() => {
    dispatch(setContent(initialContent))
  }, [dispatch, initialContent])

  useEffect(() => {
    const skill = new URLSearchParams(window.location.search).get('skill')
    if (skill) setSelectedTech(skill)
    const hash = window.location.hash.replace('#', '')
    if (!hash) return
    const el = document.getElementById(hash)
    if (el) smoothScrollTo(el)
  }, [])

  useEffect(() => {
    try {
      if (!sessionStorage.getItem('portfolio-view-logged')) {
        sessionStorage.setItem('portfolio-view-logged', '1')
        let source: 'search' | 'referral' | 'direct' = 'direct'
        try {
          const referrer = document.referrer ? new URL(document.referrer) : null
          if (referrer && referrer.hostname !== window.location.hostname) {
            source = /(^|\.)(google|bing|duckduckgo|yahoo|baidu|yandex)\./i.test(referrer.hostname)
              ? 'search' : 'referral'
          }
        } catch { /* An unavailable referrer is treated as direct. */ }
        axios.post('/api/analytics', { type: 'view', source }).catch(() => {})
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    const shortcuts = window as Window & { __portfolioShortcutsReady?: boolean; __portfolioPaletteRequested?: boolean }
    shortcuts.__portfolioShortcutsReady = true
    if (shortcuts.__portfolioPaletteRequested) {
      shortcuts.__portfolioPaletteRequested = false
      setPaletteOpen(true)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      shortcuts.__portfolioShortcutsReady = false
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const content = initialContent
  const learningNotes = (content.notes || []).filter(
    (note) => note.category === 'learning' && note.visible !== false,
  )
  const visibleStandardNotes = (content.notes || []).filter(
    (note) => note.visible !== false && note.category !== 'learning' && note.category !== 'changelog',
  )
  const visibleNovels = (content.novels || []).filter((n) => n.visible !== false)
  const changelog = publishedChangelog(content.notes)
  const chapterTitles: Partial<Record<ReorderableSectionKey, string>> = {
    about: 'ORIGIN',
    achievements: 'DISCIPLINE',
    skills: 'THE ARSENAL',
    learning: 'THE MANUSCRIPTS',
    experience: 'THE PATH',
    projects: 'THE CRAFT',
    anime: 'THE ARCHIVE',
    novels: 'THE LIBRARY',
    contact: 'THE TRANSMISSION',
  }
  const sv = content.profile?.sectionVisibility
  const sh = content.profile?.sectionHeadings

  const show = {
    hero: sv?.hero !== false,
    about: sv?.about !== false,
    achievements: sv?.achievements !== false,
    skills: sv?.skills !== false,
    learning: sv?.learning !== false && learningNotes.length > 0,
    experience: sv?.experience !== false,
    projects: sv?.projects !== false,
    anime: sv?.anime !== false,
    novels: sv?.novels !== false,
    contact: sv?.contact !== false,
  }
  const navigationProfile = content.profile
    ? {
        ...content.profile,
        sectionVisibility: { ...DEFAULT_SECTION_VISIBILITY, ...sv, learning: show.learning },
      }
    : null

  const orderedSections = useMemo(
    () => mergeSectionOrder(content.profile?.sectionOrder),
    [content.profile?.sectionOrder],
  )

  const handleSelectTech = (tech: string) => {
    setSelectedTech(tech)
    const el = document.getElementById('projects')
    if (el) smoothScrollTo(el)
  }

  const visibleOrderedSections = orderedSections.filter((key) => show[key])

  const renderSection = (key: ReorderableSectionKey, chapter: number) => {
    if (!show[key]) return null
    const strip = sh?.[key]?.filmStripLabel || DEFAULT_SECTION_HEADINGS[key].filmStripLabel
    const chapterCode = String(chapter).padStart(2, '0')

    switch (key) {
      case 'about':
        return (
          <div key={key}>
            <FilmStrip label={strip} chapter={chapterCode} title={chapterTitles[key]} />
            <About
              profile={content.profile}
              skills={content.skills}
              learningNotes={learningNotes}
              dashboardNotes={content.notes || []}
            />
          </div>
        )
      case 'achievements':
        return (
          <div key={key}>
            <FilmStrip label={strip} chapter={chapterCode} title={chapterTitles[key]} />
            <Achievements items={content.achievements} heading={sh?.achievements} />
          </div>
        )
      case 'skills':
        return (
          <div key={key}>
            <FilmStrip label={strip} chapter={chapterCode} title={chapterTitles[key]} />
            <Skills
              skills={content.skills}
              projects={content.projects}
              notes={content.notes}
              heading={sh?.skills}
              onSelectTech={handleSelectTech}
              selectedSkill={selectedTech}
            />
          </div>
        )
      case 'learning':
        return (
          <div key={key}>
            <FilmStrip label={strip} chapter={chapterCode} title={chapterTitles[key]} />
            <LearningSection
              notes={learningNotes}
              heading={sh?.learning}
            />
          </div>
        )
      case 'experience':
        return (
          <div key={key}>
            <FilmStrip label={strip} chapter={chapterCode} title={chapterTitles[key]} />
            <Experience items={content.experience} heading={sh?.experience} />
          </div>
        )
      case 'projects':
        return (
          <div key={key}>
            <FilmStrip label={strip} chapter={chapterCode} title={chapterTitles[key]} />
            <Projects
              items={content.projects}
              presentation={content.profile?.projectPresentation}
              heading={sh?.projects}
              externalFilter={selectedTech}
              onClearExternalFilter={() => setSelectedTech(null)}
            />
            <NotesSection notes={content.notes} />
          </div>
        )
      case 'anime':
        return (
          <div key={key}>
            <FilmStrip label={strip} chapter={chapterCode} title={chapterTitles[key]} />
            <StoryFuel anime={content.anime} heading={sh?.anime} />
          </div>
        )
      case 'novels':
        return (
          <div key={key}>
            <FilmStrip label={strip} chapter={chapterCode} title={chapterTitles[key]} />
            <NovelIdeas novels={content.novels} heading={sh?.novels} />
          </div>
        )
      case 'contact':
        return (
          <div key={key}>
            <FilmStrip label={strip} chapter={chapterCode} />
            <Contact profile={content.profile} />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="portfolio-shell min-h-screen relative selection:bg-[var(--accent)] selection:text-[var(--on-accent)]">
      {/* Cotton rag paper grain & corner registration marks */}
      <LineAndWashBackdrop />
      <ScrollInkDrawing />
      <SumiInkInteraction />
      <WaterSurfaceInteraction
        enabled={content.profile?.themeConfig?.enableWaterRipple !== false}
        strength={content.profile?.themeConfig?.waterRippleStrength ?? 18}
      />
      <PortfolioScrollEffects />

      <Header
        profile={navigationProfile}
        onOpenPalette={() => setPaletteOpen(true)}
        walkthroughOpen={walkthroughOpen}
        onToggleWalkthrough={() => setWalkthroughOpen((v) => !v)}
      />
      <SectionProgressRail
        profile={navigationProfile}
        walkthroughOpen={walkthroughOpen}
        onToggleWalkthrough={() => setWalkthroughOpen((v) => !v)}
      />
      <MobileActionBar
        profile={navigationProfile}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <WalkthroughController
        open={walkthroughOpen}
        onClose={() => setWalkthroughOpen(false)}
        profile={navigationProfile}
        hasLearning={learningNotes.length > 0}
        hasNotes={visibleStandardNotes.length > 0}
        hasNovels={visibleNovels.length > 0}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        content={content}
      />
      <DeveloperTerminal open={terminalOpen} onClose={() => setTerminalOpen(false)} content={content} />
      <RecruiterQuickView open={recruiterOpen} onClose={() => setRecruiterOpen(false)} content={content} />

      <main className="relative z-10">
        {show.hero && (
          <Hero
            profile={content.profile}
            onOpenTerminal={() => setTerminalOpen(true)}
            onOpenRecruiterView={() => setRecruiterOpen(true)}
            onOpenWalkthrough={() => setWalkthroughOpen(true)}
          />
        )}
        {visibleOrderedSections.map((key, index) => {
          const chapter = index + 1
          const tone = chapter % 2 === 0 ? 'night' : 'paper'
          return (
            <div key={key} className={`chapter-tone chapter-tone--${tone}`} data-chapter-tone={tone}>
              {renderSection(key, chapter)}
            </div>
          )
        })}
        {changelog.length > 0 && (
          <section id="changelog" className="portfolio-section mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-3xl font-bold text-[var(--text)]">Portfolio changelog</h2>
              <Link href="/changelog" className="manga-ink-link text-sm font-semibold text-[var(--accent)]">Open changelog ↗</Link>
            </div>
            <PortfolioChangelog entries={changelog} />
          </section>
        )}
      </main>

      <Footer profile={content.profile} />
    </div>
  )
}
