import { redirect } from 'next/navigation'
import HomeClient from '@/components/HomeClient'
import { getPublicContent } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  if (process.env.MAINTENANCE_MODE === 'true') {
    redirect('/maintenance')
  }
  const content = getPublicContent()
  return <HomeClient initialContent={content} />
}
