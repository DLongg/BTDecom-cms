import 'server-only'

import type { FeaturedProject } from '@/types'

import { cmsCached } from './cache'
import { getPayloadClient } from './client'
import { mediaAlt, mediaUrl } from './media'
import { getAllProjects } from '../projects'

export const getFeaturedProjects = cmsCached('featured-projects', async (): Promise<FeaturedProject[]> => {
  const payload = await getPayloadClient()
  const [home, projects] = await Promise.all([
    payload.findGlobal({ slug: 'homepage', depth: 1 }),
    getAllProjects(),
  ])
  return (home.featuredProjects ?? []).flatMap((item: { project: unknown; displayName?: string | null; image?: unknown }) => {
    const ref = item.project as number | { id: number } | null
    const id = String(typeof ref === 'object' && ref ? ref.id : ref)
    const project = projects.find((p) => p.id === id)
    if (!project) return [] // chưa xuất bản hoặc đã xóa
    const override = mediaUrl(item.image)
    return [
      {
        ...project,
        displayName: item.displayName || project.name,
        image: override || project.image,
        imageAlt: mediaAlt(item.image, project.name),
      },
    ]
  })
})

export type HomeHero = { titleLine1: string; titleLine2: string; highlight: string; subheading: string }
export type Partner = { short: string; name: string }

/** Nội dung mặc định khi global "Trang chủ" chưa nhập hero (giữ đúng bản gốc). */
const DEFAULT_HERO: HomeHero = {
  titleLine1: 'Chúng tôi sống',
  titleLine2: 'vì thử thách',
  highlight: 'thử thách',
  subheading:
    'Tại BT DECOM, chúng tôi hợp tác với khách hàng để hiện thực hóa tham vọng của họ, thực hiện các dự án tạo ra sự khác biệt lâu dài và có ý nghĩa đối với con người và cộng đồng.',
}

export const getHomeHero = cmsCached('home-hero', async (): Promise<HomeHero> => {
  const payload = await getPayloadClient()
  const hero = (await payload.findGlobal({ slug: 'homepage', depth: 0 })).hero
  if (!hero?.titleLine1 && !hero?.titleLine2) return DEFAULT_HERO
  return {
    titleLine1: hero.titleLine1 ?? '',
    titleLine2: hero.titleLine2 ?? '',
    highlight: hero.highlight ?? '',
    subheading: hero.subheading || DEFAULT_HERO.subheading,
  }
})

export const getPartners = cmsCached('partners', async (): Promise<Partner[]> => {
  const payload = await getPayloadClient()
  const home = await payload.findGlobal({ slug: 'homepage', depth: 0 })
  return (home.partners ?? []).map((p) => ({ short: p.short, name: p.name || p.short }))
})
