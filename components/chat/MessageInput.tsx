'use client'
import { useState } from 'react'
import EmojiPicker from './EmojiPicker'

export default function MessageInput({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState('')
  const [showPicker, setShowPicker] = useState(false)

  function submit() {
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  return (
    <div className="relative flex gap-2 p-3 border-t border-zinc-700">
      {showPicker && (
        <EmojiPicker
          onSelect={emoji => setText(prev => prev + emoji)}
          onClose={() => setShowPicker(false)}
        />
      )}
      <button
        type="button"
        onClick={() => setShowPicker(prev => !prev)}
        className="rounded-full bg-zinc-800 text-zinc-100 px-3 py-2"
        aria-label="Insert emoji"
      >
        🙂
      </button>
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
