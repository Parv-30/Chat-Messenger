import { supabase } from './client'
import { createVerifier, checkVerifier, type VerifierRecord } from '../crypto/verifier'
import { deriveRoomKey } from '../crypto/kdf'

export interface LoginResult {
  mode: 'decoy' | 'real' | 'invalid'
  userId?: string
  roomKey?: CryptoKey
}

// The room key must be identical for both partners, derived from ONLY the
// shared pairing secret. It must NOT depend on per-user inputs (individual
// password, individual user.id) — those differ between the two accounts and
// would otherwise produce two different keys from the same pairing phrase.
// A fixed, non-secret salt is safe here because the pairing secret itself
// supplies the entropy/uniqueness the KDF needs (standard pattern when a
// high-entropy shared secret is already going in). The `password` argument
// to deriveRoomKey is intentionally not used for the room key at all — we
// pass a fixed placeholder so it becomes a no-op input.
const ROOM_KEY_SALT = new Uint8Array(16) // all-zero, fixed, non-secret
const ROOM_KEY_PASSWORD_PLACEHOLDER = ''

export async function signup(
  username: string,
  decoyPassword: string,
  realPassword: string,
  pairingSecret: string
): Promise<{ userId: string }> {
  const decoyVerifier = await createVerifier(decoyPassword)
  const realVerifier = await createVerifier(realPassword)
  const { data, error } = await supabase
    .from('users')
    .insert({
      username,
      decoy_hash: decoyVerifier.hash,
      decoy_salt: decoyVerifier.salt,
      real_hash: realVerifier.hash,
      real_salt: realVerifier.salt,
    })
    .select()
    .single()
  if (error) throw error
  return { userId: data.id }
}

// Fixed, non-secret verifier used only to burn one Argon2id computation on the
// unknown-username path, so that response latency does not reveal whether an
// account exists (timing side-channel / username-enumeration mitigation).
// The salt/hash values are arbitrary — they are never checked against a real
// password, only used to force the same cost parameters as a real check.
const DUMMY_VERIFIER: VerifierRecord = {
  hash: '0000000000000000000000000000000000000000000000000000000000000000',
  salt: 'AAAAAAAAAAAAAAAAAAAAAA==',
}

export async function login(
  username: string,
  password: string,
  pairingSecretIfNeeded?: string
): Promise<LoginResult> {
  const { data: user } = await supabase.from('users').select('*').eq('username', username).maybeSingle()
  if (!user) {
    await checkVerifier(password, DUMMY_VERIFIER)
    return { mode: 'invalid' }
  }

  const decoyRecord: VerifierRecord = { hash: user.decoy_hash, salt: user.decoy_salt }
  const realRecord: VerifierRecord = { hash: user.real_hash, salt: user.real_salt }

  if (await checkVerifier(password, realRecord)) {
    if (!pairingSecretIfNeeded) {
      throw new Error(
        'Pairing phrase is required to unlock the real chat. Enter the same pairing phrase you and your partner agreed on.'
      )
    }
    const roomKey = await deriveRoomKey(ROOM_KEY_PASSWORD_PLACEHOLDER, pairingSecretIfNeeded, ROOM_KEY_SALT)
    return { mode: 'real', userId: user.id, roomKey }
  }
  if (await checkVerifier(password, decoyRecord)) {
    return { mode: 'decoy', userId: user.id }
  }
  return { mode: 'invalid' }
}
