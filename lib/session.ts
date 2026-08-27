export interface Session { userId: string; mode: 'decoy' | 'real'; roomKey?: CryptoKey }

let currentSession: Session | null = null

export function setSession(session: Session | null): void {
  currentSession = session
}

export function getSession(): Session | null {
  return currentSession
}

export function wipeSession(): void {
  currentSession = null
}
