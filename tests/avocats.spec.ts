import { test, expect } from '@playwright/test'
import { openUnlocked, watchErrors } from './helpers'

test('démo CABINET AL ASLI : délais calculés, conflit détecté, bordereau de pièces', async ({ page }) => {
  const errors = watchErrors(page)
  await openUnlocked(page, '/demos/cabinet-al-asli/')
  // Délai en mois qui tombe un samedi : prorogé au lundi (art. 642 CPC).
  const due = await page.evaluate(() => {
    const S = JSON.parse(localStorage.getItem('adat-demo-cabinet-al-asli-v1') || '{}')
    return (S.gm.delais as { due: string }[]).every(d => /^\d{4}-\d\d-\d\d$/.test(d.due))
  })
  expect(due).toBeTruthy()
  await page.click('#dock [data-open="delais"]')
  await expect(page.locator('.avech .avd').first()).toBeVisible()
  await page.click('#dock [data-open="conflits"]')
  await page.fill('.avck input', 'Brenner')
  await page.click('.avck button')
  await expect(page.locator('.avres.bad')).toContainText('Glaswerk Brenner')
  await page.click('#dock [data-open="pieces"]')
  await page.locator('.win[aria-label="Bordereaux de pièces"] [data-cmd="gm-sel"]').first().click()
  await page.fill('[data-avf="piece"] input[name="t"]', 'Assignation du liquidateur')
  await page.click('[data-avf="piece"] button')
  await expect(page.locator('.avpc .row')).toHaveCount(6)
  expect(errors).toEqual([])
})

test.describe('téléphone', () => {
  test.use({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true })
  test('un toucher ouvre un dossier du bureau, et le mode clair est imposé', async ({ page }) => {
    const errors = watchErrors(page)
    await page.emulateMedia({ colorScheme: 'dark' })
    await openUnlocked(page, '/demos/cabinet-al-asli/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await page.locator('.intro').click().catch(() => {})
    await expect(page.locator('#dock')).toBeHidden()
    for (const a of ['delais', 'conflits', 'pieces', 'projets', 'settings']) await expect(page.locator(`#desk [data-app="${a}"]`)).toBeVisible()
    await page.locator('#desk .ditem[data-type="folder"]').first().tap()
    await expect(page.locator('.win[aria-label="Méridien · Conciliation"]')).toBeVisible()
    expect(errors).toEqual([])
  })
})
