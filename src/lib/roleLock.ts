/**
 * Tài khoản được khóa: ROLE_LOCKED_USER_IDS=2 (nhiều tài khoản thì cách nhau bằng dấu phẩy).
 * Không ai đổi được vai trò hay xóa; chỉ chính chủ sửa được tên, email, mật khẩu.
 */
export function lockedUserIds(ids = process.env.ROLE_LOCKED_USER_IDS): string[] {
  return (ids ?? '').split(',').map((s) => s.trim()).filter(Boolean)
}

export function isRoleLocked(id: unknown, ids = process.env.ROLE_LOCKED_USER_IDS): boolean {
  if (typeof id !== 'string' && typeof id !== 'number') return false
  return lockedUserIds(ids).includes(String(id))
}
