import { expect, type Page } from '@playwright/test'

/** Relève les erreurs JavaScript et les violations de CSP de la page. */
export function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', e => errors.push('pageerror: ' + e.message))
  page.on('console', m => {
    if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|net::ERR_|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text())
  })
  return errors
}

/** Tape un code PIN au clavier sur l'écran de verrouillage. */
export async function typePin(page: Page, pin: string) {
  for (const k of pin) await page.keyboard.press(k)
}

const DEMO_PINS: Record<string, string> = { cam: '1111', hug: '2222', ine: '3333', mal: '4444' }

/** Ouvre une page du CRM et la déverrouille avec le code de démo du membre (cam est administrateur dans le master). */
export async function openUnlocked(page: Page, url = '/app', who = 'cam') {
  await page.addInitScript(() => { try { localStorage.setItem('crmos-tour-done', '1') } catch {} })
  await page.goto(url)
  await expect(page.locator('#lock .lock')).toBeVisible()
  await page.locator(`[data-lockuser="${who}"]`).click()
  await typePin(page, DEMO_PINS[who])
  await expect(page.locator('#lock .lock')).toHaveCount(0, { timeout: 5000 })
  await expect(page.locator('#dock [data-open], #desk [data-app]').first()).toBeVisible()
}
