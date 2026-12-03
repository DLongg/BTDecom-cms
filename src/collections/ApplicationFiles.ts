import type { CollectionConfig } from 'payload'

import { adminOnly, can } from '../access'
import { auditAfterChange, auditAfterDelete } from '../lib/audit'

/** Định dạng CV được nhận. Dùng chung cho kiểm tra ở server action. */
export const APPLICATION_FILE_TYPES: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'image/jpeg': '.jpg',
  'image/png': '.png',
}

export const APPLICATION_FILE_MAX_BYTES = 5 * 1024 * 1024

/**
 * CV / hồ sơ ứng viên gửi từ website. RIÊNG TƯ: chỉ admin đã đăng nhập mới xem/tải được
 * (Payload kiểm tra quyền `read` cả với đường dẫn tải file). Lưu ngoài `media` (công khai).
 */
export const ApplicationFiles: CollectionConfig = {
  slug: 'application-files',
  labels: { singular: 'Hồ sơ đính kèm', plural: 'Hồ sơ đính kèm' },
  admin: {
    group: 'Hộp thư',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'filesize', 'createdAt'],
  },
  access: {
    read: can('application-files', 'read'),
    create: adminOnly,
    update: adminOnly,
    delete: can('application-files', 'delete'),
  },
  hooks: { afterChange: [auditAfterChange], afterDelete: [auditAfterDelete] },
  upload: {
    staticDir: 'private-uploads',
    mimeTypes: Object.keys(APPLICATION_FILE_TYPES),
  },
  fields: [],
}
