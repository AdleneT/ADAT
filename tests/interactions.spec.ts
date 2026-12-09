import { test, expect } from '@playwright/test'
import { openUnlocked, watchErrors } from './helpers'

const state = (page: import('@playwright/test').Page) => page.evaluate(() => JSON.parse(localStorage.getItem('crmos-master-v2')!))
// « Demain » au sens du navigateur (fuseau Europe/Paris de la config), pas de la machine de test : ils diffèrent autour de minuit.
const tomorrow = (page: import('@playwright/test').Page) => page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') })

test('⌘K crée une tâche datée et attribuée par mention, le membre est prévenu', async ({ page }) => {
  const errors = watchErrors(page)
  await openUnlocked(page)
  await page.keyboard.press('ControlOrMeta+k')
  await page.locator('#palq').pressSequentially('Rappeler Paul demain @Hug')
  await expect(page.locator('.mpop')).toBeVisible()
  await page.keyboard.press('Enter') // choisit Hugo dans la liste des mentions
  await expect(page.locator('#palq')).toHaveValue('Rappeler Paul demain @Hugo ')
  await expect(page.locator('#pall li.act').first()).toContainText('Créer la tâche « Rappeler Paul »')
  await page.keyboard.press('Enter')
  const s = await state(page)
  const t = s.tasks.find((x: any) => x.t === 'Rappeler Paul')
  expect(t).toBeTruthy()
  expect(t.o).toBe('hug')
  expect(t.due).toBe(await tomorrow(page))
  expect(s.notifs.some((n: any) => n.u === 'hug' && /mentionné/.test(n.t))).toBe(true)
  expect(errors).toEqual([])
})

test('⌘K crée une affaire avec son montant', async ({ page }) => {
  await openUnlocked(page)
  await page.keyboard.press('ControlOrMeta+k')
  await page.locator('#palq').fill('Refonte boutique 12k€')
  await page.locator('#pall li', { hasText: 'Créer l’affaire' }).click()
  const s = await state(page)
  expect(s.deals.find((d: any) => d.t === 'Refonte boutique')?.m).toBe(12000)
})

test('Tableaux : édition directe au clavier, annulable', async ({ page }) => {
  const errors = watchErrors(page)
  await openUnlocked(page)
  await page.locator('#dock [data-open="grid"]').click()
  const win = page.locator('.win[aria-label="Tableaux"]')
  await win.locator('[data-gobj="deal"]').click()
  // Cellule « Montant » de la première ligne : double-clic, saisie, Entrée
  const cell = win.locator('td[data-gc="m"]').first()
  await cell.dblclick()
  await win.locator('[data-gin]').fill('9999')
  await page.keyboard.press('Enter')
  await expect(win.locator('td[data-gc="m"]').first()).toContainText('9 999')
  expect((await state(page)).deals[0].m).toBe(9999)
  // Navigation au clavier puis Entrée pour éditer l'étape (liste)
  await win.locator('td[data-gc="m"]').first().click()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect(win.locator('select[data-gin]')).toBeFocused()
  await win.locator('select[data-gin]').selectOption('gagne')
  expect((await state(page)).deals[0].st).toBe('gagne')
  // ⌘Z annule la dernière modification
  await page.evaluate(() => (document.activeElement as HTMLElement)?.blur())
  await page.keyboard.press('ControlOrMeta+z')
  expect((await state(page)).deals[0].st).not.toBe('gagne')
  expect(errors).toEqual([])
})

test('Tableaux : actions groupées (faites, responsable, suppression confirmée)', async ({ page }) => {
  await openUnlocked(page)
  await page.locator('#dock [data-open="grid"]').click()
  const win = page.locator('.win[aria-label="Tableaux"]')
  await win.locator('[data-gobj="tasks"]').click()
  const boxes = win.locator('[data-gsel]')
  await boxes.nth(0).check()
  await boxes.nth(1).check()
  await expect(win.locator('.gbulk')).toContainText('2 sélectionnés')
  await win.locator('[data-gbulk="o"]').selectOption('mal')
  await win.locator('[data-gbulkdo="done"]').click()
  let s = await state(page)
  const ids = await win.locator('tr.gsel').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.grow))
  for (const id of ids) { const t = s.tasks.find((x: any) => x.id === id); expect(t.done).toBe(true); expect(t.o).toBe('mal') }
  const before = s.tasks.length
  await win.locator('[data-gbulkdo="del"]').click()
  expect((await state(page)).tasks.length).toBe(before) // premier clic : demande de confirmation
  await win.locator('[data-gbulkdo="del"]', { hasText: 'Confirmer' }).click()
  expect((await state(page)).tasks.length).toBe(before - 2)
})

test('raccourcis : G puis C, ?, Échap, F6', async ({ page }) => {
  await openUnlocked(page)
  await page.keyboard.press('g')
  await page.keyboard.press('c')
  await expect(page.locator('.win[aria-label="Contacts"]')).toBeVisible()
  await page.keyboard.press('g')
  await page.keyboard.press('t')
  await expect(page.locator('.win[aria-label="Tâches"]')).toBeVisible()
  await page.keyboard.press('F6')
  await page.keyboard.press('Escape')
  await expect(page.locator('.win')).toHaveCount(1)
  await page.evaluate(() => (document.activeElement as HTMLElement)?.blur())
  await page.keyboard.press('?')
  await expect(page.locator('.keys-help')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.keys-help')).toHaveCount(0)
  await expect(page.locator('.win')).toHaveCount(1) // Échap ferme l'aide, pas la fenêtre
})

test('mention dans la messagerie d\'équipe : surlignée et notifiée', async ({ page }) => {
  await openUnlocked(page)
  await page.locator('[data-clist]').click()
  await page.locator('[data-conv="grp"]').click()
  const input = page.locator('[data-cv="grp"] input')
  await input.fill('On cale ça avec @Inès ')
  await input.press('Enter')
  await expect(page.locator('[data-cv="grp"] .mention').last()).toHaveText('@Inès')
  const s = await state(page)
  expect(s.notifs.some((n: any) => n.u === 'ine' && /mentionné/.test(n.t))).toBe(true)
})

test('appli installable et utilisable hors ligne', async ({ page, context, request }) => {
  const m = await request.get('/app/manifest.webmanifest')
  expect(m.ok()).toBeTruthy()
  expect((await m.json()).display).toBe('standalone')
  expect((await request.get('/demos/amane/manifest.webmanifest')).ok()).toBeTruthy()
  await page.goto('/app')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload() // la page passe par le service worker et entre dans le cache
  await expect(page.locator('#lock .lock')).toBeVisible()
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('#lock .lock')).toBeVisible()
  await context.setOffline(false)
})
