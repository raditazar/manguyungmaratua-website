import { expect, test } from '@playwright/test'

test('canonical dan metadata berbagi konsisten dengan sitemap', async ({ page, request }) => {
  test.skip(test.info().project.name !== 'desktop')
  test.setTimeout(120000)

  const sitemap = await request.get('/sitemap.xml')
  const lokasi = Array.from((await sitemap.text()).matchAll(/<loc>([^<]*)<\/loc>/g), (m) => m[1])
  expect(lokasi.length).toBeGreaterThan(0)
  const origin = new URL(lokasi[0]).origin
  const robots = await request.get('/robots.txt')
  expect((await robots.text()).split(/\r?\n/)).toContain(`Sitemap: ${origin}/sitemap.xml`)

  const gambar = new Set<string>()
  for (const loc of lokasi) {
    const url = new URL(loc)
    expect(url.origin, loc).toBe(origin)
    await page.goto(url.pathname)
    const head = page.locator('head')
    const href = await head.locator('link[rel="canonical"]').getAttribute('href')
    expect(new URL(href!).href, loc).toBe(url.href)
    for (const properti of ['og:title', 'og:description']) {
      await expect(head.locator(`meta[property="${properti}"]`), loc).toHaveAttribute(
        'content',
        /\S/,
      )
    }
    await expect(head.locator('meta[name="twitter:card"]'), loc).toHaveAttribute(
      'content',
      'summary_large_image',
    )
    const foto = await head
      .locator('meta[property="og:image"]')
      .evaluateAll((tags) => tags.map((tag) => tag.getAttribute('content')!))
    expect(foto.length, loc).toBeGreaterThan(0)
    for (const src of foto) {
      expect(src, loc).toMatch(/^https?:\/\//)
      gambar.add(new URL(src).href)
    }
  }

  for (const url of gambar) {
    const respons = await request.get(url)
    expect(respons.status(), url).toBe(200)
    expect(respons.headers()['content-type'], url).toMatch(/^image\//)
  }
})
