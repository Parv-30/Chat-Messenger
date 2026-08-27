import { describe, it, expect } from 'vitest'
import { createVerifier, checkVerifier } from '@/lib/crypto/verifier'

describe('verifier', () => {
  it('accepts the correct password', async () => {
    const record = await createVerifier('mySecurePw123')
    expect(await checkVerifier('mySecurePw123', record)).toBe(true)
  })

  it('rejects an incorrect password', async () => {
    const record = await createVerifier('mySecurePw123')
    expect(await checkVerifier('wrongPassword', record)).toBe(false)
  })

  it('decoy and real verifier records have identical shape', async () => {
    const decoyRecord = await createVerifier('decoyPw')
    const realRecord = await createVerifier('realPw')
    expect(Object.keys(decoyRecord).sort()).toEqual(Object.keys(realRecord).sort())
    expect(typeof decoyRecord.hash).toBe(typeof realRecord.hash)
    expect(decoyRecord.hash.length).toBe(realRecord.hash.length)
  })
})
