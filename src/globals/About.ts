import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '../access'

export const About: GlobalConfig = {
  slug: 'about',
  label: 'Giới thiệu',
  admin: { group: 'Cấu hình trang' },
  access: { read: anyone, update: authenticated },
  versions: { drafts: true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Giới thiệu chung',
          fields: [
            { name: 'heading', label: 'Tiêu đề', type: 'text' },
            { name: 'intro', label: 'Giới thiệu', type: 'richText' },
            { name: 'image', label: 'Ảnh', type: 'upload', relationTo: 'media' },
            {
              name: 'stats',
              label: 'Số liệu',
              type: 'array',
              fields: [
                { name: 'value', label: 'Giá trị', type: 'text', required: true },
                { name: 'label', label: 'Nhãn', type: 'text', required: true },
                { name: 'description', label: 'Mô tả', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Lịch sử',
          fields: [
            {
              name: 'milestones',
              label: 'Cột mốc',
              type: 'array',
              fields: [
                { name: 'year', label: 'Năm', type: 'text', required: true },
                { name: 'title', label: 'Tiêu đề', type: 'text', required: true },
                { name: 'description', label: 'Mô tả', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Pháp lý',
          fields: [
            {
              name: 'legal',
              label: 'Thông tin pháp lý',
              type: 'array',
              fields: [
                { name: 'label', label: 'Nhãn', type: 'text', required: true },
                { name: 'value', label: 'Giá trị', type: 'text', required: true },
              ],
            },
            {
              name: 'bankAccounts',
              label: 'Tài khoản ngân hàng',
              type: 'array',
              fields: [
                { name: 'bank', label: 'Ngân hàng', type: 'text', required: true },
                { name: 'branch', label: 'Chi nhánh', type: 'text' },
                { name: 'accountNumber', label: 'Số tài khoản', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Nhân lực & Thiết bị',
          fields: [
            {
              name: 'workforce',
              label: 'Nhân lực',
              type: 'array',
              fields: [
                { name: 'name', label: 'Vị trí', type: 'text', required: true },
                { name: 'count', label: 'Số lượng', type: 'number', required: true },
                { name: 'note', label: 'Ghi chú', type: 'text' },
              ],
            },
            {
              name: 'equipment',
              label: 'Thiết bị tiêu biểu',
              type: 'array',
              fields: [
                { name: 'name', label: 'Tên', type: 'text', required: true },
                { name: 'specs', label: 'Thông số', type: 'text' },
                { name: 'category', label: 'Nhóm', type: 'text' },
                { name: 'image', label: 'Ảnh', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
