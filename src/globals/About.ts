import type { Field, GlobalConfig } from 'payload'

import { anyone, can, canField } from '../access'
import { auditGlobal } from '../lib/audit'
import { revalidateGlobal } from '../lib/revalidate'

const roleList = (name: string, label: string): Field => ({
  name,
  label,
  type: 'array',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', label: 'Vị trí', type: 'text', required: true },
        { name: 'count', label: 'Số lượng', type: 'number', required: true },
        { name: 'note', label: 'Ghi chú', type: 'text' },
      ],
    },
  ],
})

export const About: GlobalConfig = {
  slug: 'about',
  label: 'Giới thiệu',
  admin: { group: 'Cấu hình trang' },
  access: { read: anyone, update: can('about', 'update') },
  hooks: { afterChange: [auditGlobal, revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Số liệu & Lịch sử',
          fields: [
            {
              name: 'stats',
              label: 'Số liệu nổi bật',
              type: 'array',
              admin: { description: 'Cũng dùng cho mục số liệu trên trang chủ (nhân sự, đội xây lắp).' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', label: 'Giá trị', type: 'text', required: true },
                    { name: 'label', label: 'Nhãn', type: 'text', required: true },
                    {
                      name: 'iconName',
                      label: 'Icon',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'Đồng hồ (năm kinh nghiệm)', value: 'Clock' },
                        { label: 'Người (nhân sự)', value: 'Users' },
                        { label: 'Cờ lê (thiết bị)', value: 'Wrench' },
                        { label: 'Lớp (đội thi công)', value: 'Layers' },
                      ],
                    },
                  ],
                },
                { name: 'description', label: 'Mô tả', type: 'text' },
              ],
            },
            {
              name: 'milestones',
              label: 'Cột mốc phát triển',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'year', label: 'Năm', type: 'text', required: true },
                    { name: 'title', label: 'Tiêu đề', type: 'text', required: true },
                  ],
                },
                { name: 'description', label: 'Mô tả', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Pháp lý & Ngân hàng',
          fields: [
            {
              name: 'legal',
              label: 'Thông tin pháp lý',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', label: 'Nhãn', type: 'text', required: true },
                    { name: 'value', label: 'Giá trị', type: 'text', required: true },
                    {
                      name: 'iconName',
                      label: 'Icon',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'Lịch', value: 'Calendar' },
                        { label: 'Địa điểm', value: 'MapPin' },
                        { label: 'Người đại diện', value: 'UserCheck' },
                        { label: 'Hồ sơ', value: 'FileCheck' },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              name: 'bankAccounts',
              label: 'Tài khoản ngân hàng',
              access: { update: canField('bankAccounts', 'update') },
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'bank', label: 'Tên ngắn', type: 'text', required: true },
                    { name: 'shortName', label: 'Tên đầy đủ', type: 'text' },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'branch', label: 'Chi nhánh', type: 'text' },
                    { name: 'accountNumber', label: 'Số tài khoản', type: 'text', required: true },
                    { name: 'color', label: 'Màu thương hiệu', type: 'text', admin: { description: 'Mã hex, VD: #005B38' } },
                  ],
                },
                { name: 'logo', label: 'Logo', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
        {
          label: 'Nhân lực',
          fields: [
            {
              name: 'workforceOverview',
              label: 'Tổng quan nhân lực',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'count', label: 'Số lượng', type: 'text', required: true },
                    { name: 'label', label: 'Nhãn', type: 'text', required: true },
                    { name: 'sub', label: 'Mô tả phụ', type: 'text' },
                  ],
                },
              ],
            },
            roleList('workforceSpecialists', 'Cán bộ chuyên môn'),
            roleList('workforceTechnicalWorkers', 'Công nhân kỹ thuật'),
          ],
        },
        {
          label: 'Google (SEO)',
          fields: [
            { name: 'metaTitle', label: 'Tiêu đề trên Google', type: 'text', maxLength: 120, admin: { description: 'Nên dưới 60 ký tự. Để trống: dùng tiêu đề mặc định.' } },
            { name: 'metaDescription', label: 'Mô tả trên Google', type: 'textarea', maxLength: 320, admin: { description: 'Nên dưới 160 ký tự. Để trống: dùng mô tả mặc định.' } },
          ],
        },
        {
          label: 'Thiết bị',
          fields: [
            {
              name: 'featuredEquipment',
              label: 'Thiết bị tiêu biểu',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', label: 'Tên', type: 'text', required: true },
                    { name: 'category', label: 'Nhóm', type: 'text' },
                  ],
                },
                { name: 'specs', label: 'Thông số', type: 'text' },
                {
                  name: 'image',
                  label: 'Ảnh',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { description: 'Để trống: hiển thị icon kèm công suất lấy từ ô Thông số.' },
                },
              ],
            },
            {
              name: 'equipmentInventory',
              label: 'Bảng kê thiết bị đầy đủ',
              type: 'array',
              fields: [
                { name: 'title', label: 'Nhóm thiết bị', type: 'text', required: true },
                {
                  name: 'items',
                  label: 'Thiết bị',
                  type: 'array',
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'name', label: 'Tên', type: 'text', required: true },
                        { name: 'qty', label: 'SL', type: 'text' },
                        { name: 'power', label: 'Công suất', type: 'text' },
                      ],
                    },
                    {
                      type: 'row',
                      fields: [
                        { name: 'model', label: 'Nước SX / Model', type: 'text' },
                        { name: 'location', label: 'Vị trí', type: 'text' },
                        { name: 'ready', label: 'Sẵn sàng', type: 'text' },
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
