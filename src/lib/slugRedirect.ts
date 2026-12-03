import type { CollectionAfterChangeHook, CollectionBeforeChangeHook } from 'payload'

/**
 * Khi đổi đường dẫn của bài ĐANG hiện trên website, tự thêm chuyển hướng từ link cũ sang link mới.
 * Đọc bản đang xuất bản (không phải bản nháp) để biết link mà khách đang dùng.
 */
const keyOf = (collection: string, id: unknown) => `oldSlug:${collection}:${String(id)}`
const isLive = (doc: { _status?: string | null }) => doc._status === undefined || doc._status === null || doc._status === 'published'

export const rememberLiveSlug: CollectionBeforeChangeHook = async ({ collection, data, operation, originalDoc, req }) => {
  const id = originalDoc?.id
  if (operation !== 'update' || id === undefined) return data
  const live = (await req.payload.findByID({
    collection: collection.slug as 'news',
    id,
    depth: 0,
    draft: false,
    disableErrors: true,
    overrideAccess: true,
    req,
  })) as { slug?: string | null; _status?: string | null } | null
  const key = keyOf(collection.slug, id)
  // Lời gọi Local API ở trên thay req.context bằng object mới, nên phải ghi thẳng vào req.context.
  if (live?.slug && isLive(live)) req.context[key] = live.slug
  else delete req.context[key]
  return data
}

export const addSlugRedirect =
  (basePath: string): CollectionAfterChangeHook =>
  async ({ collection, doc, operation, req }) => {
    if (operation !== 'update' || !isLive(doc)) return doc
    const key = keyOf(collection.slug, doc.id)
    const oldSlug = req.context[key]
    delete req.context[key]
    if (typeof oldSlug !== 'string' || !doc.slug || oldSlug === doc.slug) return doc

    const from = `${basePath}/${oldSlug}`
    const to = `${basePath}/${doc.slug}`
    const { payload } = req
    // Link mới đang có trang thật nên bỏ chuyển hướng cũ xuất phát từ nó (tránh vòng lặp).
    await payload.delete({ collection: 'redirects', where: { from: { equals: to } }, overrideAccess: true, req })
    // Những link cũ hơn trỏ thẳng tới link mới nhất.
    await payload.update({ collection: 'redirects', where: { to: { equals: from } }, data: { to }, overrideAccess: true, req })
    const existing = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1, depth: 0, overrideAccess: true, req })
    if (existing.docs[0]) await payload.update({ collection: 'redirects', id: existing.docs[0].id, data: { to }, overrideAccess: true, req })
    else await payload.create({ collection: 'redirects', data: { from, to }, overrideAccess: true, req })
    return doc
  }
