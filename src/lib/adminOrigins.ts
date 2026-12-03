/**
 * Các địa chỉ được phép gửi thao tác admin (đăng xuất, lưu...).
 * Website mở được cả khi có và không có "www", nên phải nhận cả hai.
 */
export function adminOrigins(serverURL: string | undefined): string[] {
  if (!serverURL) return []
  let url: URL
  try {
    url = new URL(serverURL)
  } catch {
    return []
  }
  const bare = url.host.replace(/^www\./, '')
  const isDomain = /[a-z]/i.test(url.hostname) && bare.includes('.')
  return isDomain ? [`${url.protocol}//${bare}`, `${url.protocol}//www.${bare}`] : [url.origin]
}
