import type { MetadataRoute } from 'next'

import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // Ảnh CMS nằm dưới /api/media/file nên phải cho phép riêng.
      allow: ['/', '/api/media/file/'],
      disallow: ['/admin', '/api/', '/next/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
