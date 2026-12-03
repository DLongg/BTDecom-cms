import type { GlobalConfig } from 'payload'

import { anyone, can } from '../access'
import { auditGlobal } from '../lib/audit'
import { revalidateGlobal } from '../lib/revalidate'

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Trang chủ',
  admin: { group: 'Cấu hình trang' },
  access: { read: anyone, update: can('homepage', 'update') },
  hooks: { afterChange: [auditGlobal, revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          name: 'hero',
          description: 'Phần đầu trang chủ. Để trống sẽ dùng nội dung mặc định. Video nền và 5 dự án trong khung trượt lấy tự động.',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'titleLine1', label: 'Tiêu đề – dòng 1', type: 'text' },
                { name: 'titleLine2', label: 'Tiêu đề – dòng 2', type: 'text' },
              ],
            },
            {
              name: 'highlight',
              label: 'Cụm từ tô xanh',
              type: 'text',
              admin: { description: 'Phải nằm trong dòng 2, VD dòng 2 "vì thử thách" → tô xanh "thử thách".' },
            },
            { name: 'subheading', label: 'Mô tả', type: 'textarea' },
          ],
        },
        {
          label: 'Dự án tiêu biểu',
          fields: [
            {
              name: 'featuredProjects',
              label: 'Dự án tiêu biểu',
              type: 'array',
              maxRows: 8,
              admin: { description: 'Các dự án hiển thị ở mục "Dự án tiêu biểu" trên trang chủ.' },
              fields: [
                { name: 'project', label: 'Dự án', type: 'relationship', relationTo: 'projects', required: true },
                { name: 'displayName', label: 'Tên hiển thị (rút gọn)', type: 'text' },
                {
                  name: 'image',
                  label: 'Ảnh thay thế',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { description: 'Để trống sẽ dùng ảnh bìa của dự án.' },
                },
              ],
            },
          ],
        },
        {
          label: 'Đối tác',
          fields: [
            {
              name: 'partners',
              label: 'Khách hàng & đối tác (dải chạy ngang)',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'short', label: 'Tên hiển thị', type: 'text', required: true },
                    { name: 'name', label: 'Tên đầy đủ (hiện khi rê chuột)', type: 'text' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
