import type { CollectionConfig } from 'payload'

import { authenticated } from '../access'

/**
 * Lưu form liên hệ và hồ sơ ứng tuyển gửi từ website.
 * Public chỉ được tạo (qua route/server action có kiểm tra); không đọc/sửa/xóa.
 */
export const Submissions: CollectionConfig = {
  slug: 'submissions',
  labels: { singular: 'Liên hệ / Hồ sơ', plural: 'Liên hệ & Hồ sơ' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'phone', 'handled', 'createdAt'],
    group: 'Hộp thư',
  },
  access: {
    // Tạo công khai sẽ đi qua server action riêng (bước sau) dùng overrideAccess,
    // nên REST API công khai không được phép tạo trực tiếp.
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: '-createdAt',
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
    { name: 'name', label: 'Họ tên', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'phone', label: 'Điện thoại', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'email' },
      ],
    },
    { name: 'service', label: 'Dịch vụ quan tâm', type: 'text' },
    {
      name: 'job',
      label: 'Vị trí ứng tuyển',
      type: 'relationship',
      relationTo: 'jobs',
      admin: { condition: (data) => data?.type === 'application' },
    },
    { name: 'message', label: 'Nội dung', type: 'textarea' },
    // CV đính kèm: KHÔNG dùng `media` (public). Sẽ thêm collection upload riêng tư ở bước form.
    { name: 'internalNote', label: 'Ghi chú nội bộ', type: 'textarea' },
  ],
}
