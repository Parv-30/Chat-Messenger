'use client'
import { useState } from 'react'

interface GifResult { id: string; url: string; previewUrl: string }

export default function GifPicker({ onSelect, onClose }: { onSelect: (blob: Blob) => void; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GifResult[]>([])
  const [loading, setLoading] = useState(false)
  const [picking, setPicking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function search() {
    setLoading(true)
    setError(null)
    try {
      const key = process.env.NEXT_PUBLIC_GIPHY_API_KEY
      const res = await fetch(`https://api.giphy.com/v1/gifs/search?api_key=${key}&q=${encodeURIComponent(query)}&limit=12`)
      const json = await res.json()
      setResults(json.data.map((g: any) => ({ id: g.id, url: g.images.original.url, previewUrl: g.images.fixed_height_small.url })))
    } catch (err) {
      console.error('GIF search failed', err)
      setError('Search failed')
    } finally {
      setLoading(false)
    }
  }

  async function pick(gif: GifResult) {
    setPicking(true)
    setError(null)
    try {
      // Fetch the actual GIF bytes so they can be routed through the same
      // client-side encryption pipeline as photos/videos — only the search
      // query above ever reaches Giphy, never the message content.
      const res = await fetch(gif.url)
      const blob = await res.blob()
      onSelect(blob)
      onClose()
    } catch (err) {
      console.error('Failed to fetch GIF', err)
      setError('Failed to load GIF')
      setPicking(false)
    }
  }

  return (
    <div className="absolute bottom-16 right-3 z-10 bg-zinc-800 rounded-lg p-3 w-72">
      <div className="flex gap-2 mb-2">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && search()}
          placeholder="Search GIFs..."
          className="flex-1 rounded px-2 py-1 text-black"
        />
        <button type="button" onClick={search} className="text-white" aria-label="Search">🔍</button>
      </div>
      {loading && <p className="text-zinc-400 text-sm">Searching…</p>}
      {picking && <p className="text-zinc-400 text-sm">Loading GIF…</p>}
      {error && <p className="text-red-400 text-sm">{error}</p>}
      <div className="grid grid-cols-3 gap-1 max-h-48 overflow-y-auto">
        {results.map(g => (
          <img
            key={g.id}
            src={g.previewUrl}
            onClick={() => pick(g)}
            alt="GIF result"
            className="cursor-pointer rounded"
          />
        ))}
      </div>
    </div>
  )
}
