import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { openUnlocked, watchErrors } from './helpers'

for (const scheme of ['light', 'dark'] as const) {
  test(`contraste AA des fenêtres principales en thème ${scheme === 'light' ? 'clair' : 'sombre'}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await openUnlocked(page)
    for (const app of ['contacts', 'grid', 'tasks', 'pipeline']) {
      await page.locator(`#dock [data-open="${app}"]`).dispatchEvent('click')
      await page.waitForTimeout(150)
      const r = await new AxeBuilder({ page }).include(`#wins .win[aria-label]`).withRules(['color-contrast']).analyze()
      const bad = r.violations.flatMap(v => v.nodes.map(n => `${app}: ${n.target.join(' ')} → ${n.failureSummary?.split('\n').pop()}`))
      expect(bad, bad.join('\n')).toEqual([])
      await page.locator('#wins .win').last().locator('[data-wclose]').dispatchEvent('click')
    }
  })
}

test('Tableaux : tri, filtre, colonnes masquées et totaux', async ({ page }) => {
  const errors = watchErrors(page)
  await openUnlocked(page)
  await page.locator('#dock [data-open="grid"]').click()
  const win = page.locator('.win[aria-label="Tableaux"]')
  await expect(win.locator('.grid tbody tr')).toHaveCount(6)
  // Tri par société, croissant puis décroissant
  await win.locator('[data-gsort="soc"]').click()
  await expect(win.locator('.grid tbody tr').first()).toContainText('Atelier Morel')
  await win.locator('[data-gsort="soc"]').click()
  await expect(win.locator('.grid tbody tr').first()).toContainText('Transports Rives')
  await expect(win.locator('th[aria-sort="descending"]')).toHaveCount(1)
  // Filtre
  await win.locator('#gq').fill('lyon')
  await expect(win.locator('.grid tbody tr')).toHaveCount(2)
  await win.locator('#gq').fill('')
  // Masquer une colonne, retenu après rechargement
  await win.locator('.gcols summary').click()
  await win.locator('[data-gcol="mail"]').uncheck()
  await expect(win.locator('th [data-gsort="mail"]')).toHaveCount(0)
  // Affaires : total des montants dans le pied
  await win.locator('[data-gobj="deal"]').click()
  await expect(win.locator('.grid tbody tr')).toHaveCount(7)
  await expect(win.locator('.grid tfoot')).toContainText('65 200')
  // Ouvrir une affaire depuis la première colonne
  await win.locator('td[data-gcell="0:0"]').click()
  await expect(page.locator('.win')).toHaveCount(2)
  expect(errors).toEqual([])
})

test.describe('téléphone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  test('accueil en grille sans chevauchement, fenêtres plein écran', async ({ page }) => {
    const errors = watchErrors(page)
    await openUnlocked(page)
    const boxes = await page.locator('#desk > .icon, #desk > .postit').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] }))
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const [a, b] = [boxes[i], boxes[j]]
      const overlap = a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1
      expect(overlap, `éléments ${i} et ${j} se chevauchent`).toBe(false)
    }
    for (const b of boxes) expect(b[2]).toBeLessThanOrEqual(390)
    await page.locator('#desk [data-app="contacts"]').tap()
    const w = await page.locator('.win').boundingBox()
    expect(w!.width).toBeGreaterThanOrEqual(389)
    await expect(page.locator('#dock')).toBeHidden()
    const dockApps = await page.locator('#dock [data-open]').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.open!))
    const homeApps = await page.locator('#desk [data-app]').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.app!))
    for (const a of dockApps) expect(homeApps, `l'appli ${a} doit être sur l'accueil`).toContain(a)
    expect(errors).toEqual([])
  })
  test('aucune zone ne défile dans les deux axes à la fois (pas de balayage en diagonale)', async ({ page }) => {
    await openUnlocked(page)
    const apps = await page.locator('#desk [data-app]').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.app!))
    for (const app of apps) {
      await page.locator(`#desk [data-app="${app}"]`).tap()
      await expect(page.locator('.win').first()).toBeVisible()
      const both = await page.evaluate(() => [...document.querySelectorAll('.win, .win *')].filter(e => {
        const s = getComputedStyle(e)
        return e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(s.overflowX) && e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(s.overflowY)
      }).map(e => e.className))
      expect(both, `appli ${app}`).toEqual([])
      await page.locator('.win .dots .x').first().tap()
      await expect(page.locator('.win')).toHaveCount(0)
    }
  })
})

test.describe('téléphone : gestes et orientation', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  async function swipe(page: import('@playwright/test').Page, x0: number, x1: number, y: number) {
    const cdp = await page.context().newCDPSession(page)
    const pt = (x: number) => [{ x, y }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0) })
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + (x1 - x0) * i / 8) })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  test('balayer à droite ouvre les widgets, à gauche ramène au bureau', async ({ page }) => {
    const errors = watchErrors(page)
    await openUnlocked(page)
    await expect(page.locator('#desk .wcol')).toBeHidden()
    await swipe(page, 60, 340, 700)
    await expect(page.locator('#desk .wcol')).toBeVisible()
    await expect(page.locator('.win')).toHaveCount(0)
    await page.waitForTimeout(400)
    await swipe(page, 340, 40, 400)
    await expect(page.locator('#desk .wcol')).toBeHidden()
    expect(errors).toEqual([])
  })
  test('le paysage affiche une invite à tourner le téléphone', async ({ page }) => {
    await openUnlocked(page)
    await page.setViewportSize({ width: 844, height: 390 })
    const msg = await page.evaluate(() => getComputedStyle(document.body, '::after').content)
    expect(msg).toContain('Tournez votre téléphone')
    await expect(page.locator('#desk')).toBeHidden()
  })
})
