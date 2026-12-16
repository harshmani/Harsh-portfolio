import fs from 'node:fs'
import path from 'node:path'
import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI
if (!uri) throw new Error('MONGODB_URI is required. Load it from the local environment before running this script.')

const seedPath = path.join(process.cwd(), 'seed', 'projects.json')
const seedProjects = JSON.parse(fs.readFileSync(seedPath, 'utf8'))
const optionLens = seedProjects.find((project) => project.id === 'proj-optionlens')
if (!optionLens) throw new Error('OptionLens project was not found in seed/projects.json.')

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10_000 })

try {
  await client.connect()
  const db = client.db(process.env.MONGODB_DB_NAME || undefined)
  const collection = db.collection('portfolio_state')
  const current = await collection.findOne({ _id: 'projects' })

  if (!current) {
    await collection.insertOne({
      _id: 'projects',
      value: seedProjects,
      updatedAt: new Date().toISOString(),
    })
    process.stdout.write('Initialized the project collection from the seed, including OptionLens.\n')
  } else {
    if (!Array.isArray(current.value)) throw new Error('The MongoDB projects value is not an array; no data was changed.')
    if (current.value.some((project) => project?.id === optionLens.id)) {
      process.stdout.write('OptionLens is already present in MongoDB; no changes were made.\n')
    } else {
      const result = await collection.updateOne(
        { _id: 'projects', updatedAt: current.updatedAt },
        { $set: { value: [optionLens, ...current.value], updatedAt: new Date().toISOString() } },
      )
      if (result.modifiedCount !== 1) throw new Error('Project data changed concurrently. Rerun the script to safely retry.')
      process.stdout.write('Added OptionLens to MongoDB without replacing existing projects.\n')
    }
  }
} finally {
  await client.close()
}
