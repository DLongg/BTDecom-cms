/**
 * Seed dữ liệu tĩnh cũ (src/data, src/content) vào Payload.
 * An toàn khi chạy lại: chỉ seed collection/global đang TRỐNG, không ghi đè dữ liệu đã có.
 */
import fs from 'fs/promises'
import path from 'path'
import type { Payload, PayloadRequest } from 'payload'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'

import { bankAccounts, companyStats, equipmentInventoryData, featuredEquipment, legalProfile, timelineEvents, workforceOverview, workforceSpecialists, workforceTechnicalWorkers } from '@/data/about'
import { contact } from '@/data/contact'
import { featuredProjectsSeed, heroSeed, homepageServices, partnersSeed } from '@/data/homepage'
import { news } from '@/data/news'
import {
  benefitItems,
  jobPositions,
  pressArticles,
  recruitmentCommitments,
  recruitmentContact,
  recruitmentImages,
} from '@/data/recruitment'
import { services } from '@/data/services'

import { getAllProjects as getLegacyProjects } from './legacy/projects'

type Log = string[]

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
}

const FALLBACK_IMAGE = '/images/hero-bg.png'

const VI_MONTH = /^(\d{1,2}) Th(\d{1,2}), (\d{4})$/

/** "15 Th10, 2026" -> ISO (00:00 giờ Việt Nam). */
export function parseViDate(label: string): string {
  const m = label.match(VI_MONTH)
  if (!m) throw new Error(`Không đọc được ngày: "${label}"`)
  const [, d, mo, y] = m
  return new Date(`${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}T00:00:00+07:00`).toISOString()
}

export async function seed({ payload, req }: { payload: Payload; req?: Partial<PayloadRequest> }) {
  const log: Log = []
  const context = { disableRevalidate: true }
  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  // File .md trên Windows dùng CRLF: bộ chuyển Lexical tách dòng theo "\n" nên phải bỏ "\r",
  // nếu không dòng trống không được nhận ra (đoạn văn bị gộp, list "nuốt" đoạn sau).
  const md = (markdown: string) =>
    convertMarkdownToLexical({ editorConfig, markdown: markdown.replace(/\r\n?/g, '\n') })

  // ---------- media ----------
  const mediaCache = new Map<string, number>()

  const failed: string[] = []

  /** Tải ảnh lên media; trả về null (và ghi log) nếu ảnh nguồn không tồn tại. */
  async function upload(src: string, alt: string, nameHint?: string): Promise<number | null> {
    try {
      return await uploadOrThrow(src, alt, nameHint)
    } catch (err) {
      failed.push(`${src} (${(err as Error).message})`)
      return null
    }
  }

  async function uploadOrThrow(src: string, alt: string, nameHint?: string): Promise<number> {
    const key = src
    const cached = mediaCache.get(key)
    if (cached) return cached

    let data: Buffer
    let ext: string
    if (/^https?:\/\//.test(src)) {
      const res = await fetch(src)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      data = Buffer.from(await res.arrayBuffer())
      const type = res.headers.get('content-type') ?? 'image/jpeg'
      ext = Object.entries(MIME).find(([, m]) => m === type)?.[0] ?? '.jpg'
    } else {
      const abs = path.join(process.cwd(), 'public', src)
      data = await fs.readFile(abs)
      ext = path.extname(abs).toLowerCase()
    }
    const base = (nameHint ?? path.basename(src, path.extname(src).split('?')[0]))
      .replace(/[^a-zA-Z0-9-_]+/g, '-')
      .slice(0, 80)
    const doc = await payload.create({
      collection: 'media',
      data: { alt },
      file: { data, mimetype: MIME[ext] ?? 'application/octet-stream', name: `${base}${ext}`, size: data.length },
      context,
      req,
    })
    mediaCache.set(key, doc.id as number)
    return doc.id as number
  }

  const isEmpty = async (collection: 'projects' | 'news' | 'services' | 'jobs') =>
    (await payload.count({ collection, trash: true, req })).totalDocs === 0

  // ---------- projects ----------
  const projectIds = new Map<string, number>()
  if (await isEmpty('projects')) {
    for (const p of getLegacyProjects()) {
      const gallery: number[] = []
      for (const [i, src] of p.gallery.entries()) {
        const id = await upload(src, `${p.name} – ảnh ${i + 1}`, `${p.slug}-${i + 1}`)
        if (id) gallery.push(id)
      }
      const doc = await payload.create({
        collection: 'projects',
        data: {
          name: p.name,
          slug: p.slug,
          category: p.category,
          order: Number(p.id),
          location: p.location,
          client: p.client,
          area: p.area,
          year: p.year,
          shortDescription: p.shortDescription,
          gallery,
          content: md(p.description),
          _status: 'published',
        },
        context,
        req,
      })
      projectIds.set(p.slug, doc.id as number)
    }
    log.push(`projects: ${projectIds.size}`)
  } else {
    const all = await payload.find({ collection: 'projects', limit: 0, pagination: false, depth: 0, req })
    for (const d of all.docs) projectIds.set(d.slug, d.id as number)
    log.push('projects: bỏ qua (đã có dữ liệu)')
  }

  // ---------- news ----------
  if (await isEmpty('news')) {
    for (const n of news) {
      await payload.create({
        collection: 'news',
        data: {
          title: n.title,
          slug: n.slug,
          publishedAt: n.publishedAt ?? parseViDate(n.date),
          category: n.category,
          author: n.author,
          readTime: n.readTime,
          excerpt: n.excerpt,
          // Ảnh bìa bắt buộc: nếu ảnh gốc hỏng thì dùng ảnh nền chung, biên tập viên thay sau.
          image:
            (await upload(n.image, n.title, `news-${n.slug}`.slice(0, 80))) ??
            (await uploadOrThrow(FALLBACK_IMAGE, 'BT DECOM')),
          content: md(n.content),
          _status: 'published',
        },
        context,
        req,
      })
    }
    log.push(`news: ${news.length}`)
  } else log.push('news: bỏ qua (đã có dữ liệu)')

  // ---------- services ----------
  if (await isEmpty('services')) {
    for (const [i, s] of services.entries()) {
      const home = homepageServices[s.slug]
      await payload.create({
        collection: 'services',
        data: {
          name: s.name,
          slug: s.slug,
          order: i + 1,
          icon: s.icon,
          shortDescription: s.shortDescription,
          homeName: home?.name,
          homeDescription: home?.description,
          description: s.description,
          features: s.features.map((text) => ({ text })),
          process: [...s.process]
            .sort((a, b) => a.step - b.step)
            .map(({ title, description }) => ({ title, description })),
        },
        context,
        req,
      })
    }
    log.push(`services: ${services.length}`)
  } else log.push('services: bỏ qua (đã có dữ liệu)')

  // ---------- jobs ----------
  if (await isEmpty('jobs')) {
    const list = (items: string[]) => items.map((text) => ({ text }))
    for (const [i, j] of jobPositions.entries()) {
      await payload.create({
        collection: 'jobs',
        data: {
          title: j.title,
          slug: j.id,
          open: true,
          order: i + 1,
          badge: j.badge as 'Hot' | 'Cần Gấp' | 'Mới' | 'Thời vụ' | undefined,
          quantity: j.quantity,
          location: j.location,
          salary: j.salary,
          description: list(j.description),
          requirements: list(j.requirements),
          benefits: list(j.benefits),
          _status: 'published',
        },
        context,
        req,
      })
    }
    log.push(`jobs: ${jobPositions.length}`)
  } else log.push('jobs: bỏ qua (đã có dữ liệu)')

  // ---------- globals ----------
  const company = await payload.findGlobal({ slug: 'company', req })
  if (!company.companyName) {
    await payload.updateGlobal({
      slug: 'company',
      data: {
        companyName: contact.companyName,
        brand: contact.brand,
        phone: contact.phone,
        landline: contact.landline,
        email: contact.email,
        zalo: recruitmentContact.zaloHref,
        address: contact.address,
        mapUrl: contact.mapHref,
      },
      context,
      req,
    })
    log.push('company: ok')
  } else log.push('company: bỏ qua (đã có dữ liệu)')

  const homepage = await payload.findGlobal({ slug: 'homepage', req })
  if (!homepage.featuredProjects?.length) {
    const featuredProjects = []
    for (const f of featuredProjectsSeed) {
      const project = projectIds.get(f.slug)
      if (!project) {
        log.push(`homepage: không tìm thấy dự án "${f.slug}"`)
        continue
      }
      featuredProjects.push({
        project,
        displayName: f.displayName,
        image: (await upload(f.image, f.imageAlt)) ?? undefined,
      })
    }
    await payload.updateGlobal({ slug: 'homepage', data: { featuredProjects }, context, req })
    log.push(`homepage: ${featuredProjects.length} dự án tiêu biểu`)
  } else log.push('homepage: dự án tiêu biểu bỏ qua (đã có dữ liệu)')

  // Hero và đối tác seed riêng: cài đặt cũ (đã có dự án tiêu biểu) vẫn được bổ sung.
  const homeExtra: Record<string, unknown> = {}
  if (!homepage.hero?.titleLine1) homeExtra.hero = heroSeed
  if (!homepage.partners?.length) homeExtra.partners = partnersSeed
  if (Object.keys(homeExtra).length) {
    await payload.updateGlobal({ slug: 'homepage', data: homeExtra, context, req })
    log.push(`homepage: thêm ${Object.keys(homeExtra).join(', ')}`)
  }

  const recruitment = await payload.findGlobal({ slug: 'recruitment', req })
  if (!recruitment.commitments?.length && !recruitment.benefits?.length) {
    const press = []
    for (const a of pressArticles) {
      const image = await upload(a.imageUrl, a.title)
      if (!image) continue
      press.push({
        newspaper: a.newspaper,
        title: a.title,
        author: a.author,
        publishedAt: a.publishedAt.replace(/\s*\(GMT\+7\)/, ''),
        excerpt: a.excerpt,
        originalUrl: a.originalUrl,
        image,
      })
    }
    const gallery = []
    for (const g of recruitmentImages) {
      const image = await upload(g.src, g.alt)
      if (image) gallery.push({ image, caption: g.caption, orientation: g.orientation })
    }
    await payload.updateGlobal({
      slug: 'recruitment',
      data: {
        commitments: recruitmentCommitments.map(({ title, tag, description }) => ({ title, tag, description })),
        benefits: benefitItems.map(({ title, iconName, description }) => ({
          title,
          iconName: iconName as 'Wallet',
          description,
        })),
        press,
        gallery,
      },
      context,
      req,
    })
    log.push(`recruitment: ${press.length} bài báo, ${gallery.length} ảnh`)
  } else log.push('recruitment: bỏ qua (đã có dữ liệu)')

  const about = await payload.findGlobal({ slug: 'about', req })
  if (!about.stats?.length) {
    const featured = []
    for (const e of featuredEquipment) {
      // Trang cũ cố ý không hiển thị ảnh xe cẩu 12.5T (dùng icon thay thế) -> để trống ảnh.
      const image = e.id === 'crane-boom-12t5' ? null : await upload(e.image, e.name)
      featured.push({ name: e.name, category: e.category, specs: e.specs, image: image ?? undefined })
    }
    const banks = []
    for (const b of bankAccounts) {
      banks.push({
        bank: b.bank,
        shortName: b.shortName,
        branch: b.branch,
        accountNumber: b.accountNumber,
        color: b.color,
        logo: (await upload(b.logo, `Logo ${b.bank}`)) ?? undefined,
      })
    }
    await payload.updateGlobal({
      slug: 'about',
      data: {
        stats: companyStats.map(({ value, label, iconName, description }) => ({ value, label, iconName, description })),
        milestones: timelineEvents.map(({ year, title, description }) => ({ year, title, description })),
        legal: legalProfile.map(({ label, value, iconName }) => ({ label, value, iconName })),
        bankAccounts: banks,
        workforceOverview: workforceOverview.map(({ count, label, sub }) => ({ count, label, sub })),
        workforceSpecialists: workforceSpecialists.map(({ name, count, note }) => ({ name, count, note })),
        workforceTechnicalWorkers: workforceTechnicalWorkers.map(({ name, count, note }) => ({ name, count, note })),
        featuredEquipment: featured,
        equipmentInventory: equipmentInventoryData.map((c) => ({
          title: c.title,
          items: c.items.map(({ name, qty, power, model, location, ready }) => ({ name, qty, power, model, location, ready })),
        })),
      },
      context,
      req,
    })
    log.push('about: ok')
  } else log.push('about: bỏ qua (đã có dữ liệu)')

  log.push(`media: ${mediaCache.size} tệp đã tải lên`)
  if (failed.length) log.push(`ảnh lỗi, đã bỏ qua (${failed.length}): ${failed.join(' | ')}`)
  return log
}
