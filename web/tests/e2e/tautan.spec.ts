import { expect, test } from '@playwright/test'

test('tautan publik valid dan halaman tidak meluber', async ({ page, request }) => {
  test.setTimeout(120000)
  const internal = new Set<string>()
  for (const path of ['/', '/maratua', '/program', '/tim', '/mitra']) {
    const respons = await page.goto(path)
    expect(respons?.status(), path).toBeLessThan(400)
    const sisa = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(sisa, path).toBeLessThanOrEqual(0)
    const tautan = await page
      .locator('a[href]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')!))
    for (const href of tautan) {
      if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue
      if (href.startsWith('/') && !href.startsWith('//')) {
        if (!href.startsWith('/admin')) internal.add(href.split('#')[0])
      } else {
        expect(href, path).toMatch(/^https:\/\//)
        expect(new URL(href).hostname).toBeTruthy()
      }
    }
  }
  for (const url of internal) {
    const respons = await request.get(url)
    expect(respons.status(), url).toBeLessThan(400)
  }
})
