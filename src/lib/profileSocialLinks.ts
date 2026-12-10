import type { Profile, SocialLink } from '@/types/content'

export function getProfileSocialLinks(profile?: Profile | null): SocialLink[] {
  if (!profile) return []

  // Profiles created before dynamic social links stored each platform in a
  // dedicated field. Keep those deployments visible until Admin saves the new list.
  const legacyLinks: SocialLink[] = [
    { id: 'social-linkedin', label: 'LinkedIn', url: profile.linkedin || '', icon: profile.socialIcons?.linkedin || 'FaLinkedin' },
    { id: 'social-github', label: 'GitHub', url: profile.github || '', icon: profile.socialIcons?.github || 'FaGithub' },
    {
      id: 'social-whatsapp',
      label: 'WhatsApp',
      url: profile.whatsapp
        ? profile.whatsapp.startsWith('http')
          ? profile.whatsapp
          : `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`
        : '',
      icon: profile.socialIcons?.whatsapp || 'FaWhatsapp',
    },
    { id: 'social-instagram', label: 'Instagram', url: profile.instagram || '', icon: profile.socialIcons?.instagram || 'FaInstagram' },
    { id: 'social-facebook', label: 'Facebook', url: profile.facebook || '', icon: profile.socialIcons?.facebook || 'FaFacebook' },
    { id: 'social-twitter', label: 'X / Twitter', url: profile.twitter || '', icon: profile.socialIcons?.twitter || 'FaXTwitter' },
    { id: 'social-youtube', label: 'YouTube', url: profile.youtube || '', icon: profile.socialIcons?.youtube || 'FaYoutube' },
    { id: 'social-discord', label: 'Discord', url: profile.discord || '', icon: profile.socialIcons?.discord || 'FaDiscord' },
  ]
  const links = profile.socialLinks ?? legacyLinks

  return links.filter(
    (link) => link.label?.trim() && link.url?.trim() && !/^\s*(javascript|data):/i.test(link.url),
  )
}

export function isExternalSocialLink(url: string): boolean {
  return /^https?:\/\//i.test(url)
}
