import type { PayloadHandler } from 'payload'

import { can } from '../access'
import { writeAudit } from './audit'
import { encodeForExcel, toTable } from './exportTable'

const dateTime = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' })

/** GET /api/submissions/export — cần quyền Xem hộp thư. Không kèm CV. */
export const exportSubmissions: PayloadHandler = async (req) => {
  if (!(await can('submissions', 'read')({ req }))) {
    return Response.json({ error: 'Bạn không có quyền tải danh sách này.' }, { status: 403 })
  }
  const { docs } = await req.payload.find({
    collection: 'submissions',
    depth: 1,
    limit: 0,
    pagination: false,
    sort: '-createdAt',
    overrideAccess: false,
    user: req.user,
    req,
  })
  const header = ['Ngày gửi', 'Loại', 'Họ tên', 'Điện thoại', 'Email', 'Dịch vụ', 'Vị trí ứng tuyển', 'Nội dung', 'Gửi từ trang', 'Đã xử lý', 'Ghi chú nội bộ']
  const rows = docs.map((d) => [
    dateTime.format(new Date(d.createdAt)),
    d.type === 'application' ? 'Ứng tuyển' : 'Liên hệ / Báo giá',
    d.name,
    d.phone,
    d.email,
    d.service,
    d.job && typeof d.job === 'object' ? d.job.title : '',
    d.message,
    d.sourcePage,
    d.handled ? 'Có' : 'Chưa',
    d.internalNote,
  ])
  await writeAudit(req, { action: 'export', target: 'Liên hệ & Hồ sơ', title: `${docs.length} dòng` })
  return new Response(encodeForExcel(toTable([header, ...rows])), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-16le',
      'Content-Disposition': `attachment; filename="lien-he-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
