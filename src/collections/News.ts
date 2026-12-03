import type { CollectionConfig } from 'payload'

import { can, canTrash, publishedOrAuthenticated } from '../access'
import { slugField } from '../fields/slug'
import { previewAt } from '../lib/preview'
import { auditAfterChange, auditAfterDelete } from '../lib/audit'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'
import { addSlugRedirect, rememberLiveSlug } from '../lib/slugRedirect'

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'Tin tức', plural: 'Tin tức' },
  admin: {
    useAsTitle: 'title',
    listSearchableFields: ['title', 'excerpt', 'author'],
    defaultColumns: ['title', 'image', 'category', 'publishedAt', '_status'],
    group: 'Nội dung',
    description: 'Chỉ bài đã Xuất bản mới hiện trên website. Bài mới nhất hiện trước.',
    preview: previewAt('/news'),
  },
  versions: { drafts: { schedulePublish: { timeFormat: 'HH:mm', timeIntervals: 15 } } },
  trash: true,
  access: {
    read: publishedOrAuthenticated,
    create: can('news', 'create'),
    update: can('news', 'update'),
    delete: canTrash('news'),
  },
  defaultSort: '-publishedAt',
  hooks: {
    beforeChange: [rememberLiveSlug],
    afterChange: [addSlugRedirect('/news'), auditAfterChange, revalidateAfterChange],
    afterDelete: [auditAfterDelete, revalidateAfterDelete],
  },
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
