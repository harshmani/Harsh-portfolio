import { MongoClient } from 'mongodb'

// Published updates grouped by the dates of the portfolio's Git commits.
const updates = [
  {
    id: 'changelog-2027-01-01-floating-ink',
    date: '2027-01-01',
    title: 'Floating ink typography',
    subtitle: 'Restored gently drifting background lettering in the hero.',
    tags: ['Typography', 'Motion', 'Responsive UI'],
    content: '## Floating background text\n\n- Restored staggered vertical drift alongside the moving admin-managed marquee.\n- Added subtle angled lettering, outlined text, and floating desktop watermarks.\n- Tuned the lettering for mobile and disabled floating motion in Calm Reading and reduced-motion modes.',
  },
  {
    id: 'changelog-2027-01-01-mobile-skills',
    date: '2027-01-01',
    title: 'Mobile hero polish and interactive skill badges',
    subtitle: 'Cleaner responsive controls and a quieter, moving background marquee.',
    tags: ['Responsive UI', 'Skills', 'Accessibility'],
    content: '## Mobile layout\n\n- Removed overlapping portrait decorations and chapter labels on phones.\n- Adjusted hero metric sizing and spacing so values remain readable.\n- Moved the music disk into the mobile action bar and simplified the header, with extra controls available in the menu.\n\n## Skills and motion\n\n- Refined round skill badges and their interactive states.\n- Improved project screenshot framing, responsive spacing, and reading layouts.\n- Restored a subtle moving background marquee that stays behind the hero content.',
  },
  {
    id: 'changelog-2026-12-31-theme-playground',
    date: '2026-12-31',
    title: 'Theme system and skills playground refinements',
    subtitle: 'A more consistent visual system with interactive, data-backed skills.',
    tags: ['Matter.js', 'Theme Studio', 'Skills'],
    content: '## Theme and interface\n\n- Refined theme presets and the shared spacing and layered surface system.\n- Added loading skeletons and improved the hero background typography.\n\n## Interactive skills\n\n- Refined the Matter.js playground controls and skill badges.\n- Added a shared skill logo catalog while keeping skill content managed through the backend.\n- Improved reduced-motion behavior and background marquee animation.',
  },
  {
    id: 'changelog-2026-12-30-motion-controls',
    date: '2026-12-30',
    title: 'Interactive skills playground and responsive controls',
    subtitle: 'Physics-based skill exploration, clearer controls, and more reliable mobile motion.',
    tags: ['Matter.js', 'Mobile', 'Motion'],
    content: '## Skills playground\n\n- Added draggable skill badges with free alignment, scatter, reset, and reduced-motion controls.\n- Kept skill exploration connected to related project information.\n\n## Interface polish\n\n- Refined the ink loader and manga-inspired design tokens.\n- Started background marquees on mobile and improved admin traffic badge contrast in both themes.',
  },
  {
    id: 'changelog-2026-12-29-project-exploration',
    date: '2026-12-29',
    title: 'Project exploration and manga chapter polish',
    subtitle: 'Improved project covers, comparison views, and interaction feedback.',
    tags: ['Projects', 'Manga UI', 'Accessibility'],
    content: '## Project experience\n\n- Refined illustrated project covers and interactive previews.\n- Improved chapter details, the skill constellation, and project exploration controls.\n- Polished the mobile comparison panel and added lightweight ink motion.\n\n## Overlays\n\n- Locked background scrolling while overlays are open and refined mobile behavior.',
  },
  {
    id: 'changelog-2026-12-28-seo-analytics',
    date: '2026-12-28',
    title: 'Visitor analytics and dynamic SEO controls',
    subtitle: 'A dedicated analytics report and more reliable canonical SEO output.',
    tags: ['Analytics', 'SEO', 'Admin'],
    content: '## Analytics\n\n- Added a separate admin analytics report for visitor activity and traffic sources.\n- Improved daily visitor recording and mobile navigation contrast.\n\n## SEO and installation\n\n- Exposed sitemap and robots controls in Admin.\n- Fixed canonical URL resolution and handling of legacy localhost settings.\n- Kept the install banner available alongside the mobile menu.',
  },
  {
    id: 'changelog-2026-12-21-background',
    date: '2026-12-21',
    title: 'Floating background typography restored',
    subtitle: 'Admin-managed marquee text is visible over the hero artwork.',
    tags: ['Hero', 'Typography', 'Motion'],
    content: '## Background typography\n\n- Restored floating background words and marquee tracks from the profile configuration.\n- Adjusted layering so the decorative typography remains separate from readable hero content.',
  },
  {
    id: 'changelog-2026-12-20-hero-loader',
    date: '2026-12-20',
    title: 'Hero, reading, and ink loader refinements',
    subtitle: 'A more cohesive opening sequence and responsive portfolio layout.',
    tags: ['Hero', 'Loader', 'Responsive UI'],
    content: '## Opening experience\n\n- Refined the ink drop reveal after page loading and improved hero viewport sizing.\n- Polished the portrait, hero actions, and mobile install prompt.\n\n## Reading experience\n\n- Improved day and night reading controls and responsive spacing.\n- Corrected the recurring birthday celebration date and expanded its site-wide presentation.',
  },
  {
    id: 'changelog-2026-12-17-theme-motion',
    date: '2026-12-17',
    title: 'Sumi-e theme and motion reliability',
    subtitle: 'A consistent ink-painting identity across the portfolio and admin.',
    tags: ['Theme', 'GSAP', 'Admin'],
    content: '## Visual identity\n\n- Refined the sumi-e hero, responsive column proportions, and day and night contrast.\n- Aligned the admin console with the portfolio theme.\n\n## Motion\n\n- Fixed a ScrollTrigger refresh race and smoothed portfolio motion.',
  },
  {
    id: 'changelog-2026-12-16-the-way',
    date: '2026-12-16',
    title: 'THE WAY ink-painting portfolio',
    subtitle: 'Introduced the manga-inspired portfolio direction and developer details.',
    tags: ['Manga UI', 'OptionLens', 'Developer Tools'],
    content: '## Art direction\n\n- Introduced sumi-e styling, manga reading panels, and theme-matched icons.\n- Refined the footer artwork, project imagery, and ink scroll animations.\n\n## Developer experience\n\n- Added the OptionLens case study, developer terminal, and hero code details.',
  },
]

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.')
const apply = process.argv.includes('--apply')
const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
try {
  await client.connect()
  const collection = client.db(process.env.MONGODB_DB_NAME || undefined).collection('portfolio_state')
  const document = await collection.findOne({ _id: 'notes' })
  if (!document || !Array.isArray(document.value)) throw new Error('Existing notes document is required.')
  let inserted = 0
  for (const update of updates) {
    if (document.value.some((note) => note.id === update.id)) continue
    if (!apply) {
      console.log('Would add:', update.title)
      continue
    }
    const item = {
      id: update.id, title: update.title, subtitle: update.subtitle, tags: update.tags,
      publishedAt: update.date, updatedAt: new Date().toISOString(),
      visible: true, featured: false, category: 'changelog', content: update.content,
    }
    const result = await collection.updateOne(
      { _id: 'notes', 'value.id': { $ne: item.id } },
      { $push: { value: { $each: [item], $position: 0 } }, $set: { updatedAt: new Date().toISOString() } },
    )
    inserted += result.modifiedCount
  }
  if (apply) console.log(`Added ${inserted} changelog entries.`)
} finally {
  await client.close()
}
