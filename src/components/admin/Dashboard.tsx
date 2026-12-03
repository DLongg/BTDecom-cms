import { Gutter, Link } from '@payloadcms/ui'
import { ArrowRight, Briefcase, Building2, ExternalLink, FolderKanban, Home, Inbox, Info, Newspaper, Plus, Users, type LucideIcon } from 'lucide-react'
import type { AdminViewServerProps, CollectionSlug, GlobalSlug, Where } from 'payload'

type Props = Pick<AdminViewServerProps, 'payload' | 'permissions' | 'user'>

const dateTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const UNHANDLED: Where = { handled: { not_equals: true } }

const QUICK: { slug: CollectionSlug; label: string; href: string }[] = [
  { label: 'Thêm dự án', href: '/collections/projects/create', slug: 'projects' },
  { label: 'Viết tin tức', href: '/collections/news/create', slug: 'news' },
  { label: 'Đăng tuyển dụng', href: '/collections/jobs/create', slug: 'jobs' },
  { label: 'Tải ảnh lên', href: '/collections/media/create', slug: 'media' },
]

const SETTINGS: { slug: GlobalSlug; label: string; hint: string; href: string; Icon: LucideIcon }[] = [
  { label: 'Thông tin công ty', hint: 'Hotline, email, địa chỉ, Zalo', href: '/globals/company', slug: 'company', Icon: Building2 },
  { label: 'Trang chủ', hint: 'Hero, dự án tiêu biểu, đối tác', href: '/globals/homepage', slug: 'homepage', Icon: Home },
  { label: 'Giới thiệu', hint: 'Số liệu, pháp lý, nhân lực, thiết bị', href: '/globals/about', slug: 'about', Icon: Info },
  { label: 'Trang tuyển dụng', hint: 'Cam kết, quyền lợi, báo chí, ảnh', href: '/globals/recruitment', slug: 'recruitment', Icon: Users },
]

/** Trang tổng quan: việc cần làm trước, rồi nội dung và cấu hình. */
export async function Dashboard({ payload, permissions, user }: Props) {
  const canCreate = (slug: CollectionSlug) => Boolean(permissions?.collections?.[slug]?.create)
  const canInbox = Boolean(permissions?.collections?.submissions?.read)
  const quick = QUICK.filter((q) => canCreate(q.slug))
  const settings = SETTINGS.filter((s) => Boolean(permissions?.globals?.[s.slug]?.update))
  const admin = payload.config.routes.admin
  const count = async (collection: CollectionSlug, where?: Where) =>
    (await payload.count({ collection, where, overrideAccess: false, user })).totalDocs
  const draft: Where = { _status: { equals: 'draft' } }

  const [inbox, projects, projectDrafts, news, newsDrafts, openJobs, jobDrafts] = await Promise.all([
    canInbox
      ? payload.find({
          collection: 'submissions',
          where: UNHANDLED,
          sort: '-createdAt',
          limit: 5,
          depth: 0,
          overrideAccess: false,
          user,
        })
      : null,
    count('projects'),
    count('projects', draft),
    count('news'),
    count('news', draft),
    count('jobs', { open: { equals: true } }),
    count('jobs', draft),
  ])

  const stats = [
    { label: 'Dự án', value: projects, drafts: projectDrafts, href: '/collections/projects', Icon: FolderKanban },
    { label: 'Tin tức', value: news, drafts: newsDrafts, href: '/collections/news', Icon: Newspaper },
    { label: 'Vị trí đang tuyển', value: openJobs, drafts: jobDrafts, href: '/collections/jobs', Icon: Briefcase },
  ]
  const name = (user as { name?: string | null } | null)?.name?.trim()

  return (
    <Gutter className="bt-dash">
      <header className="bt-dash__head">
        <div>
          <h1>{name ? `Xin chào, ${name}` : 'Xin chào'}</h1>
          {inbox && (
            <p>
              {inbox.totalDocs > 0
                ? `Có ${inbox.totalDocs} yêu cầu từ khách chưa xử lý.`
                : 'Không có yêu cầu nào đang chờ xử lý.'}
            </p>
          )}
        </div>
        <a className="bt-btn" href="/" target="_blank" rel="noopener noreferrer">
          Xem website <ExternalLink size={16} aria-hidden="true" />
        </a>
      </header>

      <nav className="bt-dash__quick" aria-label="Tạo nhanh">
        {quick.map((q) => (
          <Link key={q.href} className="bt-btn bt-btn--primary" href={`${admin}${q.href}`} prefetch={false}>
            <Plus size={16} aria-hidden="true" /> {q.label}
          </Link>
        ))}
      </nav>

      <div className="bt-dash__grid">
        {inbox && (
        <section className="bt-panel" aria-labelledby="bt-inbox">
          <div className="bt-panel__head">
            <h2 id="bt-inbox">Khách cần phản hồi</h2>
            <Link href={`${admin}/collections/submissions`} prefetch={false}>
              Xem hộp thư <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          {inbox.docs.length === 0 ? (
            <p className="bt-empty">
              <Inbox size={20} aria-hidden="true" /> Bạn đã xử lý hết yêu cầu.
            </p>
          ) : (
            <ul className="bt-list">
              {inbox.docs.map((s) => (
                <li key={s.id}>
                  <Link href={`${admin}/collections/submissions/${s.id}`} prefetch={false}>
                    <span className="bt-list__main">
                      <strong>{s.name}</strong>
                      <span>{s.phone}</span>
                    </span>
                    <span className="bt-list__side">
                      <span className={`bt-tag bt-tag--${s.type}`}>{s.type === 'application' ? 'Ứng tuyển' : 'Báo giá'}</span>
                      <time dateTime={s.createdAt}>{dateTime.format(new Date(s.createdAt))}</time>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        )}

        <section className="bt-panel" aria-labelledby="bt-content">
          <div className="bt-panel__head">
            <h2 id="bt-content">Nội dung</h2>
          </div>
          <ul className="bt-list">
            {stats.map(({ label, value, drafts, href, Icon }) => (
              <li key={href}>
                <Link href={`${admin}${href}`} prefetch={false}>
                  <span className="bt-list__label">
                    <Icon size={18} aria-hidden="true" /> {label}
                  </span>
                  <span className="bt-list__side">
                    {drafts > 0 && <span className="bt-tag">{drafts} bản nháp</span>}
                    <strong className="bt-num">{value}</strong>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {settings.length > 0 && (
      <section aria-labelledby="bt-settings">
        <h2 id="bt-settings" className="bt-dash__title">Chỉnh sửa trang</h2>
        <ul className="bt-cards">
          {settings.map(({ label, hint, href, Icon }) => (
            <li key={href}>
              <Link href={`${admin}${href}`} prefetch={false}>
                <Icon size={20} aria-hidden="true" />
                <span>
                  <strong>{label}</strong>
                  <span>{hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      )}
    </Gutter>
  )
}
