import { expect, test, type Page } from '@playwright/test'

function attachErrorCollectors(page: Page) {
  const pageErrors: string[] = []
  const consoleErrors: string[] = []
  const hydrationErrors: string[] = []

  page.on('pageerror', (err) => {
    pageErrors.push(err.message)
  })

  page.on('console', (msg) => {
    const text = msg.text()
    if (
      text.includes('Hydration failed') ||
      text.includes("didn't match") ||
      text.includes('did not match')
    ) {
      hydrationErrors.push(text)
    }
    if (msg.type() === 'error') {
      if (
        !text.includes('status of 401') &&
        !text.includes('fonts.googleapis.com') &&
        !text.includes('ERR_NAME_NOT_RESOLVED')
      ) {
        consoleErrors.push(text)
      }
    }
  })

  return { pageErrors, consoleErrors, hydrationErrors }
}

test.describe('SEO, PWA, OG Cards, and Public Routes', () => {
  test('robots.txt, sitemap.xml, and manifest.webmanifest are valid', async ({ request }) => {
    const robots = await request.get('/robots.txt')
    expect(robots.status()).toBe(200)
    const robotsText = await robots.text()
    expect(robotsText).toContain('Disallow: /admin')
    expect(robotsText).toContain('Disallow: /api')
    expect(robotsText).toContain('Sitemap:')

    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.status()).toBe(200)
    const sitemapXml = await sitemap.text()
    expect(sitemapXml).toContain('<urlset')
    expect(sitemapXml).toContain('/resume')
    expect(sitemapXml).toContain('/projects/proj-cctv')
    expect(sitemapXml).toContain('/novels/novel-emotional-oxygen')
    expect(sitemapXml).toContain('/notes/note-ffmpeg-rtsp-recovery')

    const sitemapYml = await request.get('/sitemap.yml')
    expect(sitemapYml.status()).toBe(200)
    const ymlText = await sitemapYml.text()
    expect(ymlText).toContain('urls:')
    expect(ymlText).toContain('/projects/proj-cctv')
    expect(ymlText).toContain('/notes/note-ffmpeg-rtsp-recovery')

    const manifestRes = await request.get('/manifest.webmanifest')
    expect(manifestRes.status()).toBe(200)
    const manifestJson = await manifestRes.json()
    expect(manifestJson.start_url).toBe('/')
    expect(manifestJson.display).toBe('standalone')
    expect(Array.isArray(manifestJson.icons)).toBe(true)

    const icon192 = await request.get('/icon-192.png')
    expect(icon192.status()).toBe(200)
    const icon512 = await request.get('/icon-512.png')
    expect(icon512.status()).toBe(200)
  })

  test('dynamic Open Graph image endpoints render PNG cards', async ({ request }) => {
    for (const ogPath of [
      '/opengraph-image',
      '/novels/novel-emotional-oxygen/opengraph-image',
      '/projects/proj-cctv/opengraph-image',
      '/notes/note-ffmpeg-rtsp-recovery/opengraph-image',
    ]) {
      const res = await request.get(ogPath)
      expect(res.status()).toBe(200)
      expect(res.headers()['content-type']).toContain('image/png')
    }
  })

  test('home page hydrates cleanly with zero errors and no AntD bloat', async ({ page }) => {
    const { pageErrors, consoleErrors, hydrationErrors } = attachErrorCollectors(page)
    const response = await page.goto('/', { waitUntil: 'domcontentloaded' })
    expect(response?.status()).toBe(200)

    await expect(page.locator('h1').first()).toBeVisible()
    await page.waitForTimeout(400)

    const html = await page.content()
    expect(html).not.toContain('ant-app')

    expect(hydrationErrors).toEqual([])
    expect(pageErrors).toEqual([])
    expect(consoleErrors).toEqual([])
  })

  test('GSAP text, section parallax, and project reel animate in the browser', async ({ page }) => {
    const { pageErrors, consoleErrors } = attachErrorCollectors(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.addInitScript(() => {
      localStorage.setItem('anime-portfolio-low-fx', 'false')
    })

    const response = await page.goto('/', { waitUntil: 'domcontentloaded' })
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1').first()).toBeVisible()
    await page.waitForTimeout(1200)

    const splitCharacters = await page.locator('h1 [aria-hidden="true"][style*="inline-block"]').count()
    expect(splitCharacters).toBeGreaterThan(1)

    const about = page.locator('#about')
    await about.scrollIntoViewIfNeeded()
    await page.waitForTimeout(250)
    const parallaxBefore = await about.evaluate((element) =>
      getComputedStyle(element).getPropertyValue('--section-parallax').trim(),
    )
    await page.evaluate(() => window.scrollBy(0, 180))
    await page.waitForTimeout(450)
    const parallaxAfter = await about.evaluate((element) =>
      getComputedStyle(element).getPropertyValue('--section-parallax').trim(),
    )
    expect(parallaxAfter).not.toBe(parallaxBefore)

    const reel = page.locator('.project-marquee')
    await reel.scrollIntoViewIfNeeded()
    await page.waitForTimeout(900)
    const reelTrack = page.locator('.project-marquee__track')
    const reelPositionBefore = await reelTrack.evaluate((element) => getComputedStyle(element).transform)
    await page.waitForTimeout(900)
    const reelPositionAfter = await reelTrack.evaluate((element) => getComputedStyle(element).transform)
    expect(reelPositionAfter).not.toBe(reelPositionBefore)
    expect(pageErrors).toEqual([])
    expect(consoleErrors).toEqual([])
  })
})

test.describe('Responsive Layout, Resume, Case Study & Novel Flows', () => {
  const viewports = [
    { name: 'mobile', width: 375, height: 812 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1440, height: 900 },
  ] as const

  for (const vp of viewports) {
    test(`zero horizontal overflow on ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      const { pageErrors, hydrationErrors } = attachErrorCollectors(page)
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('h1').first()).toBeVisible()

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }))
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1)

      if (vp.name === 'desktop') {
        const overlaps = await page.evaluate(() => {
          const wide = document.querySelector('#projects .md\\:col-span-2')
          if (!wide) return false
          const img = wide.querySelector('img')
          const heading = wide.querySelector('h3')
          if (!img || !heading) return false
          const imgRect = img.getBoundingClientRect()
          const headingRect = heading.getBoundingClientRect()
          return imgRect.right > headingRect.left + 2
        })
        expect(overlaps).toBe(false)
      }

      expect(hydrationErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })
  }

  test('mobile action bar opens quick section menu cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/', { waitUntil: 'domcontentloaded' })

    const menuBtn = page.getByRole('button', { name: 'Open section jump menu' })
    await expect(menuBtn).toBeVisible()
    await menuBtn.click()
    await expect(page.getByText('Jump to Section')).toBeVisible()
    await page.getByRole('button', { name: 'Close section menu' }).click()
    await expect(page.getByText('Jump to Section')).toBeHidden()
  })

  test('desktop command palette opens with Ctrl+K and closes on Escape', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('h1').first()).toBeVisible()

    await page.keyboard.press('Control+k')
    const searchBox = page.getByPlaceholder('Jump to section, project, skill, novel, or action...')
    await expect(searchBox).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(searchBox).toBeHidden()
  })

  test('live web resume (/resume) renders synced sections with zero overflow', async ({ page }) => {
    const { pageErrors, hydrationErrors } = attachErrorCollectors(page)
    await page.setViewportSize({ width: 390, height: 844 })
    const res = await page.goto('/resume', { waitUntil: 'domcontentloaded' })
    expect(res?.status()).toBe(200)

    await expect(page.locator('h1').first()).toBeVisible()
    await expect(page.getByRole('button', { name: /Print \/ Save as PDF/i })).toBeVisible()
    await expect(page.getByText('Technical Skills')).toBeVisible()

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1)
    expect(hydrationErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('tailored resume tracks (/resume?focus=backend) switch presets cleanly', async ({ page }) => {
    const { pageErrors, hydrationErrors } = attachErrorCollectors(page)
    await page.setViewportSize({ width: 390, height: 844 })
    const res = await page.goto('/resume?focus=backend', { waitUntil: 'domcontentloaded' })
    expect(res?.status()).toBe(200)

    await expect(page.getByText(/Backend & Systems Engineer/i)).toBeVisible()
    await page.getByRole('button', { name: 'Full-Stack & Real-Time' }).click()
    await expect(page).toHaveURL(/\/resume\?focus=fullstack/)
    await expect(page.getByText(/Full-Stack Software Engineer \(Next\.js/i)).toBeVisible()

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1)
    expect(hydrationErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('engineering notes (/notes & /notes/[id]) render highlighted code & TOC', async ({
    page,
  }) => {
    const { pageErrors, hydrationErrors } = attachErrorCollectors(page)
    await page.setViewportSize({ width: 390, height: 844 })

    const idxRes = await page.goto('/notes', { waitUntil: 'domcontentloaded' })
    expect(idxRes?.status()).toBe(200)
    await expect(page.getByText('Technical Notes & Deep Dives')).toBeVisible()

    const artRes = await page.goto('/notes/note-ffmpeg-rtsp-recovery', {
      waitUntil: 'domcontentloaded',
    })
    expect(artRes?.status()).toBe(200)
    await expect(page.locator('h1').first()).toContainText('Sub-Second RTSP')
    await expect(page.getByText(/min read/i)).toBeVisible()
    await expect(page.getByText('Contents')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Copy' }).first()).toBeVisible()

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1)
    expect(hydrationErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('project case study (/projects/[id]) renders benchmarks, architecture & gallery', async ({
    page,
  }) => {
    const { pageErrors, hydrationErrors } = attachErrorCollectors(page)
    await page.setViewportSize({ width: 390, height: 844 })
    const res = await page.goto('/projects/proj-cctv', { waitUntil: 'domcontentloaded' })
    expect(res?.status()).toBe(200)

    await expect(page.locator('h1').first()).toContainText('Real-Time CCTV Streaming Platform')
    await expect(page.getByText('Engineering Problem')).toBeVisible()
    await expect(page.getByText('Measured Benchmarks')).toBeVisible()
    await expect(page.getByText('Architecture Decisions')).toBeVisible()

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1)
    expect(hydrationErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('novel reader renders cleanly and stays mobile-responsive', async ({ page }) => {
    const { pageErrors, hydrationErrors } = attachErrorCollectors(page)
    await page.setViewportSize({ width: 390, height: 844 })
    const res = await page.goto('/novels/novel-emotional-oxygen', {
      waitUntil: 'domcontentloaded',
    })
    expect(res?.status()).toBe(200)
    await expect(page.locator('h1').first()).toBeVisible()

    const sepiaBtn = page.getByRole('button', { name: 'Sepia' })
    if (await sepiaBtn.isVisible()) {
      await sepiaBtn.click()
    }

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1)
    expect(hydrationErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })
})

test.describe('Admin Authentication, Edit History & CMS Console', () => {
  test('admin signs in, opens edit history drawer, and navigates console', async ({ page }) => {
    const { pageErrors } = attachErrorCollectors(page)
    await page.setViewportSize({ width: 1280, height: 800 })

    await page.goto('/admin', { waitUntil: 'domcontentloaded' })
    await expect(page).toHaveURL(/\/admin\/login/)

    const usernameInput = page.locator('input[autocomplete="username"]')
    const passwordInput = page.locator('input[type="password"]')
    await expect(usernameInput).toBeVisible()
    await usernameInput.fill(process.env.ADMIN_USERNAME || 'admin')
    await passwordInput.fill(process.env.ADMIN_PASSWORD || 'changeme')

    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page).toHaveURL(/\/admin$/)

    // Verify History drawer works & revisions endpoint responds
    const historyBtn = page.getByRole('button', { name: /history/i })
    await expect(historyBtn).toBeVisible()
    await historyBtn.click()
    await expect(page.getByText('Edit History & 1-Click Rollback')).toBeVisible()

    for (const adminRoute of [
      '/admin/sections',
      '/admin/seo',
      '/admin/notes',
      '/admin/resume',
      '/admin/projects',
      '/admin/media',
      '/admin/messages',
    ]) {
      const res = await page.goto(adminRoute, { waitUntil: 'domcontentloaded' })
      expect(res?.status()).toBe(200)
    }

    await page.goto('/admin/seo', { waitUntil: 'domcontentloaded' })
    await expect(page.getByText('SEO, Sitemaps & Testing Factor')).toBeVisible()
    await page.getByRole('button', { name: /run tests/i }).click()
    await expect(page.getByText(/Diagnostics complete/i)).toBeVisible({ timeout: 15_000 })

    expect(pageErrors).toEqual([])
  })
})
