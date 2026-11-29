import 'server-only'

import { cmsCached } from './cache'
import { getPayloadClient } from './client'
import { mediaAlt, mediaUrl } from './media'

export type RecruitmentPage = {
  commitments: { id: string; title: string; tag: string; description: string }[]
  benefits: { id: string; title: string; iconName: string; description: string }[]
  press: {
    id: string
    newspaper: string
    title: string
    author: string
    publishedAt: string
    excerpt: string
    originalUrl: string
    imageUrl: string
  }[]
  gallery: { id: string; src: string; alt: string; caption: string; orientation: 'landscape' | 'portrait' }[]
}

export const getRecruitmentPage = cmsCached('recruitment-page', async (): Promise<RecruitmentPage> => {
  const payload = await getPayloadClient()
  const r = await payload.findGlobal({ slug: 'recruitment', depth: 1 })
  const id = (v: { id?: string | null }, i: number) => v.id ?? String(i)
  return {
    commitments: (r.commitments ?? []).map((c, i) => ({
      id: id(c, i),
      title: c.title,
      tag: c.tag ?? '',
      description: c.description,
    })),
    benefits: (r.benefits ?? []).map((b, i) => ({
      id: id(b, i),
      title: b.title,
      iconName: b.iconName,
      description: b.description,
    })),
    press: (r.press ?? []).map((p, i) => ({
      id: id(p, i),
      newspaper: p.newspaper,
      title: p.title,
      author: p.author ?? '',
      publishedAt: p.publishedAt ?? '',
      excerpt: p.excerpt,
      originalUrl: p.originalUrl,
      imageUrl: mediaUrl(p.image),
    })),
    gallery: (r.gallery ?? [])
      .map((g, i) => ({
        id: id(g, i),
        src: mediaUrl(g.image),
        alt: mediaAlt(g.image),
        caption: g.caption ?? '',
        orientation: g.orientation,
      }))
      .filter((g) => g.src),
  }
})
