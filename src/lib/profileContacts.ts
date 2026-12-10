import type { Profile } from '@/types/content'

export function getProfileEmails(profile?: Profile | null): string[] {
  const emails = profile?.emails !== undefined ? profile.emails : [profile?.email || '']
  return emails.map((email) => email.trim()).filter(Boolean)
}

export function getProfilePhoneNumbers(profile?: Profile | null): string[] {
  const numbers = profile?.phoneNumbers !== undefined ? profile.phoneNumbers : [profile?.phone || '']
  return numbers.map((number) => number.trim()).filter(Boolean)
}
