/** Bảng quyền của vai trò Biên tập. File này dùng được ở cả server và trình duyệt. */
export type Action = 'read' | 'create' | 'update' | 'delete'

export const ACTIONS: { key: Action; label: string }[] = [
  { key: 'read', label: 'Xem' },
  { key: 'create', label: 'Thêm' },
  { key: 'update', label: 'Sửa' },
  { key: 'delete', label: 'Xóa' },
]

type ResourceDef = { group: string; label: string; defaults: Partial<Record<Action, boolean>> }

const content = { create: true, update: true, delete: false }

/** Chỉ các ô có trong `defaults` là chỉnh được; giá trị là mặc định khi chưa lưu bảng quyền. */
export const RESOURCES = {
  projects: { group: 'Nội dung', label: 'Dự án', defaults: content },
  news: { group: 'Nội dung', label: 'Tin tức', defaults: content },
  services: { group: 'Nội dung', label: 'Dịch vụ', defaults: content },
  jobs: { group: 'Nội dung', label: 'Tuyển dụng', defaults: content },
  media: { group: 'Nội dung', label: 'Thư viện media', defaults: content },
  submissions: { group: 'Hộp thư', label: 'Liên hệ & Hồ sơ', defaults: { read: true, update: true, delete: false } },
  'application-files': { group: 'Hộp thư', label: 'CV ứng viên', defaults: { read: false, delete: false } },
  homepage: { group: 'Cấu hình trang', label: 'Trang chủ', defaults: { update: true } },
  about: { group: 'Cấu hình trang', label: 'Giới thiệu', defaults: { update: true } },
  recruitment: { group: 'Cấu hình trang', label: 'Trang tuyển dụng', defaults: { update: true } },
  company: { group: 'Cấu hình trang', label: 'Thông tin công ty', defaults: { update: false } },
  bankAccounts: { group: 'Cấu hình trang', label: 'Tài khoản ngân hàng', defaults: { update: false } },
} as const satisfies Record<string, ResourceDef>

export type Resource = keyof typeof RESOURCES
export type PermissionTable = Record<Resource, Partial<Record<Action, boolean>>>

export const resourceKeys = Object.keys(RESOURCES) as Resource[]

/** Ghép dữ liệu đã lưu với mặc định; bỏ qua mọi khóa hoặc giá trị lạ. */
export function normalizePermissions(saved: unknown): PermissionTable {
  const source = (saved && typeof saved === 'object' ? saved : {}) as Record<string, Record<string, unknown> | undefined>
  return Object.fromEntries(
    resourceKeys.map((key) => [
      key,
      Object.fromEntries(
        Object.entries(RESOURCES[key].defaults).map(([action, fallback]) => {
          const value = source[key]?.[action]
          return [action, typeof value === 'boolean' ? value : fallback]
        }),
      ),
    ]),
  ) as PermissionTable
}

/** true nếu hợp lệ, hoặc câu báo lỗi. */
export function validatePermissions(value: unknown): string | true {
  if (value === null || value === undefined) return true
  if (typeof value !== 'object' || Array.isArray(value)) return 'Bảng quyền không hợp lệ.'
  for (const [key, row] of Object.entries(value)) {
    if (!Object.hasOwn(RESOURCES, key) || !row || typeof row !== 'object') return 'Bảng quyền có mục không hợp lệ.'
    const allowed = RESOURCES[key as Resource].defaults
    for (const [action, on] of Object.entries(row)) {
      if (!Object.hasOwn(allowed, action) || typeof on !== 'boolean') return 'Bảng quyền có ô không hợp lệ.'
    }
  }
  return true
}
