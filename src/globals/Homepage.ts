import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '../access'
import { revalidateGlobal } from '../lib/revalidate'

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Trang chủ',
  admin: { group: 'Cấu hình trang' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal] },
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
}
