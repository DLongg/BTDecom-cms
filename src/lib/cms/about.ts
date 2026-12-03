import 'server-only'


import type {
  BankAccount,
  CompanyStat,
  EquipmentTableCategory,
  FeaturedEquipmentItem,
  LegalField,
  Milestone,
  WorkforceRole,
} from '@/data/about'

import { cmsCached } from './cache'
import { getPayloadClient } from './client'
import { mediaUrl } from './media'

export type AboutContent = {
  metaTitle: string
  metaDescription: string
  companyStats: CompanyStat[]
  timelineEvents: Milestone[]
  legalProfile: LegalField[]
  bankAccounts: BankAccount[]
  workforceOverview: { count: string; label: string; sub: string }[]
  workforceSpecialists: WorkforceRole[]
  workforceTechnicalWorkers: WorkforceRole[]
  featuredEquipment: FeaturedEquipmentItem[]
  equipmentInventoryData: EquipmentTableCategory[]
}

type Row = Record<string, unknown> & { id?: string | null }
const rows = (v: unknown) => (Array.isArray(v) ? (v as Row[]) : [])
const s = (v: unknown) => (typeof v === 'string' ? v : '')

const roles = (v: unknown): WorkforceRole[] =>
  rows(v).map((r) => ({ name: s(r.name), count: Number(r.count ?? 0), note: s(r.note) || undefined }))

export const getAbout = cmsCached('about-2', async (): Promise<AboutContent> => {
  const payload = await getPayloadClient()
  const a = (await payload.findGlobal({ slug: 'about', depth: 1 })) as unknown as Record<string, unknown>
  return {
    metaTitle: s(a.metaTitle).trim(),
    metaDescription: s(a.metaDescription).trim(),
    companyStats: rows(a.stats).map((r) => ({
      value: s(r.value),
      label: s(r.label),
      iconName: s(r.iconName) as CompanyStat['iconName'],
      description: s(r.description) || undefined,
    })),
    timelineEvents: rows(a.milestones).map((r) => ({
      year: s(r.year),
      title: s(r.title),
      description: s(r.description),
    })),
    legalProfile: rows(a.legal).map((r) => ({
      label: s(r.label),
      value: s(r.value),
      iconName: s(r.iconName) as LegalField['iconName'],
    })),
    bankAccounts: rows(a.bankAccounts).map((r) => ({
      bank: s(r.bank),
      shortName: s(r.shortName),
      branch: s(r.branch),
      accountNumber: s(r.accountNumber),
      logo: mediaUrl(r.logo),
      color: s(r.color) || '#15803D',
    })),
    workforceOverview: rows(a.workforceOverview).map((r) => ({
      count: s(r.count),
      label: s(r.label),
      sub: s(r.sub),
    })),
    workforceSpecialists: roles(a.workforceSpecialists),
    workforceTechnicalWorkers: roles(a.workforceTechnicalWorkers),
    featuredEquipment: rows(a.featuredEquipment).map((r, i) => ({
      id: r.id ?? String(i),
      name: s(r.name),
      specs: s(r.specs),
      category: s(r.category),
      image: mediaUrl(r.image),
    })),
    equipmentInventoryData: rows(a.equipmentInventory).map((c) => ({
      title: s(c.title),
      items: rows(c.items).map((it, i) => ({
        stt: i + 1,
        name: s(it.name),
        qty: s(it.qty),
        power: s(it.power),
        model: s(it.model),
        location: s(it.location),
        ready: s(it.ready),
      })),
    })),
  }
})
