import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '../access'

export const Company: GlobalConfig = {
  slug: 'company',
  label: 'Thông tin công ty',
  admin: { group: 'Cấu hình trang' },
  access: { read: anyone, update: authenticated },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Chung',
          fields: [
            { name: 'companyName', label: 'Tên pháp lý', type: 'text', required: true },
            { name: 'brand', label: 'Thương hiệu', type: 'text' },
            { name: 'slogan', label: 'Khẩu hiệu', type: 'text' },
            { name: 'logo', label: 'Logo', type: 'upload', relationTo: 'media' },
            { name: 'taxCode', label: 'Mã số thuế', type: 'text' },
          ],
        },
        {
          label: 'Liên hệ',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'phone', label: 'Hotline', type: 'text' },
                { name: 'landline', label: 'Điện thoại bàn', type: 'text' },
                { name: 'email', label: 'Email', type: 'email' },
              ],
            },
            { name: 'address', label: 'Địa chỉ', type: 'textarea' },
            { name: 'mapUrl', label: 'Link Google Maps', type: 'text' },
            { name: 'workingHours', label: 'Giờ làm việc', type: 'text' },
          ],
        },
        {
          label: 'Mạng xã hội',
          fields: [
            { name: 'zalo', label: 'Zalo', type: 'text' },
            { name: 'facebook', label: 'Facebook', type: 'text' },
            { name: 'youtube', label: 'YouTube', type: 'text' },
          ],
        },
        {
          label: 'SEO mặc định',
          fields: [
            { name: 'seoTitle', label: 'Tiêu đề', type: 'text' },
            { name: 'seoDescription', label: 'Mô tả', type: 'textarea' },
            { name: 'ogImage', label: 'Ảnh chia sẻ', type: 'upload', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
}
