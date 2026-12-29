import { test, expect } from '@playwright/test'

test('skills playground supports selection and a static view', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/skills-playground', { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await expect(page.getByRole('heading', { name: 'Skills playground' })).toBeVisible()
  const badge = page.locator('.skills-physics-badge').first()
  await expect(badge).toBeVisible()
  await badge.focus()
  await badge.press('Enter')
  await expect(badge).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Pause physics' }).click()
  await expect(page.locator('.skills-physics-board--active')).toHaveCount(0)
  await page.getByRole('button', { name: 'Enable physics' }).click()
  await expect(page.locator('.skills-physics-board--active')).toHaveCount(1)
})
