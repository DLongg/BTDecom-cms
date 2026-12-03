/** Phần tính toán của nhật ký; không phụ thuộc Payload để dễ kiểm thử. */
export type AuditAction = 'create' | 'update' | 'publish' | 'unpublish' | 'trash' | 'restore' | 'delete' | 'export'

type Doc = Record<string, unknown>

/** Không ghi tên các trường hệ thống và trường bảo mật. */
const IGNORED = new Set([
  'id', 'updatedAt', 'createdAt', 'deletedAt', '_status', 'globalType', 'collection',
  'password', 'hash', 'salt', 'sessions', 'loginAttempts', 'lockUntil',
  'resetPasswordToken', 'resetPasswordExpiration', 'apiKey', 'apiKeyIndex',
])

/** Quan hệ đã nạp đầy đủ và quan hệ chỉ có id được coi là giống nhau. */
const simplify = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(simplify)
  if (!value || typeof value !== 'object') return value ?? null
  const obj = value as Doc
  if ('id' in obj && 'createdAt' in obj && 'updatedAt' in obj) return obj.id
  return Object.fromEntries(Object.keys(obj).sort().map((k) => [k, simplify(obj[k])]))
}

/** Tên các trường bị đổi (không kèm nội dung). */
export function changedFields(before: Doc = {}, after: Doc = {}): string[] {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((key) => !IGNORED.has(key) && JSON.stringify(simplify(before[key])) !== JSON.stringify(simplify(after[key])))
    .sort()
}

export function auditAction(operation: string, before: Doc = {}, after: Doc = {}): AuditAction {
  if (operation === 'create') return 'create'
  if (!before.deletedAt && after.deletedAt) return 'trash'
  if (before.deletedAt && !after.deletedAt) return 'restore'
  if (before._status !== 'published' && after._status === 'published') return 'publish'
  if (before._status === 'published' && after._status === 'draft') return 'unpublish'
  return 'update'
}
