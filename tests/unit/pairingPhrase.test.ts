import { describe, it, expect } from 'vitest'
import { generatePairingPhrase } from '@/lib/crypto/pairingPhrase'

describe('generatePairingPhrase', () => {
  it('generates a phrase with 5 dash-separated segments', () => {
    const phrase = generatePairingPhrase()
    expect(phrase.split('-')).toHaveLength(5)
  })

  it('generates different phrases on each call', () => {
    const a = generatePairingPhrase()
    const b = generatePairingPhrase()
    expect(a).not.toBe(b)
  })
})
