import { test, expect } from '@playwright/test'
import { openUnlocked, watchErrors } from './helpers'
import { readdirSync } from 'node:fs'

test('le master se déverrouille et ouvre chaque appli du dock sans erreur', async ({ page }) => {
  const errors = watchErrors(page)
  await openUnlocked(page)
  const apps = await page.locator('#dock [data-open]').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.open!))
  expect(apps.length).toBeGreaterThanOrEqual(5)
  for (const app of apps) {
    await page.locator(`#dock [data-open="${app}"]`).click()
    await expect(page.locator('#dock [data-open="' + app + '"].open')).toHaveCount(1)
  }
  expect(errors).toEqual([])
})

test('chaque module de l\'App Store s\'installe et s\'ouvre sans erreur', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await openUnlocked(page)
  await page.locator('#dock [data-open="store"]').click()
  const mods = await page.locator('[data-cmd^="mod:"]').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.cmd!.slice(4)))
  expect(mods.length).toBeGreaterThanOrEqual(13)
  for (const k of mods) {
    const b = page.locator(`[data-cmd="mod:${k}"]`)
    if ((await b.textContent())?.includes('Installer')) await b.dispatchEvent('click') // l'installation ouvre la fenêtre du module par-dessus la boutique
  }
  // L'installation ouvre déjà la fenêtre du module : chaque module doit avoir rendu sa fenêtre.
  for (const k of mods) await expect(page.locator(`#dock [data-open="${k}"].open`)).toHaveCount(1)
  expect(await page.locator('section.win').count()).toBeGreaterThanOrEqual(mods.length)
  expect(errors).toEqual([])
})

test('la palette ⌘K s\'ouvre et trouve un contact', async ({ page }) => {
  await openUnlocked(page)
  await page.keyboard.press('ControlOrMeta+k')
  await expect(page.locator('#palq')).toBeVisible()
  await page.locator('#palq').fill('a')
  await expect(page.locator('#pall li').first()).toBeVisible()
})

test('les données survivent au rechargement', async ({ page }) => {
  await openUnlocked(page, '/app', 'ine') // changer de membre enregistre l'état
  // Le résumé « Votre journée » s'enregistre ~1,2 s après le déverrouillage : on l'attend pour comparer un état stable.
  await page.waitForFunction(() => (JSON.parse(localStorage.getItem('crmos-master-v2') || '{}').notifs || []).some((n: any) => String(n.key || '').startsWith('dg-')))
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('crmos-master-v2') || 'null'))
  expect(before?.me).toBe('ine')
  await page.reload()
  const after = await page.evaluate(() => localStorage.getItem('crmos-master-v2'))
  expect(JSON.parse(after!)).toEqual(before)
})

for (const f of readdirSync('public/demos/presets').filter(f => f.endsWith('.js'))) {
  const name = f.replace(/\.js$/, '')
  test(`la démo ${name} se charge sans erreur ni violation de CSP`, async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto(`/demos/${name}`)
    await expect(page.locator('#lock > *').first()).toBeVisible()
    expect(errors).toEqual([])
  })
}
