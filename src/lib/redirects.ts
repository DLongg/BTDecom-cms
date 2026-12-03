/** Quy tắc chuyển hướng link cũ. Không phụ thuộc Next hay Payload để dễ kiểm thử. */
export type RedirectRule = { from: string; to: string }

const RESERVED = ['/admin', '/api', '/next', '/_next']
const MAX_STEPS = 10

/** Chuẩn hóa đường dẫn trong website; null nếu không hợp lệ (link ra ngoài, có ?, #, khoảng trắng...). */
export function normalizePath(value: unknown): string | null {
  if (typeof value !== 'string') return null
  let path = value.trim()
  try {
    path = decodeURI(path)
  } catch {
    return null
  }
  if (!path.startsWith('/') || path.startsWith('//') || /[\\?#\s\u0000-\u001f\u007f]/.test(path)) return null
  if (path.split('/').some((part) => part === '.' || part === '..')) return null
  path = path.replace(/\/{2,}/g, '/')
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

/** Đi theo các chuyển hướng tới trang cuối; null nếu không có hoặc bị lặp vòng. */
export function resolveRedirect(rules: RedirectRule[], path: string): string | null {
  const map = new Map(rules.map((r) => [r.from, r.to]))
  const seen = new Set([path])
  let current = path
  for (let i = 0; i < MAX_STEPS; i++) {
    const next = map.get(current)
    if (next === undefined) return current === path ? null : current
    if (seen.has(next)) return null
    seen.add(next)
    current = next
  }
  return null
}

/** true nếu hợp lệ, hoặc câu báo lỗi. `others` là các chuyển hướng khác đang có. */
export function validateRedirect(rule: RedirectRule, others: RedirectRule[]): string | true {
  const from = normalizePath(rule.from)
  const to = normalizePath(rule.to)
  if (!from || from === '/') return 'Link cũ phải là đường dẫn trong website, VD: /news/bai-cu'
  if (RESERVED.some((p) => from === p || from.startsWith(p + '/'))) return 'Không thể chuyển hướng đường dẫn của hệ thống.'
  if (!to) return 'Link mới phải là đường dẫn trong website, VD: /news/bai-moi'
  if (RESERVED.some((p) => to === p || to.startsWith(p + '/'))) return 'Không thể chuyển hướng tới đường dẫn của hệ thống.'
  if (from === to) return 'Link cũ và link mới không được giống nhau.'
  const rules = [...others.filter((r) => r.from !== from), { from, to }]
  if (resolveRedirect(rules, from) === null) return 'Chuyển hướng này tạo thành vòng lặp hoặc chuỗi quá dài.'
  return true
}
