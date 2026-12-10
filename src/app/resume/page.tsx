import type { Metadata } from 'next'
import ResumePrintClient from '@/components/ResumePrintClient'
import { DEFAULT_RESUME_TRACKS } from '@/lib/defaults'
import { readThrough } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export async function generateMetadata(props: {
  searchParams?: Promise<{ focus?: string }>
}): Promise<Metadata> {
  const sp = props.searchParams ? await props.searchParams : {}
  const focus = sp?.focus?.trim().toLowerCase()
  try {
    const profile = await readThrough('profile')
    const tracks = profile?.resumeTracks?.length ? profile.resumeTracks : DEFAULT_RESUME_TRACKS
    const activeTrack = focus ? tracks.find((t) => t.slug.toLowerCase() === focus) : undefined
    return {
      title: `${profile?.name || 'Harsh Mani Singh'} — ${
        activeTrack ? `${activeTrack.label} Resume` : 'Live Resume'
      }`,
      description:
        activeTrack?.summary ||
        profile?.tagline ||
        'Live synchronized engineering resume generated from encrypted portfolio store.',
    }
  } catch {
    return {
      title: 'Live Resume',
    }
  }
}

export default async function ResumePage(props: {
  searchParams?: Promise<{ focus?: string }>
}) {
  const sp = props.searchParams ? await props.searchParams : {}
  const focus = sp?.focus?.trim() || ''
  const [profile, skills, experience, projects, achievements] = await Promise.all([
    readThrough('profile'), readThrough('skills'), readThrough('experience'),
    readThrough('projects'), readThrough('achievements'),
  ])
  const tracks = profile?.resumeTracks?.length ? profile.resumeTracks : DEFAULT_RESUME_TRACKS

  return (
    <ResumePrintClient
      profile={profile}
      skills={skills}
      experience={experience}
      projects={projects}
      achievements={achievements}
      tracks={tracks}
      initialFocus={focus}
    />
  )
}
