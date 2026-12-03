import 'server-only'

import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import { CMS_TAG } from './tags'

export { CMS_TAG }

/**
 * Cache kết quả truy vấn CMS giữa các request (Next data cache) và trong một request (React cache).
 * Nhờ vậy trang render theo request mà vẫn không chạm DB cho tới khi nội dung thay đổi,
 * và `next build` không cần kết nối DB.
 * Lịch đăng chạy ngoài request nên không xóa cache được; vì vậy dữ liệu tự làm mới sau 60 giây.
 */
export function cmsCached<T>(key: string, fn: () => Promise<T>): () => Promise<T> {
  return cache(unstable_cache(fn, ['cms', key], { tags: [CMS_TAG], revalidate: 60 }))
}
