import argon2 from 'argon2-browser'

async function argon2idRaw(secret: string, salt: Uint8Array, hashLen: number): Promise<Uint8Array> {
  const result = await argon2.hash({
    pass: secret,
    salt,
    type: argon2.ArgonType.Argon2id,
    mem: 65536,
    time: 3,
    parallelism: 1,
    hashLen,
  })
  return result.hash
}

export async function deriveRoomKey(
  password: string,
  pairingSecret: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  const combined = `${password}::${pairingSecret}`
  const raw = await argon2idRaw(combined, salt, 32)
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])
}

export async function deriveVerifierHash(password: string, salt: Uint8Array): Promise<string> {
  const raw = await argon2idRaw(password, salt, 32)
  return Array.from(raw).map(b => b.toString(16).padStart(2, '0')).join('')
}
