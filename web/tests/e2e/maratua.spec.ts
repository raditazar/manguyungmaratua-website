import { expect, test } from '@playwright/test'

test('galeri mengembalikan fokus ke pemicu dan mendukung navigasi keyboard', async ({ page }) => {
  await page.goto('/maratua')
  await expect(page.locator('#hero[data-gerak]')).toBeVisible()
  const buka = page.getByRole('button', { name: 'Buka galeri' })
  const dialog = page.getByRole('dialog')
  await buka.click()
  await expect(dialog).toBeVisible()
  const foto = dialog.locator('img')
  const awal = await foto.getAttribute('src')
  await page.keyboard.press('ArrowRight')
  await expect(foto).not.toHaveAttribute('src', awal ?? '')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(buka).toBeFocused()
})

test('rute perjalanan bisa diganti tanpa menggeser lebar halaman', async ({ page }) => {
  await page.goto('/maratua')
  await expect(page.locator('#hero[data-gerak]')).toBeVisible()
  const rute = page.locator('#cara-ke-maratua')
  const berau = rute.getByRole('tab', { name: 'Dari Berau' })
  await berau.focus()
  await page.keyboard.press('ArrowRight')
  await expect(rute.getByRole('tab', { name: 'Dari luar Kalimantan' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await expect(rute.getByRole('tabpanel')).toContainText('Terbang')
  await berau.click()
  const langkah = rute.getByRole('tabpanel')
  await expect(langkah).toContainText('Tanjung Redeb')
  await expect(langkah.getByRole('button')).toHaveCount(0)
  await expect(langkah.getByRole('listitem').getByRole('paragraph')).toHaveCount(4)
  await expect(page.getByText('Kredit foto')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
})

test('kedua pin kampung membuka informasi dan mengembalikan fokus', async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>',
    }),
  )
  await page.goto('/maratua')
  const peta = page.getByRole('region', { name: /^Peta Maratua/ })
  await peta.scrollIntoViewIfNeeded()
  for (const nama of ['Teluk Harapan', 'Payung-Payung']) {
    const pin = peta.getByRole('button', { name: nama })
    await pin.click()
    const info = page.getByRole('region', { name: 'Info ' + nama })
    await expect(info).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(info).toBeHidden()
    await expect(pin).toBeFocused()
  }
})

test('teks hero muncul di atas foto setelah animasi selesai dan hilang saat digulir naik', async ({
  page,
}) => {
  await page.goto('/maratua')
  const hero = page.locator('#hero[data-gerak]')
  await expect(hero).toBeVisible()
  const teks = page.locator('[data-teks-akhir]')
  await expect(teks).toHaveCSS('opacity', '0')
  // 90% jarak gulir: foto sudah penuh (75%) dan hero masih menempel.
  await hero.evaluate((el) =>
    window.scrollTo(0, ((el as HTMLElement).offsetHeight - innerHeight) * 0.9),
  )
  await expect(teks).toHaveCSS('opacity', '1')
  await expect(teks.getByRole('link', { name: 'Lihat cara ke sana' })).toBeInViewport()
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(teks).toHaveCSS('opacity', '0')
})

test('teks hero langsung tampil bila gerakan dikurangi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/maratua')
  await expect(page.locator('[data-teks-akhir]')).toHaveCSS('opacity', '1')
  await expect(page.getByRole('link', { name: 'Lihat cara ke sana' })).toBeInViewport()
})

test('bagian jaga statis dengan satu foto dan lima kotak', async ({ page }) => {
  await page.goto('/maratua')
  const jaga = page.getByRole('region', { name: 'Yang kami jaga bersama warga' })
  await expect(jaga.getByRole('article')).toHaveCount(6)
  await expect(jaga.locator('img')).toHaveCount(1)
  await expect(jaga.getByRole('tab')).toHaveCount(0)
})

test('klaster dihitung empat tanpa multidisipliner', async ({ page }) => {
  for (const url of ['/maratua', '/program']) {
    await page.goto(url)
    const baris = page
      .locator('dl > div')
      .filter({ has: page.locator('dt', { hasText: /^klaster$/ }) })
    await expect(baris.locator('dd')).toHaveText('4')
  }
})
