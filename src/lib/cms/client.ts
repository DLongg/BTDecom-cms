import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

/** Payload Local API (đọc thẳng DB, không qua HTTP). */
export const getPayloadClient = cache(() => getPayload({ config }))

/** Chỉ lấy bản đã xuất bản cho trang public. */
export const published = { _status: { equals: 'published' } } as const
