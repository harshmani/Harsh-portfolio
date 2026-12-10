'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useState, ReactElement } from 'react'
import axios from 'axios'
import { useAppDispatch } from '@/store/hooks'
import { setContent } from '@/store/features/contentSlice'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import FilmStrip from '@/components/FilmStrip'
import KineticTypographyBg from '@/components/KineticTypographyBg'
import SectionProgressRail from '@/components/SectionProgressRail'
import MobileActionBar from '@/components/MobileActionBar'
import SiteMusicPlayer from '@/components/SiteMusicPlayer'
import DeveloperTerminal from '@/components/DeveloperTerminal'
import RecruiterQuickView from '@/components/RecruiterQuickView'
import PortfolioScrollEffects from '@/components/PortfolioScrollEffects'
import { smoothScrollTo } from '@/lib/smoothScroll'

const CommandPalette = dynamic(() => import('@/components/CommandPalette'), {
  ssr: false,
})
const CosmicShaderBackdrop = dynamic(() => import('@/components/CosmicShaderBackdrop'), {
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
import { DEFAULT_SECTION_HEADINGS, DEFAULT_SECTION_ORDER, DEFAULT_SECTION_VISIBILITY, mergeSectionOrder } from '@/lib/defaults'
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
        axios.post('/api/analytics', { type: 'view' }).catch(() => {})
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const content = initialContent
  const learningNotes = (content.notes || []).filter(
    (note) => note.category === 'learning' && note.visible !== false,
  )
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

  const renderSection = (key: ReorderableSectionKey) => {
    if (!show[key]) return null
    const strip = sh?.[key]?.filmStripLabel || DEFAULT_SECTION_HEADINGS[key].filmStripLabel

    switch (key) {
      case 'about':
        return (
          <div key={key}>
            <FilmStrip label={strip} />
            <About profile={content.profile} />
          </div>
        )
      case 'achievements':
        return (
          <div key={key}>
            <FilmStrip label={strip} />
            <Achievements items={content.achievements} heading={sh?.achievements} />
          </div>
        )
      case 'skills':
        return (
          <div key={key}>
            <FilmStrip label={strip} />
            <Skills
              skills={content.skills}
              projects={content.projects}
              heading={sh?.skills}
              onSelectTech={handleSelectTech}
              selectedSkill={selectedTech}
            />
          </div>
        )
      case 'learning':
        return (
          <div key={key}>
            <FilmStrip label={strip} />
            <LearningSection
              notes={learningNotes}
              heading={sh?.learning}
            />
          </div>
        )
      case 'experience':
        return (
          <div key={key}>
            <FilmStrip label={strip} />
            <Experience items={content.experience} heading={sh?.experience} />
          </div>
        )
      case 'projects':
        return (
          <div key={key}>
            <FilmStrip label={strip} />
            <Projects
              items={content.projects}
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
            <FilmStrip label={strip} />
            <StoryFuel anime={content.anime} heading={sh?.anime} />
          </div>
        )
      case 'novels':
        return (
          <div key={key}>
            <FilmStrip label={strip} />
            <NovelIdeas novels={content.novels} heading={sh?.novels} />
          </div>
        )
      case 'contact':
        return (
          <div key={key}>
            <FilmStrip label={strip} />
            <Contact profile={content.profile} />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen relative selection:bg-[var(--accent-glow)] selection:text-white">
      <CosmicShaderBackdrop />
      <KineticTypographyBg profile={content.profile} />
      <PortfolioScrollEffects />

      <Header profile={navigationProfile} onOpenPalette={() => setPaletteOpen(true)} />
      <SectionProgressRail profile={navigationProfile} />
      <MobileActionBar
        profile={navigationProfile}
        onOpenPalette={() => setPaletteOpen(true)}
      />
      <SiteMusicPlayer config={content.profile?.musicConfig} />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        content={content}
      />
      <DeveloperTerminal open={terminalOpen} onClose={() => setTerminalOpen(false)} content={content} />
      <RecruiterQuickView open={recruiterOpen} onClose={() => setRecruiterOpen(false)} content={content} />

      <main>
        {show.hero && <Hero profile={content.profile} onOpenTerminal={() => setTerminalOpen(true)} onOpenRecruiterView={() => setRecruiterOpen(true)} />}
        {orderedSections.map(renderSection)}
      </main>

      <Footer profile={content.profile} />
    </div>
  )
}
