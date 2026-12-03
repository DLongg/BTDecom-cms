import { APIError, type CollectionBeforeValidateHook, type CollectionConfig } from 'payload'

import { adminOnly } from '../access'
import { normalizePath, validateRedirect } from '../lib/redirects'
import { auditAfterChange, auditAfterDelete } from '../lib/audit'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'

const checkRule: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  const next = { ...data }
  const raw = { from: next.from ?? originalDoc?.from ?? '', to: next.to ?? originalDoc?.to ?? '' }
  const { docs } = await req.payload.find({
    collection: 'redirects',
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
    req,
    ...(originalDoc?.id !== undefined ? { where: { id: { not_equals: originalDoc.id } } } : {}),
  })
  const result = validateRedirect(raw, docs)
  if (result !== true) throw new APIError(result, 400, undefined, true)
  next.from = normalizePath(raw.from)
  next.to = normalizePath(raw.to)
  return next
}

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'Chuyển hướng', plural: 'Chuyển hướng link' },
  admin: {
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'updatedAt'],
    listSearchableFields: ['from', 'to'],
    group: 'Hệ thống',
    description:
      'Đổi đường dẫn của bài đang hiện trên website thì hệ thống tự thêm vào đây. Chuyển hướng chỉ chạy khi link cũ không còn trang nào.',
  },
  access: { read: adminOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  hooks: {
    beforeValidate: [checkRule],
    afterChange: [auditAfterChange, revalidateAfterChange],
    afterDelete: [auditAfterDelete, revalidateAfterDelete],
  },
  fields: [
    {
      name: 'from',
      label: 'Link cũ',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'VD: /news/bai-cu' },
    },
    { name: 'to', label: 'Link mới', type: 'text', required: true, admin: { description: 'VD: /news/bai-moi' } },
  ],
}
