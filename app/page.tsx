'use client'
import { useState } from 'react'
import LoginForm from '@/components/auth/LoginForm'
import PairingSetup from '@/components/auth/PairingSetup'
import NotesApp from '@/components/decoy/NotesApp'
import { getSession } from '@/lib/session'

export default function Home() {
  const [view, setView] = useState<'login' | 'pairing' | 'decoy' | 'real'>('login')

  if (view === 'login') {
    return <LoginForm onLoggedIn={(mode, needsPairing) => setView(needsPairing ? 'pairing' : mode)} />
  }
  if (view === 'pairing') {
    return <PairingSetup onDone={() => setView('login')} />
  }
  if (view === 'decoy') {
    const session = getSession()
    return <NotesApp ownerId={session!.userId} />
  }
  return <div>Real chat placeholder (Task 10)</div>
}
