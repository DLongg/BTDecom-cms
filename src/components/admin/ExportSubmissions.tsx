import { Download } from 'lucide-react'

/** Nút tải danh sách, đặt trên bảng Liên hệ & Hồ sơ. */
export function ExportSubmissions() {
  return (
    <p className="bt-export">
      <a className="bt-btn" href="/api/submissions/export" download>
        <Download size={16} aria-hidden="true" /> Tải danh sách (Excel)
      </a>
    </p>
  )
}
