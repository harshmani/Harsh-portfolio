import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import nextEnv from '@next/env'
import { GridFSBucket, MongoClient } from 'mongodb'

nextEnv.loadEnvConfig(process.cwd())

const backupFlag = process.argv.indexOf('--backup')
const backupPath = backupFlag >= 0 ? process.argv[backupFlag + 1] : ''
if (!backupPath) {
  console.error('Usage: npm run migrate:mongodb -- --backup "path/to/portfolio-backup.json"')
  process.exit(1)
}

const uri = process.env.MONGODB_URI
if (!uri) {
  console.error('MONGODB_URI is not configured. Add it to .env.local before importing.')
  process.exit(1)
}

const resolvedBackupPath = path.resolve(backupPath)
if (!fs.existsSync(resolvedBackupPath)) {
  console.error('Backup file was not found.')
  process.exit(1)
}

const backup = JSON.parse(fs.readFileSync(resolvedBackupPath, 'utf8'))
const collections = backup?.collections
const names = ['profile', 'skills', 'experience', 'projects', 'achievements', 'anime', 'novels', 'notes', 'messages', 'analytics']
const assetTypes = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4',
  '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.webm': 'audio/webm',
  '.pdf': 'application/pdf',
}
if (!collections || typeof collections !== 'object') {
  console.error('Backup must contain a collections object.')
  process.exit(1)
}

for (const name of names) {
  if (!(name in collections)) {
    console.error(`Backup is missing the "${name}" collection.`)
    process.exit(1)
  }
}

const client = new MongoClient(uri, { maxPoolSize: 2, serverSelectionTimeoutMS: 10000 })
try {
  await client.connect()
  const db = client.db(process.env.MONGODB_DB_NAME || undefined)
  const state = db.collection('portfolio_state')
  const existing = await state.countDocuments()
  if (existing > 0) {
    console.error(`Import stopped safely: MongoDB already has ${existing} portfolio state records. No data was changed.`)
    process.exitCode = 2
  } else {
    const assets = []
    const addDirectory = (directory) => {
      if (!fs.existsSync(directory)) return
      for (const filename of fs.readdirSync(directory)) {
        const fullPath = path.join(directory, filename)
        if (!fs.statSync(fullPath).isFile()) continue
        const contentType = assetTypes[path.extname(filename).toLowerCase()]
        if (contentType) assets.push({ filename, fullPath, contentType })
      }
    }
    addDirectory(path.join(process.cwd(), 'uploads', 'images'))
    addDirectory(path.join(process.cwd(), 'uploads', 'audio'))
    const resumePath = path.join(process.cwd(), 'uploads', 'resume.pdf')
    if (fs.existsSync(resumePath)) assets.push({ filename: 'resume.pdf', fullPath: resumePath, contentType: 'application/pdf' })

    const bucket = new GridFSBucket(db, { bucketName: 'portfolio_assets' })
    let importedAssets = 0
    let skippedAssets = 0
    for (const asset of assets) {
      const exists = await db.collection('portfolio_assets.files').findOne({ filename: asset.filename }, { projection: { _id: 1 } })
      if (exists) {
        skippedAssets += 1
        continue
      }
      const upload = bucket.openUploadStream(asset.filename, { metadata: { contentType: asset.contentType } })
      await new Promise((resolve, reject) => {
        upload.once('error', reject)
        upload.once('finish', resolve)
        upload.end(fs.readFileSync(asset.fullPath))
      })
      importedAssets += 1
    }
    console.log(`Uploaded ${importedAssets} existing media files to GridFS${skippedAssets ? `; skipped ${skippedAssets} already present` : ''}.`)

    const now = new Date().toISOString()
    await state.insertMany(names.map((_id) => ({ _id, value: collections[_id], updatedAt: now })))
    const summary = names.map((name) => {
      const value = collections[name]
      return `${name}: ${Array.isArray(value) ? value.length : '1 record'}`
    })
    console.log(`Imported ${names.length} portfolio collections into MongoDB:`)
    console.log(summary.join('\n'))
  }
} finally {
  await client.close()
}
