import type { CollectionConfig } from 'payload'

import { authenticated, publishedOrAuthenticated } from '../access'
import { slugField } from '../fields/slug'
import { revalidateHooks } from '../lib/revalidate'

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'Tin tức', plural: 'Tin tức' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
    group: 'Nội dung',
  },
  versions: { drafts: true },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: '-publishedAt',
  hooks: revalidateHooks,
  fields: [
    { name: 'title', label: 'Tiêu đề', type: 'text', required: true },
    slugField('title'),
    {
      name: 'publishedAt',
      label: 'Ngày đăng',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } },
    },
    {
      name: 'category',
      label: 'Chuyên mục',
      type: 'text',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'author',
      label: 'Tác giả',
      type: 'text',
      defaultValue: 'BT DECOM',
      admin: { position: 'sidebar' },
    },
    {
      name: 'readTime',
      label: 'Thời gian đọc',
      type: 'text',
      admin: { position: 'sidebar', description: 'VD: "5 phút đọc"' },
    },
    { name: 'excerpt', label: 'Tóm tắt', type: 'textarea', required: true },
    { name: 'image', label: 'Ảnh bìa', type: 'upload', relationTo: 'media', required: true },
    { name: 'content', label: 'Nội dung', type: 'richText' },
  ],
}
