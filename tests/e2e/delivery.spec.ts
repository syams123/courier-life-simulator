import { expect, test } from '@playwright/test'
import type { CDPSession, Locator, Page } from '@playwright/test'

const screenshotDir = process.env.MASKURIR_SCREENSHOTS

async function capture(page: Page, name: string) {
  if (screenshotDir) {
    await page.screenshot({ path: `${screenshotDir}/${name}.png`, scale: 'css', animations: 'disabled' })
  }
}

async function waitForPosition(page: Page, axis: 'cx' | 'cy', goal: number, minimum = true) {
  await page.waitForFunction(({ attribute, threshold, atLeast }) => {
    const coordinate = document.querySelector('[data-testid="map-player"]')?.getAttribute(attribute)
    return coordinate != null && (atLeast ? Number(coordinate) >= threshold : Number(coordinate) <= threshold)
  }, { attribute: axis, threshold: goal, atLeast: minimum })
}

async function moveEast(page: Page, key: 'd' | 'w', x: number) {
  await page.keyboard.down(key)
  try { await waitForPosition(page, 'cx', x) }
  finally { await page.keyboard.up(key) }
}

async function holdTouch(device: CDPSession, element: Locator, awaitResult: () => Promise<unknown>, relativeX = 0.5, relativeY = 0.5) {
  const box = await element.boundingBox()
  if (!box) throw new Error('Kontrol sentuh tidak tampak.')
  await device.send('Input.dispatchTouchEvent', {
    type: 'touchStart', touchPoints: [{ x: box.x + box.width * relativeX, y: box.y + box.height * relativeY }],
  })
  try { await awaitResult() }
  finally { await device.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
}

async function begin(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Lanjutkan' })).toBeDisabled()
  await page.getByRole('combobox', { name: 'Kualitas grafis' }).selectOption('low')
  await page.getByRole('button', { name: 'Mulai Baru' }).click()
  await expect(page.getByRole('img', { name: 'Minimap Graha Kenanga' })).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('status')).toContainText('Temui supervisor')
}

test('kurir berjalan, berkendara, mengantar, dan membuka kembali checkpoint', async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name === 'chromium-mobile', 'Skenario keyboard dijalankan pada profil desktop.')
  test.setTimeout(90_000)
  if (screenshotDir) {
    const cdp = await context.newCDPSession(page)
    await cdp.send('Network.setBypassServiceWorker', { bypass: true })
    let release = () => {}
    const wait = new Promise<void>((resolve) => { release = resolve })
    const playChunk = '**/assets/Play-*.js'
    await page.route(playChunk, async (route) => {
      await wait
      await route.continue()
    })
    try {
      await page.goto('/')
      await expect(page.getByRole('button', { name: 'Mulai Baru' })).toBeEnabled()
      await capture(page, '02-main-menu')
      await page.getByRole('combobox', { name: 'Kualitas grafis' }).selectOption('low')
      await page.getByRole('button', { name: 'Mulai Baru' }).click()
      await expect(page.getByText('Memuat modul permainan…')).toBeVisible()
      await capture(page, '01-splash')
    } finally {
      release()
      await page.unroute(playChunk)
      await cdp.send('Network.setBypassServiceWorker', { bypass: false })
    }
    await expect(page.getByRole('img', { name: 'Minimap Graha Kenanga' })).toBeVisible({ timeout: 30_000 })
  } else {
    await begin(page)
  }
  await capture(page, '03-gudang')
  const prompt = page.getByTestId('interact-prompt')
  const mission = page.getByRole('status')
  const saldo = page.getByLabel('Saldo', { exact: true })

  // The kinematic collider must stop the runner at the warehouse wall.
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await waitForPosition(page, 'cy', 1.35, false)
  const map = page.getByTestId('map-player')
  await expect.poll(async () => Number(await map.getAttribute('cy'))).toBeLessThan(1.16)
  expect(Number(await map.getAttribute('cy'))).toBeGreaterThan(1.0)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await expect(prompt).toContainText('Terima tugas')
  await page.keyboard.press('e')
  await expect(mission).toContainText('Ambil paket')
  await page.keyboard.down('s')
  await waitForPosition(page, 'cy', 3.8)
  await page.keyboard.up('s')
  if (screenshotDir) {
    await page.keyboard.down('d')
    try {
      await waitForPosition(page, 'cx', 1)
      await capture(page, '04-berjalan')
    } finally { await page.keyboard.up('d') }
  }
  await moveEast(page, 'd', 3)
  await expect(prompt).toContainText('Ambil paket')
  await page.keyboard.press('e')
  await expect(mission).toContainText('Muat paket')
  await moveEast(page, 'd', 5.5)
  await expect(prompt).toContainText('Muat paket')
  await page.keyboard.press('e')
  await expect(mission).toContainText('Bawa paket')
  await page.keyboard.press('e')
  await expect(page.getByLabel('Panel motor')).toBeVisible()
  if (screenshotDir) {
    await page.keyboard.down('w')
    try {
      await waitForPosition(page, 'cx', 16)
      await capture(page, '05-berkendara')
    } finally { await page.keyboard.up('w') }
  }

  await page.keyboard.press('c')
  await moveEast(page, 'w', 28.3)
  await page.keyboard.press('e')
  await expect(page.getByLabel('Panel motor')).toBeVisible()
  await page.keyboard.down('s')
  await expect(prompt).toContainText('Parkir dan turun', { timeout: 20_000 })
  await page.keyboard.up('s')
  await page.keyboard.press('e')
  await expect(page.getByLabel('Panel motor')).toBeHidden()
  await expect(mission).toContainText('Ambil paket dari boks')
  await page.keyboard.press('e')
  await expect(mission).toContainText('Serahkan paket')
  if (!(await prompt.textContent())?.includes('Serahkan paket')) {
    const x = Number(await map.getAttribute('cx'))
    const key = x > 34 ? 's' : 'w'
    await page.keyboard.down(key)
    try { await waitForPosition(page, 'cx', x > 34 ? 34.6 : 33.4, x <= 34) }
    finally { await page.keyboard.up(key) }
  }
  await expect(prompt).toContainText('Serahkan paket')
  await capture(page, '07-pelanggan')
  await page.keyboard.press('e')
  await expect(mission).toContainText('Paket diterima')
  await expect(saldo).toContainText('25.000')
  await expect(page.getByText('0 paket · 40 XP')).toBeVisible()
  await capture(page, '08-reward')
  await page.keyboard.press('e')
  await expect(saldo).toContainText('25.000')

  await page.getByRole('button', { name: 'Jeda' }).click()
  await page.getByRole('button', { name: 'Kembali ke menu' }).click()
  await expect(page.getByRole('button', { name: 'Lanjutkan' })).toBeEnabled()
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('button', { name: 'Lanjutkan' }).click()
  await expect(mission).toContainText('Paket diterima', { timeout: 30_000 })
  await expect(saldo).toContainText('25.000')
  await expect(page.getByText('0 paket · 40 XP')).toBeVisible()
  expect(Number(await map.getAttribute('cx'))).toBeGreaterThan(30)

  await page.getByRole('button', { name: 'Jeda' }).click()
  await page.getByRole('button', { name: 'Kembali ke menu' }).click()
  await page.getByRole('button', { name: 'Mulai Baru' }).click()
  await expect(page.getByText('Mulai baru akan mengganti progres tersimpan.')).toBeVisible()
  await page.getByRole('button', { name: 'Batal' }).click()
  await expect(page.getByRole('button', { name: 'Lanjutkan' })).toBeEnabled()
  await page.getByRole('button', { name: 'Mulai Baru' }).click()
  await page.getByRole('button', { name: 'Ganti progres' }).click()
  await expect(mission).toContainText('Temui supervisor', { timeout: 30_000 })
  await expect(page.getByText('0 paket · 0 XP')).toBeVisible()
})

test('misi pengiriman selesai dengan kontrol sentuh di viewport seluler', async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium-mobile', 'Skenario touch dijalankan pada profil seluler.')
  test.setTimeout(90_000)
  await begin(page)
  const mission = page.getByRole('status')
  const prompt = page.getByTestId('interact-prompt')
  const interact = page.getByRole('button', { name: 'Interaksi' })
  const stick = page.getByRole('group', { name: 'Joystick gerak' })
  const devtools = await context.newCDPSession(page)

  await interact.tap()
  await expect(mission).toContainText('Ambil paket')
  await holdTouch(devtools, stick, () => waitForPosition(page, 'cx', 3), 0.85)
  await interact.tap()
  await expect(mission).toContainText('Muat paket')
  await holdTouch(devtools, stick, () => waitForPosition(page, 'cx', 5.5), 0.85)
  await interact.tap()
  await expect(mission).toContainText('Bawa paket')
  await interact.tap()
  await expect(page.getByRole('group', { name: 'Joystick setir' })).toBeVisible()
  if (screenshotDir) {
    const portrait = page.viewportSize()
    if (!portrait) throw new Error('Viewport seluler belum tersedia.')
    await page.setViewportSize({ width: portrait.height, height: portrait.width })
    await expect(page.getByRole('group', { name: 'Joystick setir' })).toBeInViewport()
    await capture(page, '06-hud-landscape')
    await page.setViewportSize(portrait)
  }
  await page.getByRole('button', { name: 'Kamera' }).tap()
  await holdTouch(devtools, page.getByRole('button', { name: 'Gas' }), () => waitForPosition(page, 'cx', 28.3))
  await holdTouch(devtools, page.getByRole('button', { name: 'Rem' }),
    () => expect(prompt).toContainText('Parkir dan turun', { timeout: 20_000 }))
  await interact.tap()
  await expect(mission).toContainText('Ambil paket dari boks')
  await interact.tap()
  await expect(mission).toContainText('Serahkan paket')
  if (!(await prompt.textContent())?.includes('Serahkan paket')) {
    const map = page.getByTestId('map-player')
    const x = Number(await map.getAttribute('cx'))
    await holdTouch(devtools, stick, () => waitForPosition(page, 'cx', x > 34 ? 34.6 : 33.4, x <= 34),
      0.5, x > 34 ? 0.85 : 0.15)
  }
  await expect(prompt).toContainText('Serahkan paket')
  await interact.tap()
  await expect(mission).toContainText('Paket diterima')
  await expect(page.getByLabel('Saldo', { exact: true })).toContainText('25.000')
  await expect(page.getByText('0 paket · 40 XP')).toBeVisible()

  const viewport = page.viewportSize()
  if (!viewport) throw new Error('Viewport seluler belum tersedia.')
  await page.setViewportSize({ width: viewport.height, height: viewport.width })
  await expect(interact).toBeInViewport()
  await expect(page.getByRole('img', { name: 'Minimap Graha Kenanga' })).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Jeda' })).toBeInViewport()
  await page.setViewportSize({ width: 568, height: 320 })
  const joystick = await page.getByRole('group', { name: 'Joystick gerak' }).boundingBox()
  const panel = await page.locator('.mission-panel').boundingBox()
  const actions = await page.locator('.touch-actions').boundingBox()
  if (!joystick || !panel || !actions) throw new Error('HUD landscape tidak lengkap.')
  expect(panel.y + panel.height).toBeLessThan(joystick.y)
  expect(panel.x + panel.width).toBeLessThan(actions.x)
})

test('WebGL yang terputus menjeda permainan dan dapat dipulihkan', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'chromium-mobile', 'Uji pemulihan GPU dijalankan pada profil desktop.')
  test.setTimeout(60_000)
  await begin(page)
  await page.locator('canvas').evaluate((element: HTMLCanvasElement) => {
    const extension = element.getContext('webgl2')?.getExtension('WEBGL_lose_context')
    if (!extension) throw new Error('Ekstensi WEBGL_lose_context tidak tersedia.')
    element.addEventListener('webglcontextlost', () => {
      element.addEventListener('test-restore', () => extension.restoreContext(), { once: true })
    }, { once: true })
    extension.loseContext()
  })
  await expect(page.getByRole('heading', { name: 'Koneksi grafis terputus' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Kembali bermain' })).toBeDisabled()
  await page.locator('canvas').dispatchEvent('test-restore')
  await expect(page.getByRole('heading', { name: 'Permainan dijeda' })).toBeVisible({ timeout: 15_000 })
  await page.getByRole('button', { name: 'Kembali bermain' }).click()
  await page.keyboard.press('e')
  await expect(page.getByRole('status')).toContainText('Ambil paket')
})
