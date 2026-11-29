import type { CollectionConfig } from 'payload'

import { authenticated, publishedOrAuthenticated } from '../access'
import { slugField } from '../fields/slug'

export const projectCategories = [
  { label: 'Chiếu sáng', value: 'lighting' },
  { label: 'Trạm biến áp', value: 'substation' },
  { label: 'Xây lắp điện', value: 'electrical' },
  { label: 'Cơ điện & hạ tầng (M&E)', value: 'me' },
] as const

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Dự án', plural: 'Dự án' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'year', '_status', 'updatedAt'],
    group: 'Nội dung',
  },
  versions: { drafts: true },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: '-yearNumber',
  fields: [
    { name: 'name', label: 'Tên dự án', type: 'text', required: true },
    slugField('name'),
    {
      name: 'category',
      label: 'Lĩnh vực',
      type: 'select',
      required: true,
      options: [...projectCategories],
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      label: 'Hiển thị trang chủ',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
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
        { name: 'area', label: 'Loại công trình / Quy mô', type: 'text' },
        { name: 'year', label: 'Năm (hiển thị)', type: 'text', admin: { description: 'VD: "2016 - Đã hoàn thành"' } },
        { name: 'yearNumber', label: 'Năm (sắp xếp)', type: 'number' },
      ],
    },
    { name: 'status', label: 'Trạng thái thi công', type: 'text' },
    { name: 'shortDescription', label: 'Mô tả ngắn', type: 'textarea', required: true },
    { name: 'image', label: 'Ảnh đại diện', type: 'upload', relationTo: 'media' },
    { name: 'cardImage', label: 'Ảnh thẻ (tùy chọn)', type: 'upload', relationTo: 'media' },
    {
      name: 'gallery',
      label: 'Thư viện ảnh',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
    },
    { name: 'content', label: 'Nội dung chi tiết', type: 'richText' },
  ],
}
