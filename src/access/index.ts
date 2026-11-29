import type { Access } from 'payload'

/** Chỉ người đã đăng nhập admin. */
export const authenticated: Access = ({ req: { user } }) => Boolean(user)

/** Ai cũng đọc được. */
export const anyone: Access = () => true

/**
 * Public chỉ thấy bản đã xuất bản (dùng cho collection bật drafts);
 * admin đăng nhập thấy tất cả.
 */
export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}
