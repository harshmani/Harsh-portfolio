import { test, expect } from '@playwright/test'

test('skills playground supports selection, matter.js mouse/touch realignment, and static view', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/skills-playground', { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await expect(page.getByRole('heading', { name: 'Skills playground' })).toBeVisible()
  await expect(page.locator('.skills-physics-board--active')).toHaveCount(1)
  const badge = page.locator('.skills-physics-badge').first()
  await expect(badge).toBeVisible()
  await badge.scrollIntoViewIfNeeded()

  // Drag badge with pointer inside viewport to confirm Matter.js MouseConstraint updates coordinates
  const beforeBox = await badge.boundingBox()
  expect(beforeBox).toBeTruthy()
  if (beforeBox) {
    await page.mouse.move(beforeBox.x + beforeBox.width / 2, beforeBox.y + beforeBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(beforeBox.x + beforeBox.width / 2 + 55, beforeBox.y + beforeBox.height / 2 + 45, { steps: 6 })
    await page.mouse.up()
    await page.waitForTimeout(120)
    const afterBox = await badge.boundingBox()
    expect(afterBox).toBeTruthy()
    expect(Math.hypot((afterBox?.x || 0) - beforeBox.x, (afterBox?.y || 0) - beforeBox.y)).toBeGreaterThan(8)
  }

  await badge.focus()
  await badge.press('Enter')
  await expect(badge).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Pause physics' }).click()
  await expect(page.locator('.skills-physics-board--active')).toHaveCount(0)
  await page.getByRole('button', { name: 'Enable physics' }).click()
  await expect(page.locator('.skills-physics-board--active')).toHaveCount(1)
})
