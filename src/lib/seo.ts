import type { CompanyInfo } from './cms/company'
import type { NewsArticle } from '@/types'

import { SITE_URL } from './site'

const CONTEXT = 'https://schema.org'
const ORGANIZATION_ID = `${SITE_URL}/#organization`

/** Đổi đường dẫn tương đối hoặc tuyệt đối thành URL đầy đủ; rỗng hoặc sai thì trả về undefined. */
function absoluteUrl(url?: string | null): string | undefined {
  const value = url?.trim()
  if (!value) return undefined
  try {
    return new URL(value, SITE_URL).href
  } catch {
    return undefined
  }
}

/** Chuỗi rỗng thành undefined để JSON.stringify bỏ qua trường đó. */
const text = (value?: string | null): string | undefined => value?.trim() || undefined

function organization(company: CompanyInfo) {
  const brand = text(company.brand)
  const legalName = text(company.companyName)
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: brand ?? legalName,
    legalName,
    url: SITE_URL,
    logo: absoluteUrl('/images/bt-logo.png'),
  }
}

export function organizationJsonLd(company: CompanyInfo) {
  return {
    '@context': CONTEXT,
    ...organization(company),
    telephone: text(company.phone),
    email: text(company.email),
    address: text(company.address),
  }
}

export function newsArticleJsonLd(article: NewsArticle, company: CompanyInfo) {
  const url = absoluteUrl(`/news/${article.slug}`)
  const image = absoluteUrl(article.image)
  const author = text(article.author)
  // Tác giả là chữ tự do (người hoặc phòng ban), nên chỉ khai báo khi chắc chắn là công ty.
  const isCompany =
    author !== undefined && [text(company.brand), text(company.companyName)].includes(author)
  return {
    '@context': CONTEXT,
    '@type': 'NewsArticle',
    headline: text(article.title),
    description: text(article.excerpt),
    image: image ? [image] : undefined,
    datePublished: text(article.publishedAt),
    articleSection: text(article.category),
    inLanguage: 'vi',
    url,
    mainEntityOfPage: url,
    author: isCompany ? organization(company) : undefined,
    publisher: organization(company),
  }
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}
