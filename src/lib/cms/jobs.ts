import 'server-only'


import type { JobPosition } from '@/data/recruitment'

import { cmsCached } from './cache'
import { getPayloadClient, published } from './client'

const texts = (items?: { text: string }[] | null) => (items ?? []).map((i) => i.text)

/** Các vị trí đang tuyển (đã xuất bản và bật "Đang tuyển"). */
export const getOpenJobs = cmsCached('jobs', async (): Promise<JobPosition[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'jobs',
    where: { and: [published, { open: { equals: true } }] },
    sort: 'order',
    depth: 0,
    limit: 0,
    pagination: false,
  })
  return docs.map((d) => ({
    id: d.slug,
    title: d.title,
    badge: d.badge ?? undefined,
    quantity: d.quantity ?? 1,
    location: d.location ?? '',
    salary: d.salary ?? '',
    description: texts(d.description),
    requirements: texts(d.requirements),
    benefits: texts(d.benefits),
  }))
})
