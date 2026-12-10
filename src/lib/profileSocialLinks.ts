import type { Profile, SocialLink } from '@/types/content'

export function getProfileSocialLinks(profile?: Profile | null): SocialLink[] {
  return (profile?.socialLinks || []).filter(
    (link) => link.label?.trim() && link.url?.trim() && !/^\s*(javascript|data):/i.test(link.url),
  )
}

export function isExternalSocialLink(url: string): boolean {
  return /^https?:\/\//i.test(url)
}
