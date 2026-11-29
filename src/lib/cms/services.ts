import 'server-only'


import type { Service } from '@/types'

import { cmsCached } from './cache'
import { getPayloadClient } from './client'

export const getAllServices = cmsCached('services', async (): Promise<Service[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'services',
    sort: 'order',
    depth: 0,
    limit: 0,
    pagination: false,
  })
  return docs.map((d) => ({
    id: String(d.id),
    slug: d.slug,
    name: d.name,
    shortDescription: d.shortDescription,
    description: d.description ?? '',
    icon: d.icon ?? 'Zap',
    homeName: d.homeName || d.name,
    homeDescription: d.homeDescription || d.shortDescription,
    features: (d.features ?? []).map((f: { text: string }) => f.text),
    process: (d.process ?? []).map((p: { title: string; description?: string | null }, i: number) => ({
      step: i + 1,
      title: p.title,
      description: p.description ?? '',
    })),
  }))
})

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  return (await getAllServices()).find((s) => s.slug === slug) ?? null
}
