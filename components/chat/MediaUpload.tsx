'use client'
import { useRef, useState } from 'react'
import { compressImage, compressVideo } from '@/lib/media/compress'

export default function MediaUpload({ onFileReady }: { onFileReady: (blob: Blob, mimeType: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      const isImage = file.type.startsWith('image/')
      const compressed = isImage ? await compressImage(file) : await compressVideo(file)
      onFileReady(compressed, isImage ? 'image/jpeg' : file.type)
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <>
      <input ref={inputRef} type="file" accept="image/*,video/*" onChange={handleChange} className="hidden" id="media-input" />
      <label htmlFor="media-input" className="cursor-pointer px-2">{busy ? '…' : '📎'}</label>
    </>
  )
}
