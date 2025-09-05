
import { test, expect } from '@playwright/test'

test('i18n: switch to English and back to Spanish', async ({ page }) => {
  await page.goto('/app/events')
  // Simular cambio de language guardando en localStorage y recargando
  await page.evaluate(()=> localStorage.setItem('i18nextLng','en'))
  await page.reload()
  await expect(page).toHaveTitle(/Academic|Agenda|Events/i)
  await page.evaluate(()=> localStorage.setItem('i18nextLng','es'))
  await page.reload()
  await expect(page).toHaveTitle(/Agenda|Eventos/i)
})
