import { test, expect } from '@playwright/test'
import { typePin, watchErrors } from './helpers'

test('le CRM est servi avec une CSP à empreintes, sans unsafe-inline pour les scripts', async ({ request }) => {
  const r = await request.get('/app')
  expect(r.ok()).toBeTruthy()
  const csp = r.headers()['content-security-policy']
  expect(csp).toMatch(/script-src 'self' 'sha256-/)
  expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/)
  expect(csp).toContain("frame-ancestors 'self'")
  expect(r.headers()['x-content-type-options']).toBe('nosniff')
  expect(r.headers()['cache-control']).toContain('no-cache')
})

test('le site a ses en-têtes de sécurité', async ({ request }) => {
  const r = await request.get('/')
  const h = r.headers()
  expect(h['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin')
  expect(h['permissions-policy']).toContain('camera=()')
})

test('un script injecté dans le CRM est bloqué par la CSP', async ({ page }) => {
  await page.goto('/app')
  const ran = await page.evaluate(async () => {
    ;(window as any).__xss = false
    const d = document.createElement('div')
    d.innerHTML = '<img src="x" onerror="window.__xss=true">'
    document.body.appendChild(d)
    await new Promise(r => setTimeout(r, 300))
    return (window as any).__xss
  })
  expect(ran).toBe(false)
})

test('démo : les codes PIN de démonstration restent affichés', async ({ page }) => {
  await page.goto('/app')
  await expect(page.locator('.lhint')).toContainText('Démo')
})

test('vraie instance : aucun code par défaut, le membre choisit le sien', async ({ page }) => {
  const errors = watchErrors(page)
  await page.addInitScript(() => {
    ;(window as any).ADAT_PRESET = { key: 'test-reelle', demo: false, title: 'Instance réelle' }
    try { localStorage.setItem('crmos-tour-done', '1') } catch {}
  })
  await page.goto('/app')
  await expect(page.locator('.lhint')).toHaveCount(0)
  await page.locator('[data-lockuser="ine"]').click()
  // Le code de démo 3333 ne marche pas : il sert seulement de premier choix, et il est refusé s'il est trop simple.
  await typePin(page, '1111')
  await expect(page.locator('.lerr')).toContainText('trop simple')
  await typePin(page, '4826')
  await expect(page.locator('.lock .hint')).toContainText('Confirmez')
  await typePin(page, '4826')
  await expect(page.locator('#lock .lock')).toHaveCount(0, { timeout: 5000 })
  const pins = await page.evaluate(() => localStorage.getItem('test-reelle-pins'))
  expect(JSON.parse(pins!)).toEqual({ ine: '4826' })
  expect(errors).toEqual([])
})

test('après 5 erreurs de code, il faut attendre', async ({ page }) => {
  await page.goto('/app')
  await page.locator('[data-lockuser="ine"]').click()
  for (let i = 0; i < 5; i++) await typePin(page, '9999')
  await expect(page.locator('.lerr')).toContainText("Trop d'essais")
  await typePin(page, '3333') // le bon code est refusé pendant l'attente
  await expect(page.locator('#lock .lock')).toBeVisible()
  await expect(page.locator('.lerr')).toContainText("Trop d'essais")
})

test('la landing se charge sans violation de CSP', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error' && /Content Security Policy|Refused to/.test(m.text())) errors.push(m.text()) })
  await page.goto('/')
  await page.mouse.wheel(0, 4000)
  await page.waitForTimeout(1500)
  expect(errors).toEqual([])
})
