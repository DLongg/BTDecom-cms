import config from '@payload-config'
import { revalidatePath, revalidateTag } from 'next/cache'
import { getPayload } from 'payload'

import { CMS_TAG } from '@/lib/cms/cache'
import { isAdmin } from '@/access'
import { seed } from '@/seed'

export const maxDuration = 300

/**
 * POST /next/seed — nạp dữ liệu cũ vào Payload (chỉ vào collection/global đang trống).
 * Cho phép khi: người dùng vai trò Quản trị đã đăng nhập, HOẶC gửi header `x-seed-secret` = PAYLOAD_SECRET.
 */
export async function POST(request: Request): Promise<Response> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  const secret = process.env.PAYLOAD_SECRET
  const viaSecret = Boolean(secret) && request.headers.get('x-seed-secret') === secret

  if (!isAdmin(user) && !viaSecret) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const log = await seed({ payload })
    revalidateTag(CMS_TAG, { expire: 0 })
    revalidatePath('/', 'layout')
    return Response.json({ ok: true, log })
  } catch (err) {
    payload.logger.error({ err, msg: 'Seed thất bại' })
    return Response.json({ ok: false, error: (err as Error).message }, { status: 500 })
  }
}
