import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vi } from '@payloadcms/translations/languages/vi'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { isAdmin } from './access'
import { ApplicationFiles } from './collections/ApplicationFiles'
import { AuditLogs } from './collections/AuditLogs'
import { Jobs } from './collections/Jobs'
import { Media } from './collections/Media'
import { News } from './collections/News'
import { Projects } from './collections/Projects'
import { Services } from './collections/Services'
import { Submissions } from './collections/Submissions'
import { Redirects } from './collections/Redirects'
import { Users } from './collections/Users'
import { About } from './globals/About'
import { Company } from './globals/Company'
import { Homepage } from './globals/Homepage'
import { Permissions } from './globals/Permissions'
import { Recruitment } from './globals/Recruitment'
import { adminOrigins } from './lib/adminOrigins'
import { migrations } from './migrations'

/** Gửi mail qua SMTP khi đã cấu hình; nếu không, Payload chỉ ghi email ra log (form vẫn lưu bình thường). */
const email = process.env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: process.env.MAIL_FROM || process.env.SMTP_USER || 'no-reply@btdecom.xyz',
      defaultFromName: 'Website BT DECOM',
      transportOptions: {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      },
    })
  : undefined

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  csrf: adminOrigins(process.env.NEXT_PUBLIC_SERVER_URL),
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' – BT DECOM CMS' },
    components: {
      graphics: { Logo: '/components/admin/Brand#Logo', Icon: '/components/admin/Brand#Icon' },
      views: { dashboard: { Component: '/components/admin/Dashboard#Dashboard' } },
    },
  },
  // Thứ tự này cũng là thứ tự trên menu admin: việc hằng ngày trước, hệ thống sau.
  collections: [Submissions, ApplicationFiles, Projects, News, Services, Jobs, Media, Users, Redirects, AuditLogs],
  globals: [Company, Homepage, About, Recruitment, Permissions],
  i18n: { supportedLanguages: { vi }, fallbackLanguage: 'vi' },
  editor: lexicalEditor(),
  // Mỗi phút chạy các lịch đăng đã đến giờ.
  jobs: {
    access: {
      run: ({ req }) => isAdmin(req.user),
      queue: ({ req }) => isAdmin(req.user),
      cancel: ({ req }) => isAdmin(req.user),
    },
    autoRun: [{ cron: '* * * * *', limit: 20 }],
  },
  email,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Dev: tự đồng bộ schema (push). Production: chỉ dùng migration trong src/migrations.
    // Đổi schema xong -> chạy `npm run migrate:create` và commit file migration.
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
    // Production: tự chạy các migration chưa áp dụng khi server khởi động.
    prodMigrations: migrations,
  }),
  sharp,
})
