import { MongoClient } from 'mongodb'

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.')
const project = {
  id: 'proj-the-way-portfolio',
  title: 'THE WAY — Developer Portfolio',
  subtitle: 'A manga-inspired, full-stack developer portfolio and content management system',
  role: 'Full-Stack Developer',
  projectType: 'individual',
  visible: true,
  description: 'A responsive portfolio combining Japanese ink-inspired visual storytelling with a MongoDB-backed content system, interactive skills, project case studies and a contact workflow.',
  modules: [
    { name: 'Portfolio experience', detail: 'Responsive chapters, day and night themes, animated ink loading and accessible motion controls.' },
    { name: 'Content management', detail: 'Authenticated admin tools for editing profile content, projects, skills, SEO and analytics.' },
    { name: 'Interactive skills', detail: 'Matter.js skill badges with filtering, drag interaction and project connections.' },
  ],
  tech: ['Next.js', 'React', 'TypeScript', 'MongoDB', 'GSAP', 'Matter.js', 'Lenis', 'Tailwind CSS'],
  links: {
    live: 'https://harsh-portfolio-lilac-nine.vercel.app/',
    github: 'https://github.com/harshmani/Harsh-portfolio',
  },
  image: '/projects/the-way-portfolio.svg',
  featured: false,
  showCommentary: true,
  commentary: 'Built the portfolio as a working content platform with an ink-inspired interface.',
  caseStudy: {
    problem: 'Create a distinctive professional portfolio that remains readable on mobile and allows content updates without code changes.',
    architecture: [
      'Next.js App Router serves portfolio pages and API routes.',
      'Authenticated admin routes manage content stored in MongoDB.',
      'GSAP, CSS and Lenis support motion, with reduced-motion controls.',
    ],
    tradeoffs: ['Use lightweight decorative animation and motion preferences to protect reading comfort and mobile performance.'],
    outcome: 'A deployable portfolio with editable content, project details, contact forms and analytics.',
  },
}
const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
try {
  await client.connect()
  const collection = client.db(process.env.MONGODB_DB_NAME || undefined).collection('portfolio_state')
  const result = await collection.updateOne(
    { _id: 'projects', 'value.id': { $ne: project.id } },
    { $push: { value: { $each: [project], $position: 0 } }, $set: { updatedAt: new Date().toISOString() } },
  )
  console.log(result.modifiedCount ? 'Portfolio project added.' : 'Project already exists or projects document is missing.')
} finally {
  await client.close()
}
