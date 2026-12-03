import type { CollectionConfig } from 'payload'

import { can, canTrash, notTrashedOrAuthenticated } from '../access'
import { slugField } from '../fields/slug'
import { previewAt } from '../lib/preview'
import { auditAfterChange, auditAfterDelete } from '../lib/audit'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'
import { addSlugRedirect, rememberLiveSlug } from '../lib/slugRedirect'

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Dịch vụ', plural: 'Dịch vụ' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'order', 'updatedAt'],
    group: 'Nội dung',
    description: 'Dịch vụ lưu xong sẽ hiện ngay trên website.',
    preview: previewAt('/services'),
  },
  access: {
    read: notTrashedOrAuthenticated,
    create: can('services', 'create'),
    update: can('services', 'update'),
    delete: canTrash('services'),
  },
  trash: true,
  defaultSort: 'order',
  hooks: {
    beforeChange: [rememberLiveSlug],
    afterChange: [addSlugRedirect('/services'), auditAfterChange, revalidateAfterChange],
    afterDelete: [auditAfterDelete, revalidateAfterDelete],
  },
  fields: [
    { name: 'name', label: 'Tên dịch vụ', type: 'text', required: true },
    slugField('name'),
    {
      name: 'order',
      label: 'Thứ tự',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'icon',
      label: 'Icon (tên lucide)',
      type: 'text',
      admin: { position: 'sidebar', description: 'Tên icon lucide, VD: Zap, HardHat, Map, ClipboardCheck' },
    },
    { name: 'shortDescription', label: 'Mô tả ngắn', type: 'textarea', required: true },
    {
      name: 'homeName',
      label: 'Tên rút gọn (trang chủ)',
      type: 'text',
    },
    { name: 'homeDescription', label: 'Mô tả (trang chủ)', type: 'textarea' },
    { name: 'description', label: 'Mô tả chi tiết', type: 'textarea' },
    {
      name: 'features',
      label: 'Hạng mục',
      type: 'array',
      fields: [{ name: 'text', label: 'Nội dung', type: 'text', required: true }],
    },
    {
      name: 'process',
      label: 'Quy trình',
      type: 'array',
      fields: [
        { name: 'title', label: 'Bước', type: 'text', required: true },
        { name: 'description', label: 'Mô tả', type: 'textarea' },
      ],
    },
  ],
}
