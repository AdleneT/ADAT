import { test, expect } from '@playwright/test'

const PAGES = [
  ['/mentions-legales', 'Mentions légales'],
  ['/conditions', 'Conditions générales d’utilisation et de vente'],
  ['/regles-communaute', 'Règles de la communauté'],
  ['/confidentialite', 'Politique de confidentialité'],
] as const

for (const [path, title] of PAGES) {
  test(`page juridique ${path} : titre, date, liens croisés`, async ({ page }) => {
    const res = await page.goto(path)
    expect(res?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    await expect(page.getByText('En vigueur au 20 décembre 2026.')).toBeVisible()
    for (const [href] of PAGES) await expect(page.locator(`.legal-nav a[href="${href}"]`)).toHaveCount(1)
  })
}

test('la landing renvoie aux quatre documents et le formulaire informe sur les données', async ({ page }) => {
  await page.goto('/')
  for (const [href] of PAGES) await expect(page.locator(`.statusbar a[href="${href}"]`)).toHaveCount(1)
  await expect(page.locator('.sysdlg-legal a[href="/confidentialite"]')).toHaveCount(1)
})

test('l’hébergement annoncé reste l’Union européenne, jamais la France', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('body')).not.toContainText('Serveurs en France')
  await expect(page.locator('body')).toContainText('Francfort')
})
