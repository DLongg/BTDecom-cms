import type { Access, CollectionBeforeChangeHook, CollectionBeforeDeleteHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { adminOnly, adminOnlyField, adminOrSelf, isAdmin } from '../access'
import { auditAfterChange, auditAfterDelete } from '../lib/audit'
import { isRoleLocked, lockedUserIds } from '../lib/roleLock'

/** Tài khoản đầu tiên luôn là Quản trị; không được hạ quyền Quản trị cuối cùng. */
const protectRole: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  if (operation === 'update' && isRoleLocked(originalDoc?.id) && data.role !== undefined && data.role !== originalDoc.role)
    throw new APIError('Vai trò của tài khoản này đã được khóa.', 400, null, true)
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
  if (isRoleLocked(id)) throw new APIError('Tài khoản này đã được khóa, không xóa được.', 400, null, true)
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: id } }] },
    overrideAccess: true,
    req,
  })
  if (totalDocs === 0) throw new APIError('Phải còn ít nhất một tài khoản Quản trị.', 400, null, true)
}

/** Quản trị sửa được mọi tài khoản, trừ tài khoản đã khóa của người khác (kể cả email, mật khẩu). */
const updateUsers: Access = (args) => {
  const { user } = args.req
  const locked = lockedUserIds().filter((id) => id !== String(user?.id))
  if (!isAdmin(user) || locked.length === 0) return adminOrSelf(args)
  return { id: { not_in: locked } }
}

const deleteUsers: Access = (args) => {
  const locked = lockedUserIds()
  if (!isAdmin(args.req.user) || locked.length === 0) return adminOnly(args)
  return { id: { not_in: locked } }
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
    update: updateUsers,
    delete: deleteUsers,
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
      access: { create: adminOnlyField, update: ({ req, id }) => isAdmin(req.user) && !isRoleLocked(id) },
      options: [
        { label: 'Quản trị', value: 'admin' },
        { label: 'Biên tập', value: 'editor' },
      ],
    },
  ],
}
