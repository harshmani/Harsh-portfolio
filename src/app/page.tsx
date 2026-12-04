import HomeClient from '@/components/HomeClient'
import { getPublicContent } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  const content = getPublicContent()
  return <HomeClient initialContent={content} />
}
