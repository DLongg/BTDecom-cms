import type { CollectionAfterChangeHook } from 'payload'

const escapeHtml = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

type SubmissionDoc = {
  id: number | string
  type: 'contact' | 'application'
  name: string
  phone: string
  email?: string | null
  service?: string | null
  job?: number | { id: number; title?: string } | null
  message?: string | null
  attachment?: number | { id: number } | null
}

/**
 * Gửi email báo có liên hệ / hồ sơ mới tới MAIL_NOTIFY_TO.
 * Không bao giờ làm hỏng việc lưu: lỗi gửi mail chỉ được ghi log (yêu cầu vẫn nằm trong admin).
 */
export const notifyNewSubmission: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create') return doc
  const to = process.env.MAIL_NOTIFY_TO
  if (!to) return doc

  const d = doc as SubmissionDoc
  const isApplication = d.type === 'application'
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
  const adminUrl = `${base}/admin/collections/submissions/${d.id}`

  let jobTitle = ''
  if (d.job) {
    const jobId = typeof d.job === 'object' ? d.job.id : d.job
    const job = await req.payload
      .findByID({ collection: 'jobs', id: jobId, depth: 0, req })
      .catch(() => null)
    jobTitle = job?.title ?? ''
  }

  const rows: [string, unknown][] = [
    ['Họ tên', d.name],
    ['Điện thoại', d.phone],
    ['Email', d.email],
    [isApplication ? 'Vị trí' : 'Dịch vụ', isApplication ? jobTitle : d.service],
    ['Nội dung', d.message],
    ['CV đính kèm', d.attachment ? 'Có (xem trong trang quản trị)' : ''],
  ]
  const subject = isApplication
    ? `[BT DECOM] Hồ sơ ứng tuyển mới: ${d.name}${jobTitle ? ` – ${jobTitle}` : ''}`
    : `[BT DECOM] Yêu cầu liên hệ mới: ${d.name}`

  const html = `
    <h2 style="font-family:sans-serif">${escapeHtml(subject)}</h2>
    <table style="font-family:sans-serif;border-collapse:collapse">
      ${rows
        .filter(([, v]) => v)
        .map(
          ([k, v]) =>
            `<tr><td style="padding:4px 12px 4px 0;color:#555;vertical-align:top">${escapeHtml(k)}</td>` +
            `<td style="padding:4px 0;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
        )
        .join('')}
    </table>
    <p style="font-family:sans-serif"><a href="${escapeHtml(adminUrl)}">Mở trong trang quản trị</a></p>`

  const text = `${subject}\n\n${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')}\n\nQuản trị: ${adminUrl}`

  // Gửi nền: người dùng không phải chờ SMTP; yêu cầu đã được lưu trước khi hook chạy.
  const payload = req.payload
  void Promise.resolve()
    .then(() => payload.sendEmail({ to, subject, html, text, replyTo: d.email || undefined }))
    .catch((err) => payload.logger.error({ err, msg: `Gửi email thông báo submission ${d.id} thất bại` }))
  return doc
}
