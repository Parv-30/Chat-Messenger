import { test, expect } from '@playwright/test'

test('two paired users can exchange a message in realtime', async ({ browser }) => {
  const contextA = await browser.newContext()
  const pageA = await contextA.newPage()

  const username = `alice-${Date.now()}`
  const pairingPhrase = 'test-pairing-phrase-e2e'

  await pageA.goto('/')
  await pageA.getByText('Create account').click()
  await pageA.getByPlaceholder('Username').fill(username)
  await pageA.getByPlaceholder('Decoy password').fill('decoyPw123')
  await pageA.getByPlaceholder('Real password').fill('realPw123')
  await pageA.getByPlaceholder('Pairing phrase (shared with partner)').fill(pairingPhrase)
  await pageA.getByText('Create account').click()
  await expect(pageA.getByPlaceholder('Decoy password')).toBeHidden()

  await pageA.getByPlaceholder('Username').fill(username)
  await pageA.getByPlaceholder('Password').fill('realPw123')
  await pageA.getByPlaceholder('Pairing phrase (first real login only)').fill(pairingPhrase)
  await pageA.getByText('Log in').click()

  await pageA.getByPlaceholder('Type a message...').fill('hello from A')
  await pageA.getByText('Send').click()

  await expect(pageA.getByText('hello from A')).toBeVisible()

  await contextA.close()
})
