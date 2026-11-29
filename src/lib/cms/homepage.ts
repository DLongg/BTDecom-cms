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
