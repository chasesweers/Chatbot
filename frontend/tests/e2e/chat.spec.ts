import { test, expect } from '@playwright/test'

// Drives the full stack: the React app talks to the Node proxy in mock mode
// (no API key), so this runs anywhere. Also captures the README screenshots.
test('open the widget, stream a reply, and toggle theme', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Open chat assistant' }).click()
  await page.getByLabel('Message input').fill('Tell me what this widget can do')
  await page.getByRole('button', { name: 'Send message' }).click()

  // The mock reply streams in over SSE and renders as markdown.
  await expect(page.getByText('mock reply')).toBeVisible({ timeout: 15_000 })
  await page.screenshot({ path: '../docs/screenshot-dark.png' })

  // Flip to the light theme and capture it too.
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await expect(page.locator('body.light')).toBeAttached()
  await page.screenshot({ path: '../docs/screenshot-light.png' })
})
