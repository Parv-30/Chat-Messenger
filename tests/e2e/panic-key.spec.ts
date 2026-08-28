import { test, expect } from '@playwright/test'

test('double-Esc swaps real chat to decoy notes view', async ({ page }) => {
  const username = `carol-${Date.now()}`
  const pairingPhrase = 'panic-test-phrase'
  await page.goto('/')
  await page.getByText('Create account').click()
  await page.getByPlaceholder('Username').fill(username)
  await page.getByPlaceholder('Decoy password').fill('decoyPw789')
  await page.getByPlaceholder('Real password').fill('realPw789')
  await page.getByPlaceholder('Pairing phrase (shared with partner)').fill(pairingPhrase)
  await page.getByText('Create account').click()
  await expect(page.getByPlaceholder('Decoy password')).toBeHidden()

  await page.getByPlaceholder('Username').fill(username)
  await page.getByPlaceholder('Password').fill('realPw789')
  await page.getByPlaceholder('Pairing phrase (first real login only)').fill(pairingPhrase)
  await page.getByText('Log in').click()

  await expect(page.getByPlaceholder('Type a message...')).toBeVisible()

  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')

  await expect(page.getByText('Notes')).toBeVisible()
})
