import type { GlobalConfig } from 'payload'

import { anyone, can } from '../access'
import { auditGlobal } from '../lib/audit'
import { revalidateGlobal } from '../lib/revalidate'

export const Company: GlobalConfig = {
  slug: 'company',
  label: 'Thông tin công ty',
  admin: { group: 'Cấu hình trang' },
  access: { read: anyone, update: can('company', 'update') },
  hooks: { afterChange: [auditGlobal, revalidateGlobal] },
  fields: [
    { name: 'companyName', label: 'Tên pháp lý', type: 'text', required: true },
    { name: 'brand', label: 'Thương hiệu', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'englishName', label: 'Tên tiếng Anh', type: 'text', admin: { description: 'Để trống: dùng tên mặc định.' } },
        { name: 'shortName', label: 'Tên viết tắt', type: 'text', admin: { description: 'Để trống: dùng tên mặc định.' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'phone', label: 'Hotline', type: 'text', required: true },
        { name: 'landline', label: 'Điện thoại bàn', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'zalo', label: 'Link Zalo', type: 'text' },
      ],
    },
    { name: 'address', label: 'Địa chỉ', type: 'textarea', required: true },
    { name: 'mapUrl', label: 'Link Google Maps', type: 'text' },
    {
      name: 'departments',
      label: 'Liên hệ theo bộ phận',
      labels: { singular: 'Bộ phận', plural: 'Bộ phận' },
      type: 'array',
      admin: { description: 'Hiện ở trang Liên hệ. Để trống: dùng danh sách mặc định.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', label: 'Bộ phận', type: 'text', required: true },
            { name: 'person', label: 'Người liên hệ', type: 'text', required: true },
          ],
        },
      ],
    },
  ],
}
