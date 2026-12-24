import { expect, test } from '@playwright/test'

test('tirai terlihat saat muat pertama lalu hilang dalam 10 detik', async ({ page }) => {
  await page.goto('/?mode=3d', { waitUntil: 'domcontentloaded' })
  const tirai = page.locator('[data-tirai]')
  await expect(tirai).toBeVisible()
  await expect(tirai).toBeHidden({ timeout: 10000 })
})

test('tirai tidak tampil lagi saat muat ulang di tab yang sama', async ({ page }) => {
  await page.goto('/?mode=3d', { waitUntil: 'domcontentloaded' })
  const tirai = page.locator('[data-tirai]')
  await expect(tirai).toBeVisible()
  await expect(tirai).toBeHidden({ timeout: 10000 })
  await page.reload({ waitUntil: 'domcontentloaded' })
  expect(await tirai.isVisible()).toBe(false)
})

test('tirai tidak tampil saat gerakan dikurangi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  expect(await page.locator('[data-tirai]').isVisible()).toBe(false)
})

test('Escape langsung membuka tirai', async ({ page }) => {
  // Tahan tekstur agar tirai tetap tampil dan render 3D di CPU tidak menghambat input.
  await page.route('**/landing/**', () => {})
  await page.goto('/?mode=3d', { waitUntil: 'domcontentloaded' })
  const tirai = page.locator('[data-tirai]')
  await expect(tirai).toBeVisible()
  // Escape baru ditangani setelah hidrasi.
  await expect(page.locator('[role="progressbar"]')).toBeAttached()
  await expect(tirai).not.toHaveAttribute('data-buka')
  await page.keyboard.press('Escape')
  await expect(tirai).toHaveAttribute('data-buka', { timeout: 500 })
})

test('tirai mengunci gulir sampai hilang', async ({ page }) => {
  await page.route('**/landing/**', () => {})
  await page.goto('/?mode=3d', { waitUntil: 'domcontentloaded' })
  const tirai = page.locator('[data-tirai]')
  await expect(tirai).toBeVisible()
  await page.mouse.wheel(0, 500)
  await page.keyboard.press('PageDown')
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  await expect(tirai).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await expect(tirai).toBeHidden({ timeout: 10000 })
  await page.keyboard.press('PageDown')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
})

test('tirai tetap terbuka saat bundel gagal dimuat', async ({ page }) => {
  await page.route('**/_next/static/chunks/**/*.js', (r) => r.abort())
  await page.goto('/?mode=3d', { waitUntil: 'domcontentloaded' })
  const tirai = page.locator('[data-tirai]')
  await expect(tirai).toBeVisible()
  await expect(tirai).toBeHidden({ timeout: 8000 })
  await page.keyboard.press('PageDown')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
})

test('garis logo utuh saat tirai mulai memudar', async ({ page }) => {
  await page.route('**/landing/**', () => {})
  await page.goto('/?mode=3d', { waitUntil: 'domcontentloaded' })
  const hasil = await page.waitForFunction(() => {
    const tirai = document.querySelector('[data-tirai][data-buka]')
    if (!tirai) return null
    return Array.from(tirai.querySelectorAll('path'), (path) =>
      parseFloat(getComputedStyle(path).strokeDashoffset),
    )
  })
  const offset = (await hasil.jsonValue()) ?? []
  expect(offset.length).toBeGreaterThan(0)
  expect(offset.every((nilai) => nilai === 0)).toBe(true)
})
