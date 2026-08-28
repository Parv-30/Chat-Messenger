'use client'
import { useState } from 'react'
import EmojiPicker from './EmojiPicker'
import MediaUpload from './MediaUpload'
import GifPicker from './GifPicker'
import { uploadEncryptedMedia } from '@/lib/supabase/media'

export default function MessageInput({
  roomKey,
  onSend,
}: {
  roomKey: CryptoKey
  onSend: (text: string, mediaRef?: string) => void
}) {
  const [text, setText] = useState('')
  const [showPicker, setShowPicker] = useState(false)
  const [showGifPicker, setShowGifPicker] = useState(false)
  const [mediaError, setMediaError] = useState<string | null>(null)

  function submit() {
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  async function handleMediaReady(blob: Blob, mimeType: string) {
    setMediaError(null)
    try {
      const mediaRef = await uploadEncryptedMedia(roomKey, blob, mimeType)
      onSend(`__media__:${mimeType}`, mediaRef)
    } catch (err) {
      console.error('Failed to upload media', err)
      setMediaError('Failed to send media')
    }
  }

  async function handleGifSelected(blob: Blob) {
    // Route through the exact same encrypted media pipeline as photos/videos —
    // the GIF bytes are never stored as a plaintext external Giphy URL.
    await handleMediaReady(blob, 'image/gif')
  }

  return (
    <div className="relative flex flex-col border-t border-zinc-700">
      {mediaError && <p className="px-3 pt-2 text-sm text-red-400">{mediaError}</p>}
      <div className="relative flex gap-2 p-3">
        {showPicker && (
          <EmojiPicker
            onSelect={emoji => setText(prev => prev + emoji)}
            onClose={() => setShowPicker(false)}
          />
        )}
        {showGifPicker && (
          <GifPicker
            onSelect={handleGifSelected}
            onClose={() => setShowGifPicker(false)}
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
        <button
          type="button"
          onClick={() => setShowGifPicker(prev => !prev)}
          className="rounded-full bg-zinc-800 text-zinc-100 px-3 py-2"
          aria-label="Search GIFs"
        >
          GIF
        </button>
        <MediaUpload onFileReady={handleMediaReady} />
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') submit() }}
          placeholder="Type a message..."
          className="flex-1 rounded-full bg-zinc-800 text-zinc-100 px-4 py-2 outline-none"
        />
        <button onClick={submit} className="bg-gradient-to-br from-pink-500 to-purple-600 text-white rounded-full px-4 py-2">Send</button>
      </div>
    </div>
  )
}
