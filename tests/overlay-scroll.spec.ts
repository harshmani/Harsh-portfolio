import { test, expect } from '@playwright/test'

test('mobile section sheet locks the page and restores scrolling on close', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.addInitScript(() => sessionStorage.setItem('the-way-opening-seen', '1'))
  await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await page.getByRole('button', { name: 'Open section jump menu' }).click()
  await expect(page.getByRole('dialog', { name: 'Jump to section' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.body.style.position)).toBe('fixed')
  await page.getByRole('button', { name: 'Close section menu' }).click()
  await expect.poll(() => page.evaluate(() => document.body.style.position)).not.toBe('fixed')
})

test('comparison locks the background and switches projects on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.addInitScript(() => sessionStorage.setItem('the-way-opening-seen', '1'))
  await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await page.getByRole('button', { name: 'Compare projects' }).click()
  await expect.poll(() => page.evaluate(() => document.body.style.position)).toBe('fixed')
  await page.getByRole('button', { name: 'Project 2' }).click()
  await expect(page.getByRole('button', { name: 'Project 2' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Close comparison' }).click()
  await expect.poll(() => page.evaluate(() => document.body.style.position)).not.toBe('fixed')
})
