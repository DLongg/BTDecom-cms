import 'server-only'

import { notFound, permanentRedirect } from 'next/navigation'

import { normalizePath, resolveRedirect, type RedirectRule } from '../redirects'
import { cmsCached } from './cache'
import { getPayloadClient } from './client'

const getRedirects = cmsCached('redirects', async (): Promise<RedirectRule[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'redirects', depth: 0, limit: 0, pagination: false })
  return docs.map((d) => ({ from: d.from, to: d.to }))
})

/** Gọi khi không tìm thấy trang: chuyển tới link mới nếu có, không thì báo 404. */
export async function redirectOrNotFound(path: string): Promise<never> {
  const from = normalizePath(path)
  const target = from ? resolveRedirect(await getRedirects(), from) : null
  if (target) permanentRedirect(encodeURI(target))
  notFound()
}
