
import { test, expect } from '@playwright/test'
test('smoke: shell y lista de eventos', async ({ page }) => {
  await page.goto('/app/events')
  await expect(page).toHaveTitle(/WebDeEventos|Eventos|Agenda/i)
  const anyTextbox = await page.getByRole('textbox').first().isVisible().catch(()=>false)
  expect(anyTextbox).toBeTruthy()
})
