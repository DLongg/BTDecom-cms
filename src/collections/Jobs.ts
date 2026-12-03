import type { CollectionConfig } from 'payload'

import { can, canTrash, publishedOrAuthenticated } from '../access'
import { slugField } from '../fields/slug'
import { auditAfterChange, auditAfterDelete } from '../lib/audit'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'

const textList = (name: string, label: string) => ({
  name,
  label,
  type: 'array' as const,
  fields: [{ name: 'text', label: 'Nội dung', type: 'text' as const, required: true }],
})

export const Jobs: CollectionConfig = {
  slug: 'jobs',
  labels: { singular: 'Vị trí tuyển dụng', plural: 'Tuyển dụng' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'quantity', 'location', 'open', '_status'],
    group: 'Nội dung',
    description: 'Hết tuyển thì bỏ dấu "Đang tuyển". Chỉ vị trí đã Xuất bản mới hiện trên website.',
  },
  versions: { drafts: { schedulePublish: { timeFormat: 'HH:mm', timeIntervals: 15 } } },
  trash: true,
  access: {
    read: publishedOrAuthenticated,
    create: can('jobs', 'create'),
    update: can('jobs', 'update'),
    delete: canTrash('jobs'),
  },
  defaultSort: 'order',
  hooks: {
    afterChange: [auditAfterChange, revalidateAfterChange],
    afterDelete: [auditAfterDelete, revalidateAfterDelete],
  },
  fields: [
    { name: 'title', label: 'Vị trí', type: 'text', required: true },
    slugField('title'),
    {
      name: 'open',
      label: 'Đang tuyển',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      label: 'Thứ tự',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'badge',
      label: 'Nhãn',
      type: 'select',
      options: ['Hot', 'Cần Gấp', 'Mới', 'Thời vụ'],
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        { name: 'quantity', label: 'Số lượng', type: 'number', min: 1 },
        { name: 'location', label: 'Nơi làm việc', type: 'text' },
        { name: 'salary', label: 'Mức lương', type: 'text' },
      ],
    },
    textList('description', 'Mô tả công việc'),
    textList('requirements', 'Yêu cầu'),
    textList('benefits', 'Quyền lợi'),
  ],
}
