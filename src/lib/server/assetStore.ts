import { GridFSBucket, ObjectId } from 'mongodb'
import { getMongoDb } from '@/lib/server/store'

export const ASSET_BUCKET = 'portfolio_assets'
export type StoredAsset = { filename: string; length: number; uploadDate: Date; contentType: string }

async function getBucket(): Promise<GridFSBucket> {
  return new GridFSBucket(await getMongoDb(), { bucketName: ASSET_BUCKET })
}

export async function listAssets(): Promise<StoredAsset[]> {
  const db = await getMongoDb()
  const files = await db.collection(`${ASSET_BUCKET}.files`).find({}).sort({ uploadDate: -1 }).toArray()
  return files.map((file) => ({
    filename: String(file.filename),
    length: Number(file.length || 0),
    uploadDate: file.uploadDate instanceof Date ? file.uploadDate : new Date(file.uploadDate),
    contentType: String(file.metadata?.contentType || 'application/octet-stream'),
  }))
}

export async function hasAsset(filename: string): Promise<boolean> {
  const db = await getMongoDb()
  return Boolean(await db.collection(`${ASSET_BUCKET}.files`).findOne({ filename }, { projection: { _id: 1 } }))
}

export async function saveAsset(filename: string, data: Buffer, contentType: string): Promise<void> {
  const bucket = await getBucket()
  const db = await getMongoDb()
  const existing = await db.collection(`${ASSET_BUCKET}.files`).find({ filename }, { projection: { _id: 1 } }).toArray()
  for (const file of existing) await bucket.delete(file._id as ObjectId)
  await new Promise<void>((resolve, reject) => {
    const upload = bucket.openUploadStream(filename, { metadata: { contentType } })
    upload.once('error', reject)
    upload.once('finish', () => resolve())
    upload.end(data)
  })
}

export async function deleteAsset(filename: string): Promise<void> {
  const bucket = await getBucket()
  const db = await getMongoDb()
  const existing = await db.collection(`${ASSET_BUCKET}.files`).find({ filename }, { projection: { _id: 1 } }).toArray()
  for (const file of existing) await bucket.delete(file._id as ObjectId)
}

export async function readAsset(filename: string): Promise<{ data: Buffer; asset: StoredAsset } | null> {
  const bucket = await getBucket()
  const db = await getMongoDb()
  const file = await db.collection(`${ASSET_BUCKET}.files`).findOne({ filename }, { sort: { uploadDate: -1 } })
  if (!file) return null
  const chunks: Buffer[] = []
  await new Promise<void>((resolve, reject) => {
    const download = bucket.openDownloadStream(file._id as ObjectId)
    download.on('data', (chunk: Buffer) => chunks.push(Buffer.from(chunk)))
    download.once('error', reject)
    download.once('end', resolve)
  })
  return {
    data: Buffer.concat(chunks),
    asset: {
      filename: String(file.filename),
      length: Number(file.length || 0),
      uploadDate: file.uploadDate instanceof Date ? file.uploadDate : new Date(file.uploadDate),
      contentType: String(file.metadata?.contentType || 'application/octet-stream'),
    },
  }
}
