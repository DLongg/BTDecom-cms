import 'server-only'


import type { Project, ProjectCategory, ProjectStats } from '@/types'

import { cmsCached } from './cms/cache'
import { getPayloadClient, published } from './cms/client'
import { mediaUrl } from './cms/media'
import { richTextToMarkdown } from './cms/richtext'

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  lighting: 'Chiếu sáng',
  substation: 'Trạm biến áp & lưới điện',
  electrical: 'Hệ thống điện',
  me: 'Cơ điện M&E',
}

export const projectCategories = [
  { value: 'all', label: 'Tất cả dự án' },
  { value: 'lighting', label: CATEGORY_LABELS.lighting },
  { value: 'substation', label: CATEGORY_LABELS.substation },
  { value: 'electrical', label: CATEGORY_LABELS.electrical },
  { value: 'me', label: CATEGORY_LABELS.me },
]

/** "2016 - Đã hoàn thành" -> { yearNumber: "2016", status: "Đã hoàn thành" } */
function parseYear(rawYear: string): { yearNumber?: string; status?: string } {
  const m = rawYear.match(/^(\d{4}(?:\s*[-–—]\s*\d{4})?)\s*(?:[-–—·]\s*(.+))?$/)
  if (m) return { yearNumber: m[1].trim(), status: m[2]?.trim() }
  return { yearNumber: rawYear.match(/\d{4}/)?.[0] }
}

type ProjectDoc = {
  id: number
  name: string
  slug: string
  category: ProjectCategory
  location?: string | null
  client?: string | null
  area?: string | null
  year?: string | null
  shortDescription: string
  gallery?: unknown[] | null
  content?: unknown
}

export async function toProject(doc: ProjectDoc): Promise<Project> {
  const gallery = (doc.gallery ?? []).map((m) => mediaUrl(m)).filter(Boolean)
  const cover = doc.gallery?.[0]
  const image = gallery[0] ?? ''
  const rawYear = doc.year ?? ''
  return {
    id: String(doc.id),
    slug: doc.slug,
    name: doc.name,
    location: doc.location ?? '',
    category: doc.category,
    categoryLabel: CATEGORY_LABELS[doc.category] ?? '',
    description: await richTextToMarkdown(doc.content),
    shortDescription: doc.shortDescription,
    image,
    cardImage: mediaUrl(cover, 'card') || image,
    gallery,
    client: doc.client ?? '',
    area: doc.area ?? '',
    year: rawYear,
    ...parseYear(rawYear),
  }
}

export const getAllProjects = cmsCached('projects', async (): Promise<Project[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'projects',
    where: published,
    sort: 'order',
    depth: 1,
    limit: 0,
    pagination: false,
  })
  return Promise.all(docs.map((d) => toProject(d as unknown as ProjectDoc)))
})

export async function getProjectSlugs(): Promise<string[]> {
  return (await getAllProjects()).map((p) => p.slug)
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  return (await getAllProjects()).find((p) => p.slug === slug) ?? null
}

export function getProjectStats(allProjects: Project[]): ProjectStats {
  const years = allProjects
    .map((p) => {
      const parsed = p.yearNumber ? parseInt(p.yearNumber, 10) : NaN
      if (!isNaN(parsed)) return parsed
      const match = String(p.year).match(/\d{4}/)
      return match ? parseInt(match[0], 10) : null
    })
    .filter((y): y is number => y !== null)

  const earliestYear = years.length > 0 ? Math.min(...years) : 2013
  const latestYear = years.length > 0 ? Math.max(...years) : 2021

  const counts: Record<ProjectCategory, number> = { lighting: 0, substation: 0, electrical: 0, me: 0 }
  for (const p of allProjects) if (p.category in counts) counts[p.category]++

  return {
    totalProjects: allProjects.length,
    totalCategories: new Set(allProjects.map((p) => p.category)).size,
    yearRange: `${earliestYear}\u2013${latestYear}`,
    earliestYear,
    latestYear,
    counts,
  }
}

export async function getRelatedProjects(
  currentSlug: string,
  category: ProjectCategory,
  limit = 3,
): Promise<Project[]> {
  const others = (await getAllProjects()).filter((p) => p.slug !== currentSlug)
  const same = others.filter((p) => p.category === category)
  if (same.length >= limit) return same.slice(0, limit)
  return [...same, ...others.filter((p) => p.category !== category).slice(0, limit - same.length)]
}

export async function getAdjacentProjects(
  currentSlug: string,
): Promise<{ prev: Project | null; next: Project | null }> {
  const all = await getAllProjects()
  const i = all.findIndex((p) => p.slug === currentSlug)
  if (i === -1) return { prev: null, next: null }
  return { prev: all[i - 1] ?? null, next: all[i + 1] ?? null }
}
