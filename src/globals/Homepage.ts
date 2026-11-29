import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '../access'

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Trang chủ',
  admin: { group: 'Cấu hình trang' },
  access: { read: anyone, update: authenticated },
  versions: { drafts: true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          name: 'hero',
          fields: [
            { name: 'eyebrow', label: 'Dòng nhỏ phía trên', type: 'text' },
            { name: 'heading', label: 'Tiêu đề', type: 'text', required: true },
            { name: 'subheading', label: 'Mô tả', type: 'textarea' },
            { name: 'image', label: 'Ảnh nền', type: 'upload', relationTo: 'media' },
            {
              name: 'ctas',
              label: 'Nút hành động',
              type: 'array',
              maxRows: 2,
              fields: [
                { name: 'label', label: 'Nhãn', type: 'text', required: true },
                { name: 'href', label: 'Liên kết', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Số liệu',
          fields: [
            {
              name: 'stats',
              label: 'Số liệu nổi bật',
              type: 'array',
              maxRows: 6,
              fields: [
                { name: 'value', label: 'Giá trị', type: 'text', required: true },
                { name: 'label', label: 'Nhãn', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Dự án tiêu biểu',
          fields: [
            {
              name: 'featuredProjects',
              label: 'Dự án tiêu biểu',
              type: 'array',
              fields: [
                {
                  name: 'project',
                  label: 'Dự án',
                  type: 'relationship',
                  relationTo: 'projects',
                  required: true,
                },
                { name: 'displayName', label: 'Tên hiển thị', type: 'text' },
                { name: 'image', label: 'Ảnh thay thế', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
        {
          label: 'Đối tác',
          fields: [
            {
              name: 'partners',
              label: 'Đối tác / Khách hàng',
              type: 'array',
              fields: [
                { name: 'name', label: 'Tên', type: 'text', required: true },
                { name: 'logo', label: 'Logo', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
