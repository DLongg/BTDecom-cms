import type { GlobalConfig } from 'payload'

import { adminOnly, isAdmin } from '../access'
import { normalizePermissions, validatePermissions } from '../access/permissions'
import { auditGlobal } from '../lib/audit'

/** Bảng quyền của vai trò Biên tập; chỉ Quản trị xem và sửa được. */
export const Permissions: GlobalConfig = {
  slug: 'permissions',
  label: 'Phân quyền',
  admin: {
    group: 'Hệ thống',
    description: 'Chọn việc người Biên tập được làm. Quản trị luôn làm được mọi việc.',
    hidden: ({ user }) => !isAdmin(user),
  },
  access: { read: adminOnly, update: adminOnly },
  hooks: { afterChange: [auditGlobal] },
  fields: [
    {
      name: 'editor',
      label: 'Quyền của Biên tập',
      type: 'json',
      defaultValue: () => normalizePermissions(null),
      validate: validatePermissions,
      admin: { components: { Field: '/components/admin/PermissionTable#PermissionTable' } },
    },
  ],
}
