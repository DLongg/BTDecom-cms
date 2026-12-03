import 'server-only'


import { cmsCached } from './cache'
import { getPayloadClient } from './client'

export type CompanyInfo = {
  companyName: string
  brand: string
  phone: string
  phoneHref: string
  landline: string
  landlineHref: string
  email: string
  emailHref: string
  address: string
  mapHref: string
  zaloHref: string
  englishName: string
  shortName: string
  departments: { title: string; person: string }[]
}

/** Dùng khi các ô tương ứng trong CMS để trống. */
const DEFAULT_ENGLISH_NAME = 'BT TRADING DEVELOPMENT AND CONSTRUCTION COMPANY LIMITED'
const DEFAULT_SHORT_NAME = 'BT DECOM., LTD'
const DEFAULT_DEPARTMENTS = [
  { title: 'Người đại diện theo pháp luật', person: 'Bà Đào Thị Hà' },
  { title: 'Phòng Tài chính Kế toán (Hóa đơn, chứng từ)', person: 'Ông Mai Thanh Hải - Kế toán trưởng' },
]

const tel = (phone: string) => (phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : '')

export const getCompany = cmsCached('company-2', async (): Promise<CompanyInfo> => {
  const payload = await getPayloadClient()
  const c = await payload.findGlobal({ slug: 'company', depth: 0 })
  const phone = c.phone ?? ''
  const landline = c.landline ?? ''
  const email = c.email ?? ''
  return {
    companyName: c.companyName ?? '',
    brand: c.brand ?? '',
    phone,
    phoneHref: tel(phone),
    landline,
    landlineHref: tel(landline),
    email,
    emailHref: email ? `mailto:${email}` : '',
    address: c.address ?? '',
    mapHref: c.mapUrl ?? '',
    zaloHref: c.zalo ?? '',
    englishName: c.englishName?.trim() || DEFAULT_ENGLISH_NAME,
    shortName: c.shortName?.trim() || DEFAULT_SHORT_NAME,
    departments: c.departments?.length ? c.departments.map((d) => ({ title: d.title, person: d.person })) : DEFAULT_DEPARTMENTS,
  }
})
