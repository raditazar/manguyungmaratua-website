import { expect, test } from '@playwright/test'

const layar = 'dialog[aria-label="Memuat halaman"]'

test('MinMar mengantar dari dan ke beranda tanpa mengulang tirai logo', async ({ page }) => {
  await page.goto('/?mode=poster')
  await expect(page.locator('html')).toHaveClass(/lenis/)
  const minmar = page.locator(layar)
  await expect(minmar).toHaveCount(0)
  const menu = page.getByRole('button', { name: 'Menu', exact: true })
  if (await menu.isVisible()) await menu.click()
  await page
    .getByRole('navigation', { name: 'Utama' })
    .getByRole('link', { name: 'Galeri' })
    .click()
  await expect(minmar).toContainText('MinMar buka album')
  await expect(page).toHaveURL(/\/galeri$/)
  await expect(minmar).toBeHidden()
  await page.locator('header > div a[href="/"]').first().click()
  await expect(minmar).toContainText('MinMar pulang')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('[data-tirai]')).toBeHidden()
  await expect(minmar).toBeHidden({ timeout: 9000 })
})

test('tautan detail menampilkan MinMar, filter dan riwayat tetap langsung', async ({ page }) => {
  await page.goto('/program')
  await expect(page.locator('html')).toHaveClass(/lenis/)
  const minmar = page.locator(layar)
  await expect(minmar).toHaveCount(0)
  await page.getByRole('button', { name: 'Saintek', exact: true }).click()
  await expect(page).toHaveURL(/klaster=saintek/)
  await expect(minmar).toHaveCount(0)

  await page.locator('article a[href="/program/airlindung-maratua"]').click()
  await expect(minmar).toContainText('MinMar intip kegiatan')
  const kalimat = minmar.locator('svg + span')
  expect(
    await kalimat.evaluate(
      (el) => el.clientHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1,
    ),
  ).toBe(true)
  await expect(minmar.getByRole('status')).toHaveText('Memuat halaman…')
  await expect(minmar).toBeHidden({ timeout: 9000 })
  await expect(page.locator('h1')).toHaveText('Airlindung Maratua')
  await page.goBack()
  await expect(page).toHaveURL(/klaster=saintek/)
  await expect(minmar).toHaveCount(0)
  await page.goForward()
  await expect(page).toHaveURL(/airlindung-maratua$/)
  await expect(minmar).toHaveCount(0)
})

test('MinMar mengayuh di posisi yang sama saat menunggu dan melepas layar saat siap', async ({
  page,
}) => {
  let lanjut!: () => void
  const tahan = new Promise<void>((resolve) => {
    lanjut = resolve
  })
  await page.route('**/jurnal?*', async (route) => {
    await tahan
    await route.continue()
  })
  await page.goto('/galeri')
  await expect(page.locator('html')).toHaveClass(/lenis/)
  const minmar = page.locator(layar)
  await page.locator('footer a[href="/jurnal"]').click()
  try {
    await expect(minmar).toContainText('MinMar buka catatan')
    const ikon = minmar.locator('svg')
    const awal = await ikon.boundingBox()
    await expect(minmar).toContainText('MinMar siap berlayar')
    expect((await ikon.boundingBox())?.x).toBe(awal?.x)
    await expect(minmar).toContainText('MinMar ikut arus')
  } finally {
    lanjut()
  }
  await expect(page).toHaveURL(/\/jurnal$/)
  await expect(minmar).toBeHidden()
  await expect(page.locator('h1')).toHaveText('Cerita dari Maratua')
})

test('gerakan dikurangi dan Escape dapat melepas layar saat navigasi tertahan', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/tim?*', () => {})
  await page.goto('/galeri')
  await page.locator('footer a[href="/tim"]').click()
  const minmar = page.locator(layar)
  await expect(minmar).toContainText('MinMar panggil kru')
  expect(await minmar.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
  await page.keyboard.press('Escape')
  await expect(minmar).toHaveCount(0)
})
