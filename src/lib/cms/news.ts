import 'server-only'


import type { NewsArticle } from '@/types'

import { cmsCached } from './cache'
import { getPayloadClient, published } from './client'
import { mediaUrl } from './media'
import { richTextToMarkdown } from './richtext'

/** ISO -> "15 Th10, 2026" theo giờ Việt Nam (giữ đúng định dạng cũ). */
export function formatViDate(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(new Date(iso))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return `${get('day')} Th${get('month')}, ${get('year')}`
}

export const getAllNews = cmsCached('news', async (): Promise<NewsArticle[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'news',
    where: published,
    sort: '-publishedAt',
    depth: 1,
    limit: 0,
    pagination: false,
  })
  return Promise.all(
    docs.map(async (d) => ({
      id: String(d.id),
      slug: d.slug,
      title: d.title,
      excerpt: d.excerpt,
      content: await richTextToMarkdown(d.content),
      image: mediaUrl(d.image),
      category: d.category,
      author: d.author ?? 'BT DECOM',
      date: formatViDate(d.publishedAt),
      publishedAt: d.publishedAt,
      readTime: d.readTime ?? '',
      status: 'published' as const,
    })),
  )
})

export async function getNewsBySlug(slug: string): Promise<NewsArticle | null> {
  return (await getAllNews()).find((n) => n.slug === slug) ?? null
}
