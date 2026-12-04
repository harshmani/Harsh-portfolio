import fs from 'node:fs'
import path from 'node:path'
import { execSync, spawn, type ChildProcess } from 'node:child_process'

let serverProc: ChildProcess | null = null

async function waitForServer(url: string, timeoutMs = 45_000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      // Server not ready yet
    }
    await new Promise((r) => setTimeout(r, 400))
  }
  throw new Error(`Timed out waiting for ${url}`)
}

export default async function globalSetup() {
  if (process.env.E2E_BASE_URL) {
    return async () => {}
  }

  const distDir =
    process.env.NEXT_DIST_DIR ||
    (fs.existsSync(path.join(process.cwd(), '.next-e2e', 'routes-manifest.json'))
      ? '.next-e2e'
      : '.next')

  serverProc = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-p', '3130', '-H', '127.0.0.1'],
    {
      env: { ...process.env, NEXT_DIST_DIR: distDir },
      stdio: 'ignore',
    },
  )

  await waitForServer('http://127.0.0.1:3130/api/health')

  return async () => {
    if (!serverProc?.pid) return
    try {
      if (process.platform === 'win32') {
        execSync(`taskkill /PID ${serverProc.pid} /T /F`, { stdio: 'ignore' })
      } else {
        serverProc.kill('SIGTERM')
      }
    } catch {
      // Already exited
    }
  }
}
