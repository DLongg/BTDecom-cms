import { CMS_TAG } from './cms/tags'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * Làm mới toàn bộ trang public sau khi nội dung CMS thay đổi.
 * Xóa cache dữ liệu CMS (tag) và cache trang; site nhỏ nên làm mới toàn bộ là đủ.
 * Bỏ qua khi seed (context.disableRevalidate) hoặc khi chạy ngoài Next.
 */
async function revalidateSite(context: Record<string, unknown>) {
  if (context?.disableRevalidate) return
  try {
    const { revalidatePath, revalidateTag } = await import('next/cache')
    // Hết hạn ngay (expire: 0) vì lời gọi đến từ route handler của Payload, không phải Server Action.
    revalidateTag(CMS_TAG, { expire: 0 })
    revalidatePath('/', 'layout')
  } catch {
    // Chạy ngoài runtime Next (script/CLI): không có gì để revalidate.
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, req }) => {
  await revalidateSite(req.context)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await revalidateSite(req.context)
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc, req }) => {
  await revalidateSite(req.context)
  return doc
}

export const revalidateHooks = {
  afterChange: [revalidateAfterChange],
  afterDelete: [revalidateAfterDelete],
}
