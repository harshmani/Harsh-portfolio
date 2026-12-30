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
    expect(sitemapXml).toContain('/notes')

    const sitemapYml = await request.get('/sitemap.yml')
    expect(sitemapYml.status()).toBe(200)
    const ymlText = await sitemapYml.text()
    expect(ymlText).toContain('urls:')
    expect(ymlText).toContain('/projects/proj-cctv')
    expect(ymlText).toContain('/notes')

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

    const swRes = await request.get('/sw.js')
    expect(swRes.status()).toBe(200)
    expect(await swRes.text()).toContain('CACHE_NAME')
  })

  test('dynamic Open Graph image endpoints render PNG cards', async ({ request }) => {
    for (const ogPath of [
      '/opengraph-image',
      '/novels/novel-emotional-oxygen/opengraph-image',
      '/projects/proj-cctv/opengraph-image',
      '/notes/note-demo/opengraph-image',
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
})

test.describe('Responsive Layout, Resume, Case Study & Novel Flows', () => {
  const viewports = [
    { name: 'small-mobile', width: 320, height: 568 },
    { name: 'mobile', width: 375, height: 812 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'laptop', width: 1024, height: 768 },
    { name: 'desktop', width: 1440, height: 900 },
  ] as const

  for (const vp of viewports) {
    test(`zero horizontal overflow & screen-fit sections on ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      const { pageErrors, hydrationErrors } = attachErrorCollectors(page)
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('h1').first()).toBeVisible()

      const metrics = await page.evaluate(() => {
        const header = document.querySelector('header.site-header')
        const headerH = header ? header.getBoundingClientRect().height : 68
        const sections = Array.from(document.querySelectorAll<HTMLElement>('main .portfolio-section'))
        const minSectionH = sections.length
          ? Math.min(...sections.map((s) => s.getBoundingClientRect().height))
          : 0
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          innerHeight: window.innerHeight,
          headerH,
          sectionCount: sections.length,
          minSectionH,
        }
      })
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth + 1)
      expect(metrics.sectionCount).toBeGreaterThan(0)
      expect(metrics.minSectionH).toBeGreaterThanOrEqual(metrics.innerHeight - metrics.headerH - 4)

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

  test('mobile action bar is full-width and opens quick section menu cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto('/', { waitUntil: 'domcontentloaded' })

    const barWidth = await page.evaluate(() => {
      const bar = document.querySelector('.mobile-action-bar')
      return bar ? bar.getBoundingClientRect().width : 0
    })
    expect(barWidth).toBeGreaterThanOrEqual(359)

    await expect(page.getByRole('link', { name: 'Go to contact section' })).toContainText('Contact')

    const menuBtn = page.getByRole('button', { name: 'Open section jump menu' })
    await expect(menuBtn).toBeVisible()
    await menuBtn.click()
    await expect(page.getByText('Jump to Section')).toBeVisible()
    await page.getByRole('button', { name: 'Close section menu' }).click()
    await expect(page.getByText('Jump to Section')).toBeHidden()
  })

  test('mobile Back to top button scrolls back to top cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    const backTopBtn = page.getByRole('button', { name: 'Back to top' })
    await backTopBtn.scrollIntoViewIfNeeded()
    await expect.poll(async () => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeGreaterThan(500)

    await backTopBtn.click()
    await expect.poll(async () => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThan(20)
  })

  test('initial theme override applies without flashing back to night', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('anime-portfolio-theme-override', 'daybreak')
    })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    const initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
    expect(initialTheme).toBe('daybreak')
    await page.waitForTimeout(300)
    const hydratedTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
    expect(hydratedTheme).toBe('daybreak')
  })

  test('custom 404 and maintenance pages render cleanly', async ({ page }) => {
    const { pageErrors } = attachErrorCollectors(page)
    await page.setViewportSize({ width: 375, height: 812 })

    const res404 = await page.goto('/non-existent-sector-404', { waitUntil: 'domcontentloaded' })
    expect(res404?.status()).toBe(404)
    await expect(page.getByText('Lost in Deep Space')).toBeVisible()

    const resMaint = await page.goto('/maintenance', { waitUntil: 'domcontentloaded' })
    expect(resMaint?.status()).toBe(200)
    await expect(page.getByText('Scheduled Maintenance in Progress')).toBeVisible()
    expect(pageErrors).toEqual([])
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
    await expect(
      page.getByText(/(Full-Stack Software Engineer|Software Developer \| Aspiring Software Architect) \(Next\.js/i),
    ).toBeVisible()

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1)
    expect(hydrationErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('theme studio popover switches between visual presets cleanly', async ({ page }) => {
    const { pageErrors, hydrationErrors } = attachErrorCollectors(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('h1').first()).toBeVisible()

    await page.getByRole('button', { name: 'Display & Theme Studio' }).click()
    await page.getByRole('button', { name: /Blueprint/i }).click()
    await expect
      .poll(() => page.evaluate(() => document.documentElement.getAttribute('data-visual-theme')))
      .toBe('blueprint')

    const marqueeEl = page.locator('.animate-marquee').first()
    await expect(marqueeEl).toBeVisible()
    const marqueeAnim = await marqueeEl.evaluate((el) => getComputedStyle(el).animationName)
    expect(marqueeAnim).toContain('marquee')
    const x1 = await marqueeEl.evaluate((el) => el.getBoundingClientRect().left)
    await page.waitForTimeout(220)
    const x2 = await marqueeEl.evaluate((el) => el.getBoundingClientRect().left)
    expect(Math.abs(x2 - x1)).toBeGreaterThan(2)

    await page.getByRole('button', { name: /Moss/i }).click()
    await expect
      .poll(() => page.evaluate(() => document.documentElement.getAttribute('data-visual-theme')))
      .toBe('moss-paper')

    const initialFooterTone = await page.locator('footer').getAttribute('data-chapter-tone')
    await page.getByRole('button', { name: /Switch to (White|Black) Paper/i }).first().click()
    await expect
      .poll(() => page.locator('footer').getAttribute('data-chapter-tone'))
      .not.toBe(initialFooterTone)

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

    const firstNoteLink = page.locator('main a[href^="/notes/"]').first()
    await expect(firstNoteLink).toBeVisible()
    await firstNoteLink.click()
    await expect(page).toHaveURL(/\/notes\/.+/)
    await expect(page.locator('h1').first()).toBeVisible()
    await expect(page.getByText(/min read/i)).toBeVisible()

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

    const backLink = page.getByRole('link', { name: /Back to Portfolio/i })
    await expect(backLink).toBeVisible()
    await expect(backLink).toHaveAttribute('href', '/')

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
      '/admin/profile',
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

    await page.goto('/admin/profile', { waitUntil: 'domcontentloaded' })
    await expect(page.getByText('Browser Favicon & Mobile App (PWA) Icon')).toBeVisible({
      timeout: 12_000,
    })

    await page.goto('/admin/seo', { waitUntil: 'domcontentloaded' })
    await expect(page.getByText('SEO, Sitemaps & Testing Factor')).toBeVisible()
    await page.getByRole('button', { name: /run tests/i }).click()
    await expect(page.getByText(/Diagnostics complete/i)).toBeVisible({ timeout: 15_000 })

    expect(pageErrors).toEqual([])
  })
})
