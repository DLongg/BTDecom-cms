import type { CollectionConfig } from 'payload'

import { adminOnly, isAdmin } from '../access'

/** Nhật ký thay đổi: hệ thống tự ghi, chỉ Quản trị xem, không ai sửa hay xóa tay được. */
export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  labels: { singular: 'Dòng nhật ký', plural: 'Nhật ký thay đổi' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['createdAt', 'userName', 'action', 'target', 'title', 'fields'],
    listSearchableFields: ['title', 'userName', 'target'],
    group: 'Hệ thống',
    description: 'Ai đã làm gì, lúc nào. Tự xóa sau 180 ngày.',
    hidden: ({ user }) => !isAdmin(user),
  },
  access: { read: adminOnly, create: () => false, update: () => false, delete: () => false },
  disableDuplicate: true,
  defaultSort: '-createdAt',
  fields: [
    { name: 'userName', label: 'Người làm', type: 'text' },
    {
      name: 'action',
      label: 'Việc',
      type: 'select',
      required: true,
      options: [
        { label: 'Thêm', value: 'create' },
        { label: 'Sửa', value: 'update' },
        { label: 'Xuất bản', value: 'publish' },
        { label: 'Gỡ xuống', value: 'unpublish' },
        { label: 'Bỏ vào thùng rác', value: 'trash' },
        { label: 'Khôi phục', value: 'restore' },
        { label: 'Xóa hẳn', value: 'delete' },
        { label: 'Tải danh sách', value: 'export' },
      ],
    },
    { name: 'target', label: 'Mục', type: 'text', required: true },
    { name: 'title', label: 'Tên', type: 'text' },
    { name: 'fields', label: 'Ô đã đổi', type: 'textarea' },
    { name: 'docId', label: 'Mã số', type: 'text', index: true },
    { name: 'userId', label: 'Mã người làm', type: 'text', index: true },
  ],
}
