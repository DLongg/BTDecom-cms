import type { GeneratePreviewURL } from 'payload'

const base = () => (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')

/** Nút "xem trên website" trong admin. Bản nháp chưa có trên website nên không có link. */
export const previewAt =
  (path: string): GeneratePreviewURL =>
  (doc) =>
    doc?.slug && (doc._status === undefined || doc._status === 'published') ? `${base()}${path}/${doc.slug}` : null
