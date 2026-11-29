import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { vi } from '@payloadcms/translations/languages/vi'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { ApplicationFiles } from './collections/ApplicationFiles'
import { Jobs } from './collections/Jobs'
import { Media } from './collections/Media'
import { News } from './collections/News'
import { Projects } from './collections/Projects'
import { Services } from './collections/Services'
import { Submissions } from './collections/Submissions'
import { Users } from './collections/Users'
import { About } from './globals/About'
import { Company } from './globals/Company'
import { Homepage } from './globals/Homepage'
import { Recruitment } from './globals/Recruitment'
import { migrations } from './migrations'

/** Gửi mail qua SMTP khi đã cấu hình; nếu không, Payload chỉ ghi email ra log (form vẫn lưu bình thường). */
const email = process.env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: process.env.MAIL_FROM || process.env.SMTP_USER || 'no-reply@btdecom.vn',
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
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' – BT DECOM CMS' },
  },
  collections: [Users, Media, Projects, News, Services, Jobs, Submissions, ApplicationFiles],
  globals: [Company, Homepage, About, Recruitment],
  i18n: { supportedLanguages: { vi, en }, fallbackLanguage: 'vi' },
  editor: lexicalEditor(),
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
