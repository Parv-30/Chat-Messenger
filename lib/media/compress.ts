export async function compressImage(file: File, maxDimension = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(bitmap, 0, 0, width, height)

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('compression failed')), 'image/jpeg', 0.8)
  })
}

export async function compressVideo(file: File): Promise<Blob> {
  // v1: no client-side transcoding (requires ffmpeg.wasm, deferred as a
  // follow-up — see spec's out-of-scope note on media pipeline scope).
  // Enforce a size cap so uploads stay within free-tier storage limits.
  const MAX_BYTES = 25 * 1024 * 1024 // 25MB
  if (file.size > MAX_BYTES) {
    throw new Error('Video too large (max 25MB in v1) — trim it before sending')
  }
  return file
}
