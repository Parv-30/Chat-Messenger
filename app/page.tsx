'use client'
import { useState } from 'react'
import LoginForm from '@/components/auth/LoginForm'
import PairingSetup from '@/components/auth/PairingSetup'

export default function Home() {
  const [view, setView] = useState<'login' | 'pairing' | 'decoy' | 'real'>('login')

  if (view === 'login') {
    return <LoginForm onLoggedIn={(mode, needsPairing) => setView(needsPairing ? 'pairing' : mode)} />
  }
  if (view === 'pairing') {
    return <PairingSetup onDone={() => setView('login')} />
  }
  if (view === 'decoy') {
    return <div>Decoy app placeholder (Task 9)</div>
  }
  return <div>Real chat placeholder (Task 10)</div>
}
