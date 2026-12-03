/**
 * IP do reverse proxy của mình ghi (địa chỉ cuối của X-Forwarded-For).
 * Các địa chỉ đứng trước do người gửi tự khai được nên không dùng.
 * Có thêm lớp proxy (VD Cloudflare) thì đặt TRUSTED_PROXY_COUNT bằng số lớp.
 */
export function pickClientIp(forwardedFor: string | null | undefined, proxyCount?: string): string {
  const chain = (forwardedFor ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  const hops = Math.max(1, Math.floor(Number(proxyCount)) || 1)
  return chain[chain.length - hops] ?? 'unknown'
}
