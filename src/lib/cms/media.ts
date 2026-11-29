type MediaSize = { url?: string | null }

export type MediaDoc = {
  id: number
  url?: string | null
  alt?: string | null
  sizes?: Record<string, MediaSize | undefined> | null
}

/** URL ảnh từ trường upload đã populate (depth >= 1). */
export function mediaUrl(media: unknown, size?: 'thumbnail' | 'card' | 'large'): string {
  if (!media || typeof media !== 'object') return ''
  const m = media as MediaDoc
  return (size && m.sizes?.[size]?.url) || m.url || ''
}

export function mediaAlt(media: unknown, fallback = ''): string {
  if (!media || typeof media !== 'object') return fallback
  return (media as MediaDoc).alt || fallback
}
