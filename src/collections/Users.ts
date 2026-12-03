import type { CollectionBeforeChangeHook, CollectionBeforeDeleteHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { adminOnly, adminOnlyField, adminOrSelf, isAdmin } from '../access'
import { auditAfterChange, auditAfterDelete } from '../lib/audit'

/** Tài khoản đầu tiên luôn là Quản trị; không được hạ quyền Quản trị cuối cùng. */
const protectRole: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  if (operation === 'create') {
    const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
    if (totalDocs === 0) data.role = 'admin'
  } else if (originalDoc?.role === 'admin' && data.role !== undefined && data.role !== 'admin') {
    const { totalDocs } = await req.payload.count({
      collection: 'users',
      where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: originalDoc.id } }] },
      overrideAccess: true,
      req,
    })
    if (totalDocs === 0) throw new APIError('Phải còn ít nhất một tài khoản Quản trị.', 400, null, true)
  }
  return data
}

const keepOneAdmin: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: id } }] },
    overrideAccess: true,
    req,
  })
  if (totalDocs === 0) throw new APIError('Phải còn ít nhất một tài khoản Quản trị.', 400, null, true)
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Người dùng', plural: 'Người dùng' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Hệ thống',
    hidden: ({ user }) => !isAdmin(user),
  },
  auth: true,
  access: {
    read: adminOrSelf,
    create: adminOnly,
    update: adminOrSelf,
    delete: adminOnly,
    unlock: adminOnly,
  },
  hooks: {
    beforeChange: [protectRole],
    beforeDelete: [keepOneAdmin],
    afterChange: [auditAfterChange],
    afterDelete: [auditAfterDelete],
  },
  fields: [
    { name: 'name', label: 'Họ tên', type: 'text' },
    {
      name: 'role',
      label: 'Vai trò',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      access: { create: adminOnlyField, update: adminOnlyField },
      options: [
        { label: 'Quản trị', value: 'admin' },
        { label: 'Biên tập', value: 'editor' },
      ],
    },
  ],
}
