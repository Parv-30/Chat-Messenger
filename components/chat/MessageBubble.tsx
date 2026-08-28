'use client'
import { useEffect, useState } from 'react'
import type { DecryptedMessage } from '@/lib/supabase/messages'
import type { DecryptedReaction } from '@/lib/supabase/reactions'
import { downloadAndDecryptMedia } from '@/lib/supabase/media'
import ReactionBar from './ReactionBar'

const MEDIA_PREFIX = '__media__:'

function MediaContent({ roomKey, mediaRef, mimeType }: { roomKey: CryptoKey; mediaRef: string; mimeType: string }) {
  const [url, setUrl] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let objectUrl: string | null = null
    let cancelled = false

    downloadAndDecryptMedia(roomKey, mediaRef)
      .then(blob => {
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      })
      .catch(err => {
        console.error('Failed to download/decrypt media', err)
        if (!cancelled) setFailed(true)
      })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [roomKey, mediaRef])

  if (failed) return <p className="text-sm text-red-400">Failed to load media</p>
  if (!url) return <p className="text-sm text-zinc-400">Loading…</p>
  if (mimeType.startsWith('video/')) {
    return <video src={url} controls className="max-w-full rounded-lg" />
  }
  return <img src={url} alt="shared media" className="max-w-full rounded-lg" />
}

export default function MessageBubble({
  message,
  isOwn,
  roomKey,
  reactions = [],
  onReact,
}: {
  message: DecryptedMessage
  isOwn: boolean
  roomKey: CryptoKey
  reactions?: DecryptedReaction[]
  onReact?: (emoji: string) => void
}) {
  const isMedia = message.mediaRef && message.text.startsWith(MEDIA_PREFIX)
  const mimeType = isMedia ? message.text.slice(MEDIA_PREFIX.length) : null

  return (
    <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} px-3 py-1`}>
      <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${isOwn ? 'bg-gradient-to-br from-pink-500 to-purple-600 text-white' : 'bg-zinc-800 text-zinc-100'}`}>
        {isMedia && mimeType ? (
          <MediaContent roomKey={roomKey} mediaRef={message.mediaRef!} mimeType={mimeType} />
        ) : (
          <p>{message.text}</p>
        )}
      </div>
      {onReact && <ReactionBar reactions={reactions} onAdd={onReact} />}
    </div>
  )
}
