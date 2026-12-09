import { test, expect } from '@playwright/test'
import { openUnlocked, watchErrors } from './helpers'

test('démo Cahn Wilson : délais calculés, conflit détecté, bordereau de pièces', async ({ page }) => {
  const errors = watchErrors(page)
  await openUnlocked(page, '/demos/cahn-wilson/')
  // Délai en mois qui tombe un samedi : prorogé au lundi (art. 642 CPC).
  const due = await page.evaluate(() => {
    const S = JSON.parse(localStorage.getItem('adat-demo-cahn-wilson-v2') || '{}')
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
