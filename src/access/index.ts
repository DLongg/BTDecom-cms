import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

import { normalizePermissions, type Action, type PermissionTable, type Resource } from './permissions'

/** Chỉ người đã đăng nhập admin. */
export const authenticated: Access = ({ req: { user } }) => Boolean(user)

/** Ai cũng đọc được. */
export const anyone: Access = () => true

/**
 * Public chỉ thấy bản đã xuất bản (dùng cho collection bật drafts);
 * admin đăng nhập thấy tất cả.
 */
export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  const where: Where = { and: [{ _status: { equals: 'published' } }, { deletedAt: { exists: false } }] }
  return where
}

/** Khách không thấy mục trong Thùng rác (kể cả khi gọi API với trash=true). */
export const notTrashedOrAuthenticated: Access = ({ req: { user } }) => (user ? true : { deletedAt: { exists: false } })

export const isAdmin = (user: unknown): boolean => (user as { role?: string } | null | undefined)?.role === 'admin'

/** Chỉ vai trò Quản trị. */
export const adminOnly: Access = ({ req: { user } }) => isAdmin(user)
export const adminOnlyField: FieldAccess = ({ req: { user } }) => isAdmin(user)

/** Quản trị: mọi tài khoản. Biên tập: chỉ tài khoản của mình. */
export const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  return isAdmin(user) ? true : { id: { equals: user.id } }
}

// Mỗi request chỉ đọc bảng quyền một lần.
const tables = new WeakMap<PayloadRequest, Promise<PermissionTable>>()

function loadTable(req: PayloadRequest): Promise<PermissionTable> {
  let table = tables.get(req)
  if (!table) {
    table = req.payload
      // Cùng transaction với request, nhưng không truyền cả req để khỏi ảnh hưởng req.context.
      .findGlobal({ slug: 'permissions', depth: 0, overrideAccess: true, req: { transactionID: req.transactionID } })
      .then((doc) => normalizePermissions(doc.editor))
    tables.set(req, table)
  }
  return table
}

async function allowed(req: PayloadRequest, resource: Resource, action: Action): Promise<boolean> {
  if (!req.user) return false
  if (isAdmin(req.user)) return true
  if ((req.user as { role?: string }).role !== 'editor') return false
  return (await loadTable(req))[resource][action] === true
}

/** Quản trị luôn được; Biên tập theo bảng Phân quyền (ô không có trong bảng = không được). */
export const can =
  (resource: Resource, action: Action): Access =>
  ({ req }) =>
    allowed(req, resource, action)

/** Bỏ vào Thùng rác: theo bảng Phân quyền. Xóa hẳn: chỉ Quản trị. */
export const canTrash =
  (resource: Resource): Access =>
  ({ data, req }) =>
    (data as { deletedAt?: unknown } | undefined)?.deletedAt ? allowed(req, resource, 'delete') : isAdmin(req.user)

export const canField =
  (resource: Resource, action: Action): FieldAccess =>
  ({ req }) =>
    allowed(req, resource, action)
