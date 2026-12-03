import type { CollectionConfig } from 'payload'

import { anyone, can } from '../access'
import { auditAfterChange, auditAfterDelete } from '../lib/audit'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Ảnh / Tệp', plural: 'Thư viện media' },
  admin: {
    group: 'Nội dung',
    description: 'Ảnh dùng chung cho website. Ảnh tự được nén khi tải lên.',
    defaultColumns: ['filename', 'alt', 'filesize', 'updatedAt'],
    listSearchableFields: ['filename', 'alt'],
  },
  access: {
    read: anyone,
    create: can('media', 'create'),
    update: can('media', 'update'),
    delete: can('media', 'delete'),
  },
  hooks: { afterChange: [auditAfterChange], afterDelete: [auditAfterDelete] },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*', 'application/pdf'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 400, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'card', width: 800, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'large', width: 1600, formatOptions: { format: 'webp', options: { quality: 82 } } },
    ],
    formatOptions: { format: 'webp', options: { quality: 82 } },
  },
  fields: [
    {
      name: 'alt',
      label: 'Mô tả ảnh (alt)',
      type: 'text',
      required: true,
    },
    { name: 'caption', label: 'Chú thích', type: 'text' },
  ],
}
