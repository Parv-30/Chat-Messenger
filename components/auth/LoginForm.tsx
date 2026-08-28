'use client'
import { useState } from 'react'
import { login, signup } from '@/lib/supabase/auth'
import { setSession } from '@/lib/session'
import { seedDefaultNotes } from '@/lib/supabase/notes'

export default function LoginForm({ onLoggedIn }: { onLoggedIn: (mode: 'decoy' | 'real', needsPairing: boolean) => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [decoyPw, setDecoyPw] = useState('')
  const [realPw, setRealPw] = useState('')
  const [pairingInput, setPairingInput] = useState('')
  const [error, setError] = useState('')

  async function handleLogin() {
    setError('')
    let result
    try {
      result = await login(username, password, pairingInput || undefined)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
      return
    }
    if (result.mode === 'invalid') {
      setError('Incorrect username or password')
      return
    }
    // result.mode is now narrowed to 'decoy' | 'real', matching Session['mode'].
    // auth.ts guarantees userId is present whenever mode !== 'invalid'.
    setSession({ userId: result.userId!, mode: result.mode, roomKey: result.roomKey })
    onLoggedIn(result.mode, result.mode === 'real' && !result.roomKey)
  }

  async function handleSignup() {
    setError('')
    const { userId } = await signup(username, decoyPw, realPw, pairingInput)
    await seedDefaultNotes(userId)
    setIsSignup(false)
  }

  if (isSignup) {
    return (
      <div className="flex flex-col gap-3 max-w-sm mx-auto p-6">
        <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} className="border rounded p-2" />
        <input placeholder="Decoy password" type="password" value={decoyPw} onChange={e => setDecoyPw(e.target.value)} className="border rounded p-2" />
        <input placeholder="Real password" type="password" value={realPw} onChange={e => setRealPw(e.target.value)} className="border rounded p-2" />
        <input placeholder="Pairing phrase (shared with partner)" value={pairingInput} onChange={e => setPairingInput(e.target.value)} className="border rounded p-2" />
        <button onClick={handleSignup} className="bg-black text-white rounded p-2">Create account</button>
        <button onClick={() => setIsSignup(false)} className="text-sm underline">Back to login</button>
        {error && <p className="text-red-600 text-sm">{error}</p>}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 max-w-sm mx-auto p-6">
      <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} className="border rounded p-2" />
      <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="border rounded p-2" />
      <input placeholder="Pairing phrase (required to unlock real chat)" value={pairingInput} onChange={e => setPairingInput(e.target.value)} className="border rounded p-2" />
      <button onClick={handleLogin} className="bg-black text-white rounded p-2">Log in</button>
      <button onClick={() => setIsSignup(true)} className="text-sm underline">Create account</button>
      {error && <p className="text-red-600 text-sm">{error}</p>}
    </div>
  )
}
