'use client'
import { useEffect } from 'react'
import { isPanicCombo } from '@/lib/panicKey'

export default function PanicKeyListener({ onPanic, children }: { onPanic: () => void; children: React.ReactNode }) {
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (isPanicCombo(e)) onPanic()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onPanic])

  return <>{children}</>
}
