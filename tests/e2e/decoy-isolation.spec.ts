import { test, expect } from '@playwright/test'

test('decoy password shows notes app with no trace of chat', async ({ page }) => {
  const username = `bob-${Date.now()}`
  await page.goto('/')
  await page.getByText('Create account').click()
  await page.getByPlaceholder('Username').fill(username)
  await page.getByPlaceholder('Decoy password').fill('decoyPw456')
  await page.getByPlaceholder('Real password').fill('realPw456')
  await page.getByPlaceholder('Pairing phrase (shared with partner)').fill('irrelevant-phrase')
  await page.getByText('Create account').click()

  // Signup submits async (Supabase insert + seedDefaultNotes) before the
  // form swaps back to the login view — wait for that swap explicitly
  // instead of racing it.
  await expect(page.getByPlaceholder('Decoy password')).toBeHidden()

  await page.getByPlaceholder('Username').fill(username)
  await page.getByPlaceholder('Password').fill('decoyPw456')
  await page.getByText('Log in').click()

  await expect(page.getByText('Notes')).toBeVisible()
  await expect(page.getByText('Grocery list')).toBeVisible()
  await expect(page.getByPlaceholder('Type a message...')).not.toBeVisible()
})
