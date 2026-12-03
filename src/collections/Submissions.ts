import type { CollectionConfig } from 'payload'

import { adminOnly, can, canTrash } from '../access'
import { auditAfterChange, auditAfterDelete } from '../lib/audit'
import { exportSubmissions } from '../lib/exportSubmissions'
import { notifyNewSubmission } from '../lib/notify'

/**
 * Form liên hệ / báo giá và hồ sơ ứng tuyển gửi từ website.
 * Website tạo bản ghi qua server action (src/app/(frontend)/actions/forms.ts) đã kiểm tra dữ liệu;
 * REST API công khai không tạo/đọc được.
 */
export const Submissions: CollectionConfig = {
  slug: 'submissions',
  labels: { singular: 'Liên hệ / Hồ sơ', plural: 'Liên hệ & Hồ sơ' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'phone', 'handled', 'createdAt'],
    group: 'Hộp thư',
    description: 'Yêu cầu khách gửi từ website. Gọi lại xong thì đánh dấu "Đã xử lý".',
    listSearchableFields: ['name', 'phone', 'email'],
    components: { beforeListTable: ['/components/admin/ExportSubmissions#ExportSubmissions'] },
  },
  access: {
    create: adminOnly,
    read: can('submissions', 'read'),
    update: can('submissions', 'update'),
    delete: canTrash('submissions'),
  },
  defaultSort: '-createdAt',
  trash: true,
  endpoints: [{ path: '/export', method: 'get', handler: exportSubmissions }],
  hooks: { afterChange: [auditAfterChange, notifyNewSubmission], afterDelete: [auditAfterDelete] },
  fields: [
    {
      name: 'type',
      label: 'Loại',
      type: 'select',
      required: true,
      defaultValue: 'contact',
      options: [
        { label: 'Liên hệ / Báo giá', value: 'contact' },
        { label: 'Ứng tuyển', value: 'application' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'handled',
      label: 'Đã xử lý',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'sourcePage',
      label: 'Gửi từ trang',
      type: 'text',
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'name', label: 'Họ tên', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'phone', label: 'Điện thoại', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'email' },
      ],
    },
    {
      name: 'service',
      label: 'Dịch vụ quan tâm',
      type: 'text',
      admin: { condition: (data) => data?.type !== 'application' },
    },
    {
      name: 'job',
      label: 'Vị trí ứng tuyển',
      type: 'relationship',
      relationTo: 'jobs',
      admin: { condition: (data) => data?.type === 'application' },
    },
    { name: 'message', label: 'Nội dung', type: 'textarea' },
    {
      name: 'attachment',
      label: 'CV đính kèm',
      type: 'upload',
      relationTo: 'application-files',
      admin: { condition: (data) => data?.type === 'application' },
    },
    { name: 'internalNote', label: 'Ghi chú nội bộ', type: 'textarea' },
  ],
}
