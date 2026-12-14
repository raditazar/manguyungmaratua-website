import { readFile } from 'node:fs/promises'
import { idTranslations as id } from '@payloadcms/translations/languages/id'
import { expect, test, type Page } from '@playwright/test'

async function masuk(page: Page, peran: 'admin' | 'kontributor') {
  const akun = JSON.parse(await readFile('test-results/e2e-akun.json', 'utf8'))[peran]
  await page.goto('/admin/login')
  await page.locator('input[name="email"]').fill(akun.email)
  await page.locator('input[name="password"]').fill(akun.password)
  await page.getByRole('button', { name: id.authentication.login }).click()
  await expect(page.locator('.dashboard')).toBeVisible()
}

test('admin masuk ke dasbor', async ({ page }) => {
  await masuk(page, 'admin')
  await expect(page.getByRole('heading', { name: 'Kesiapan rilis', exact: true })).toBeVisible()
})

test('kontributor saintek dapat menerbitkan perubahan status program', async ({ page }) => {
  await masuk(page, 'kontributor')
  await expect(page.getByRole('heading', { name: 'Kesiapan rilis', exact: true })).toHaveCount(0)
  const respons = await page.request.get('/api/programs', {
    params: { 'where[klaster][equals]': 'saintek', limit: 1, depth: 0 },
  })
  expect(respons.ok()).toBeTruthy()
  const { docs } = await respons.json()
  await page.goto('/admin/collections/programs/' + docs[0].id)
  await expect(page.getByRole('button', { name: id.version.saveDraft })).toBeVisible()
  await expect(
    page
      .getByRole('button', { name: id.version.publish, exact: true })
      .or(page.getByRole('button', { name: id.version.publishChanges, exact: true })),
  ).toBeVisible()
  await expect(page.locator('#field-status').getByRole('combobox')).toBeEditable()
  await expect(page.locator('input[name="nama"]')).not.toBeEditable()
})
