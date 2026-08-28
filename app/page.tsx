'use client'
import { useState } from 'react'
import LoginForm from '@/components/auth/LoginForm'
import PairingSetup from '@/components/auth/PairingSetup'
import NotesApp from '@/components/decoy/NotesApp'
import ChatShell from '@/components/chat/ChatShell'
import PanicKeyListener from '@/components/PanicKeyListener'
import { getSession, wipeSession } from '@/lib/session'

function ExpiredSession({ onBackToLogin }: { onBackToLogin: () => void }) {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-zinc-900 text-zinc-100">
      <p>Session expired, please log in again.</p>
      <button
        onClick={onBackToLogin}
        className="rounded-full bg-gradient-to-br from-pink-500 to-purple-600 px-4 py-2 text-white"
      >
        Back to login
      </button>
    </div>
  )
}

export default function Home() {
  const [view, setView] = useState<'login' | 'pairing' | 'decoy' | 'real'>('login')
  // Captured just before a panic-key/idle-lock wipe, so the decoy view has
  // an owner id to render NotesApp with even though the real session has
  // already been wiped. Only used for the lock-triggered path — a normal
  // decoy-password login still reads its (live, non-wiped) session directly.
  const [lockedOwnerId, setLockedOwnerId] = useState<string | null>(null)

  if (view === 'login') {
    return <LoginForm onLoggedIn={(mode, needsPairing) => setView(needsPairing ? 'pairing' : mode)} />
  }
  if (view === 'pairing') {
    return <PairingSetup onDone={() => setView('login')} />
  }
  if (view === 'decoy') {
    const session = getSession()
    const ownerId = session?.userId ?? lockedOwnerId
    if (!ownerId) {
      return <ExpiredSession onBackToLogin={() => setView('login')} />
    }
    return <NotesApp ownerId={ownerId} />
  }
  // view === 'real'
  const session = getSession()
  if (!session || !session.roomKey) {
    return <ExpiredSession onBackToLogin={() => setView('login')} />
  }
  const lockToDecoy = () => {
    setLockedOwnerId(getSession()?.userId ?? null)
    wipeSession()
    setView('decoy')
  }
  return (
    <PanicKeyListener onPanic={lockToDecoy}>
      <ChatShell roomKey={session.roomKey} senderRef={session.userId} onIdleLock={lockToDecoy} />
    </PanicKeyListener>
  )
}
