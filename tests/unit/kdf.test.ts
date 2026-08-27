import { describe, it, expect } from 'vitest'
import { deriveRoomKey, deriveVerifierHash } from '@/lib/crypto/kdf'

describe('deriveRoomKey', () => {
  it('is deterministic for identical inputs', async () => {
    const salt = new Uint8Array(16).fill(7)
    const key1 = await deriveRoomKey('correct horse', 'pairing phrase alpha', salt)
    const key2 = await deriveRoomKey('correct horse', 'pairing phrase alpha', salt)
    const iv = new Uint8Array(12).fill(1)
    const plaintext = new TextEncoder().encode('fixed plaintext for determinism check')
    const ct1 = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key1, plaintext)
    const ct2 = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key2, plaintext)
    expect(new Uint8Array(ct1)).toEqual(new Uint8Array(ct2))
  })

  it('produces different keys for different pairing secrets', async () => {
    const salt = new Uint8Array(16).fill(7)
    const key1 = await deriveRoomKey('correct horse', 'phrase A', salt)
    const key2 = await deriveRoomKey('correct horse', 'phrase B', salt)
    const iv = new Uint8Array(12).fill(1)
    const plaintext = new TextEncoder().encode('fixed plaintext for determinism check')
    const ct1 = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key1, plaintext))
    const ct2 = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key2, plaintext))
    expect(ct1).not.toEqual(ct2)
  })
})

describe('deriveVerifierHash', () => {
  it('is deterministic and returns a hex string', async () => {
    const salt = new Uint8Array(16).fill(3)
    const h1 = await deriveVerifierHash('mypassword', salt)
    const h2 = await deriveVerifierHash('mypassword', salt)
    expect(h1).toBe(h2)
    expect(h1).toMatch(/^[0-9a-f]+$/)
  })
})
