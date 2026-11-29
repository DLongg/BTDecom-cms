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
}

const tel = (phone: string) => (phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : '')

export const getCompany = cmsCached('company', async (): Promise<CompanyInfo> => {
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
  }
})
