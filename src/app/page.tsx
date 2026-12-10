import { redirect } from 'next/navigation'
import HomeClient from '@/components/HomeClient'
import { getPublicContent } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  if (process.env.MAINTENANCE_MODE === 'true') {
    redirect('/maintenance')
  }
  const content = await getPublicContent()
  return <HomeClient initialContent={content} />
}
