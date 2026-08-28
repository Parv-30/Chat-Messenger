'use client'
import { useState } from 'react'

export default function MessageInput({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState('')

  function submit() {
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  return (
    <div className="flex gap-2 p-3 border-t border-zinc-700">
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') submit() }}
        placeholder="Type a message..."
        className="flex-1 rounded-full bg-zinc-800 text-zinc-100 px-4 py-2 outline-none"
      />
      <button onClick={submit} className="bg-gradient-to-br from-pink-500 to-purple-600 text-white rounded-full px-4 py-2">Send</button>
    </div>
  )
}
