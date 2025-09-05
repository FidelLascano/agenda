
import { test, expect } from '@playwright/test'
import { injectAxe, checkA11y } from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.goto('/app/events')
  await injectAxe(page)
})

test('a11y: events list has no serious violations', async ({ page }) => {
  await checkA11y(page, undefined, {
    detailedReport: true,
    axeOptions: { runOnly: ['wcag2a','wcag2aa'] },
    includedImpacts: ['critical','serious']
  })
})
