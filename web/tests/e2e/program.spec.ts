import { expect, test } from '@playwright/test'

test('menyaring klaster lalu membuka detail program contoh', async ({ page }) => {
  await page.goto('/program')
  const kartu = page.locator('article a[href="/program/airlindung-maratua"]')
  const lainnya = page.locator('article[data-klaster]:not([data-klaster="saintek"])')
  await expect(kartu).toBeVisible()
  await expect(lainnya.first()).toBeVisible()
  await page.getByRole('button', { name: 'Saintek', exact: true }).click()
  await expect(page).toHaveURL(/\/program\?klaster=saintek$/)
  await expect(lainnya).toHaveCount(0)
  await kartu.click()
  await expect(page.locator('h1')).toHaveText('Airlindung Maratua')
})

test('halaman 404 program menautkan beranda', async ({ page }) => {
  await page.goto('/program/slug-yang-tidak-ada')
  await expect(page.locator('#judul-404')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Kembali ke beranda' })).toHaveAttribute('href', '/')
})
