import { argon2id } from 'hash-wasm'

export async function deriveRoomKey(
  password: string,
  pairingSecret: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  const combined = `${password}::${pairingSecret}`
  const raw = await argon2id({
    password: combined,
    salt,
    parallelism: 1,
    iterations: 3,
    memorySize: 65536,
    hashLength: 32,
    outputType: 'binary',
  })
  const rawKeyBytes = Uint8Array.from(raw)
  return crypto.subtle.importKey('raw', rawKeyBytes, 'AES-GCM', false, ['encrypt', 'decrypt'])
}

export async function deriveVerifierHash(password: string, salt: Uint8Array): Promise<string> {
  return argon2id({
    password,
    salt,
    parallelism: 1,
    iterations: 3,
    memorySize: 65536,
    hashLength: 32,
    outputType: 'hex',
  })
}
