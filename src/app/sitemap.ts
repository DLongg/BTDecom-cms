import type { MetadataRoute } from 'next'

import { getAllNews } from '@/lib/cms/news'
import { getAllServices } from '@/lib/cms/services'
import { getAllProjects } from '@/lib/projects'
import { SITE_URL } from '@/lib/site'

// Đọc CMS theo request (có cache) để `next build` không cần database.
export const dynamic = 'force-dynamic'

const STATIC_PATHS = ['', '/about', '/services', '/projects', '/news', '/tuyen-dung', '/contact']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects, news] = await Promise.all([getAllServices(), getAllProjects(), getAllNews()])
  return [
    ...STATIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...services.map((s) => ({ url: `${SITE_URL}/services/${s.slug}` })),
    ...projects.map((p) => ({ url: `${SITE_URL}/projects/${p.slug}` })),
    ...news.map((n) => ({ url: `${SITE_URL}/news/${n.slug}` })),
  ]
}
