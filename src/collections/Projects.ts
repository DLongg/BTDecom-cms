import type { CollectionConfig } from 'payload'

import { can, canTrash, publishedOrAuthenticated } from '../access'
import { slugField } from '../fields/slug'
import { previewAt } from '../lib/preview'
import { auditAfterChange, auditAfterDelete } from '../lib/audit'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'
import { addSlugRedirect, rememberLiveSlug } from '../lib/slugRedirect'

export const projectCategoryOptions = [
  { label: 'Chiếu sáng', value: 'lighting' },
  { label: 'Trạm biến áp & lưới điện', value: 'substation' },
  { label: 'Hệ thống điện', value: 'electrical' },
  { label: 'Cơ điện M&E', value: 'me' },
]

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Dự án', plural: 'Dự án' },
  admin: {
    useAsTitle: 'name',
    listSearchableFields: ['name', 'client', 'location'],
    defaultColumns: ['name', 'category', 'year', 'order', '_status'],
    group: 'Nội dung',
    description: 'Chỉ dự án đã Xuất bản mới hiện trên website. Số thứ tự nhỏ hiện trước.',
    preview: previewAt('/projects'),
  },
  versions: { drafts: { schedulePublish: { timeFormat: 'HH:mm', timeIntervals: 15 } } },
  trash: true,
  access: {
    read: publishedOrAuthenticated,
    create: can('projects', 'create'),
    update: can('projects', 'update'),
    delete: canTrash('projects'),
  },
  defaultSort: 'order',
  hooks: {
    beforeChange: [rememberLiveSlug],
    afterChange: [addSlugRedirect('/projects'), auditAfterChange, revalidateAfterChange],
    afterDelete: [auditAfterDelete, revalidateAfterDelete],
  },
  fields: [
    { name: 'name', label: 'Tên dự án', type: 'text', required: true },
    slugField('name'),
    {
      name: 'category',
      label: 'Lĩnh vực',
      type: 'select',
      required: true,
      options: projectCategoryOptions,
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      label: 'Thứ tự hiển thị',
      type: 'number',
      defaultValue: 0,
      index: true,
      admin: { position: 'sidebar', description: 'Số nhỏ hiển thị trước.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'location', label: 'Địa điểm', type: 'text' },
        { name: 'client', label: 'Chủ đầu tư / Đối tác', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'area', label: 'Quy mô / Loại công trình', type: 'text' },
        {
          name: 'year',
          label: 'Năm thực hiện',
          type: 'text',
          admin: { description: 'VD: "2016 - Đã hoàn thành" hoặc "2019 – 2020"' },
        },
      ],
    },
    { name: 'shortDescription', label: 'Mô tả ngắn', type: 'textarea', required: true },
    {
      name: 'gallery',
      label: 'Ảnh dự án',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: { description: 'Ảnh đầu tiên dùng làm ảnh bìa và ảnh thẻ.' },
    },
    {
      name: 'content',
      label: 'Nội dung chi tiết',
      type: 'richText',
      admin: { description: 'Mỗi tiêu đề H2 tạo thành một mục trên trang chi tiết.' },
    },
  ],
}
