import { expect, test } from '@playwright/test'

test.describe('poster', () => {
  test.use({ reducedMotion: 'reduce' })

  test('menampilkan tujuh bab dan daftar kartu statis', async ({ page }) => {
    await page.goto('/')
    for (let i = 1; i <= 7; i++) {
      await expect(page.locator('#bab-' + i)).toBeVisible()
    }
    await expect(page.locator('canvas')).toHaveCount(0)
    for (const jenis of ['kampung', 'masalah', 'klaster']) {
      await expect(page.locator(`li[data-detail][id^="${jenis}-"]`).first()).toBeVisible()
    }
  })
})

test('@3d menampilkan posisi bab dan pintasan ke program', async ({ page }) => {
  test.setTimeout(60000)
  await page.goto('/?mode=3d')
  await expect(page.locator('[data-mode="3d"]')).toBeVisible({ timeout: 45000 })
  await expect(page.locator('ol[aria-label="Posisi cerita"]')).toBeVisible()
  const lewati = page.getByRole('link', { name: 'Lewati cerita' })
  await expect(lewati).toHaveAttribute('href', '/program')
})
