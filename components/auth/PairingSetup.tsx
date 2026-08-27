'use client'
import { generatePairingPhrase } from '@/lib/crypto/pairingPhrase'
import { useState } from 'react'

export default function PairingSetup({ onDone }: { onDone: () => void }) {
  const [phrase] = useState(() => generatePairingPhrase())
  return (
    <div className="max-w-sm mx-auto p-6 flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Share this pairing phrase</h2>
      <p className="text-sm text-gray-600">Tell your partner this phrase out loud or in person — never paste it into any app. They&apos;ll enter it on their first real login too.</p>
      <code className="bg-gray-100 rounded p-3 text-center text-lg">{phrase}</code>
      <button onClick={onDone} className="bg-black text-white rounded p-2">I&apos;ve shared it, continue</button>
    </div>
  )
}
