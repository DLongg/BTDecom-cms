import type { GlobalConfig } from 'payload'

import { anyone, can } from '../access'
import { revalidateGlobal } from '../lib/revalidate'

export const Company: GlobalConfig = {
  slug: 'company',
  label: 'Thông tin công ty',
  admin: { group: 'Cấu hình trang' },
  access: { read: anyone, update: can('company', 'update') },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'companyName', label: 'Tên pháp lý', type: 'text', required: true },
    { name: 'brand', label: 'Thương hiệu', type: 'text', required: true },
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
  ],
}
