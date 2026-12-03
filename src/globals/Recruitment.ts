import type { GlobalConfig } from 'payload'

import { anyone, can } from '../access'
import { auditGlobal } from '../lib/audit'
import { revalidateGlobal } from '../lib/revalidate'

/** Nội dung cố định của trang /tuyen-dung (danh sách vị trí nằm ở collection "Tuyển dụng"). */
export const Recruitment: GlobalConfig = {
  slug: 'recruitment',
  label: 'Trang tuyển dụng',
  admin: { group: 'Cấu hình trang' },
  access: { read: anyone, update: can('recruitment', 'update') },
  hooks: { afterChange: [auditGlobal, revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Cam kết',
          fields: [
            {
              name: 'commitments',
              label: 'Cam kết (dải dưới phần đầu trang)',
              type: 'array',
              maxRows: 4,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'title', label: 'Tiêu đề', type: 'text', required: true },
                    { name: 'tag', label: 'Nhãn ngắn', type: 'text' },
                  ],
                },
                { name: 'description', label: 'Mô tả', type: 'textarea', required: true },
              ],
            },
          ],
        },
        {
          label: 'Quyền lợi',
          fields: [
            {
              name: 'benefits',
              label: 'Quyền lợi',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'title', label: 'Tiêu đề', type: 'text', required: true },
                    {
                      name: 'iconName',
                      label: 'Icon',
                      type: 'select',
                      required: true,
                      defaultValue: 'CheckCircle2',
                      options: [
                        { label: 'Ví tiền (lương)', value: 'Wallet' },
                        { label: 'Biểu đồ tăng (tăng lương)', value: 'TrendingUp' },
                        { label: 'Cặp (việc làm)', value: 'Briefcase' },
                        { label: 'Khiên (bảo hiểm)', value: 'ShieldCheck' },
                        { label: 'Người (môi trường)', value: 'Users' },
                        { label: 'Mũ tốt nghiệp (đào tạo)', value: 'GraduationCap' },
                        { label: 'Dấu tích', value: 'CheckCircle2' },
                      ],
                    },
                  ],
                },
                { name: 'description', label: 'Mô tả', type: 'textarea', required: true },
              ],
            },
          ],
        },
        {
          label: 'Báo chí',
          fields: [
            {
              name: 'press',
              label: 'Bài báo đưa tin',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'newspaper', label: 'Tên báo', type: 'text', required: true },
                    { name: 'publishedAt', label: 'Thời gian đăng', type: 'text', admin: { description: 'VD: 30/12/2023 14:00' } },
                  ],
                },
                { name: 'title', label: 'Tiêu đề bài', type: 'text', required: true },
                { name: 'author', label: 'Tác giả', type: 'text' },
                { name: 'excerpt', label: 'Trích đoạn', type: 'textarea', required: true },
                { name: 'originalUrl', label: 'Link bài gốc', type: 'text', required: true },
                { name: 'image', label: 'Ảnh', type: 'upload', relationTo: 'media', required: true },
              ],
            },
          ],
        },
        {
          label: 'Thư viện ảnh',
          fields: [
            {
              name: 'gallery',
              label: 'Ảnh đội ngũ và công trường',
              type: 'array',
              admin: { description: 'Mô tả ảnh (alt) lấy từ ảnh trong Thư viện media.' },
              fields: [
                { name: 'image', label: 'Ảnh', type: 'upload', relationTo: 'media', required: true },
                {
                  type: 'row',
                  fields: [
                    { name: 'caption', label: 'Chú thích', type: 'text' },
                    {
                      name: 'orientation',
                      label: 'Khung ảnh',
                      type: 'select',
                      required: true,
                      defaultValue: 'landscape',
                      options: [
                        { label: 'Ngang (4:3)', value: 'landscape' },
                        { label: 'Dọc (3:4)', value: 'portrait' },
                      ],
                    },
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
