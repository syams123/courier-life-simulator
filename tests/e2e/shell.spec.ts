import { expect, test } from '@playwright/test'

test('shell Indonesia sesuai viewport dan menyimpan preferensi', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('MasKurir: Life Simulator 3D')
  await expect(page.getByText('Dari Antar Paket, Jadi Bos Ekspedisi.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Pengaturan' })).toHaveAttribute('href', '#pengaturan')
  const fitsViewport = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  expect(fitsViewport).toBe(true)

  const setting = page.getByRole('checkbox', { name: 'Kurangi animasi' })
  await expect(setting).toBeEnabled()
  await setting.click()
  await expect(setting).toBeChecked()
  await page.reload()
  await expect(setting).toBeEnabled()
  await expect(setting).toBeChecked()
})

test('build produksi membuka shell dan pengaturan saat offline', async ({ page, context }) => {
  const response = await page.goto('/')
  expect(response?.ok()).toBe(true)
  const manifest = await page.request.get('/manifest.webmanifest')
  expect(manifest.ok()).toBe(true)
  expect(await manifest.json()).toMatchObject({
    name: 'MasKurir: Life Simulator 3D',
    display: 'standalone',
    lang: 'id',
  })

  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const setting = page.getByRole('checkbox', { name: 'Kurangi animasi' })
  await expect(setting).toBeEnabled()
  await setting.click()
  await expect(setting).toBeChecked()
})
