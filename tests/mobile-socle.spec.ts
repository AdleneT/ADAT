import { test, expect, type Page } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'
import { watchErrors } from './helpers'

/* Règles téléphone du socle marque blanche : elles valent pour chaque CRM, quelle que soit sa charte. */
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

async function unlock(page: Page, url: string) {
  await page.addInitScript(() => { try { localStorage.setItem('crmos-tour-done', '1') } catch {} })
  await page.goto(url)
  await page.locator('[data-lockuser]').first().tap()
  for (const k of '1111') await page.keyboard.press(k)
  await expect(page.locator('#lock .lock')).toHaveCount(0, { timeout: 8000 })
  await page.locator('.intro').click({ timeout: 500 }).catch(() => {})
  await expect(page.locator('#desk [data-app]').first()).toBeVisible()
}

async function swipe(page: Page, x0: number, x1: number, y: number) {
  const cdp = await page.context().newCDPSession(page)
  const pt = (x: number) => [{ x, y }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0) })
  for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + (x1 - x0) * i / 8) })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

const urls = ['/app', ...readdirSync('public/demos/presets')// les vraies instances (cloud) demandent une connexion : elles partagent le même socle, testé ici sur les démos
  .filter(f => f.endsWith('.js') && !/cloud\s*:\s*\{/.test(readFileSync('public/demos/presets/' + f, 'utf8'))).map(f => '/demos/' + f.replace(/\.js$/, ''))]
for (const url of urls) {
  test(`téléphone ${url} : sans dock, fonds pleins, un axe par zone, widgets au balayage, portrait`, async ({ page }) => {
    const errors = watchErrors(page)
    await unlock(page, url)
    await expect(page.locator('#dock')).toBeHidden()
    // Fonds pleins : aucune fenêtre ni icône transparente.
    const app = (await page.locator('#desk [data-app]').first().getAttribute('data-app'))!
    await page.locator(`#desk [data-app="${app}"]`).tap()
    const bg = await page.locator('.win').first().evaluate(e => getComputedStyle(e).backgroundColor)
    expect(bg, 'fond de fenêtre opaque').not.toMatch(/rgba\(.*,\s*0?\.\d+\)|transparent/)
    // Un seul axe de défilement par zone, dans chaque appli.
    const apps = await page.locator('#desk [data-app]').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.app!))
    await page.locator('.win .dots .x').first().tap()
    for (const a of apps) {
      await page.locator(`#desk [data-app="${a}"]`).tap()
      await expect(page.locator('.win').first()).toBeVisible()
      const both = await page.evaluate(() => [...document.querySelectorAll('.win, .win *')].filter(e => {
        const s = getComputedStyle(e)
        return e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(s.overflowX) && e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(s.overflowY)
      }).map(e => e.className))
      expect(both, `appli ${a}`).toEqual([])
      await page.locator('.win .dots .x').first().tap()
      await expect(page.locator('.win')).toHaveCount(0)
    }
    // Widgets au balayage, si l'instance en a.
    if (await page.locator('#desk .wcol').count()) {
      await swipe(page, 60, 340, 450)
      await expect(page.locator('#desk .wcol')).toBeVisible()
      await page.waitForTimeout(400)
      await swipe(page, 340, 40, 400)
      await expect(page.locator('#desk .wcol')).toBeHidden()
    }
    // Paysage refusé.
    await page.setViewportSize({ width: 844, height: 390 })
    expect(await page.evaluate(() => getComputedStyle(document.body, '::after').content)).toContain('Tournez votre téléphone')
    expect(errors).toEqual([])
  })
}
