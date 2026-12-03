/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Phép thử cần database dev: npm run test:cms
 * Mọi thay đổi nằm trong transaction và luôn được hoàn lại. Không chạy trên production.
 */
import { createLocalReq, getAccessResults, getPayload, initTransaction, killTransaction } from 'payload'

if (process.env.NODE_ENV === 'production') throw new Error('Không chạy phép thử trên production.')
process.env.MAIL_NOTIFY_TO = ''
const { default: config } = await import('../src/payload.config')
const payload = await getPayload({ config })

let passed = 0
let failed = 0
const check = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (ok) passed++
  else failed++
  if (!ok) console.log('FAIL', name, JSON.stringify(got))
}
const tx = async (user: any, fn: (req: any) => Promise<void>, name: string) => {
  const req: any = await createLocalReq({ user }, payload)
  await initTransaction(req)
  if (!req.transactionID) throw new Error('Không mở được transaction, dừng để bảo vệ dữ liệu.')
  try {
    await fn(req)
  } catch (e: any) {
    failed++
    console.log('FAIL', name, e?.name, String(e?.message).slice(0, 200), JSON.stringify(e?.data ?? '').slice(0, 300))
  } finally {
    await killTransaction(req)
  }
}
/** Mỗi việc bị cấm chạy trong transaction riêng vì Payload hủy transaction khi báo lỗi. */
const denied = async (name: string, user: any, fn: (req: any) => Promise<unknown>, message?: string) => {
  const req: any = await createLocalReq({ user }, payload)
  await initTransaction(req)
  if (!req.transactionID) throw new Error('Không mở được transaction, dừng để bảo vệ dữ liệu.')
  let result = 'allowed'
  try {
    await fn(req)
  } catch (e: any) {
    result = message && !String(e?.message).includes(message) ? `sai lỗi: ${e?.message}` : 'denied'
  }
  await killTransaction(req)
  check(name, result, 'denied')
}

const editor: any = { id: 999999, collection: 'users', email: 'x@example.test', name: 'Thử', role: 'editor' }
const admin: any = (await payload.find({ collection: 'users', where: { role: { equals: 'admin' } }, limit: 1 })).docs[0]
if (!admin) throw new Error('Cần có một tài khoản Quản trị trong database dev.')
admin.collection = 'users'
const strict = { overrideAccess: false as const }
const counts = async () => {
  const out: Record<string, number> = {}
  for (const c of ['news', 'projects', 'services', 'jobs', 'submissions', 'users', 'redirects', 'audit-logs', 'payload-jobs'] as any[])
    out[c] = (await payload.count({ collection: c, trash: true })).totalDocs
  return out
}
const before = await counts()
const savedPermissions = JSON.stringify((await payload.findGlobal({ slug: 'permissions' })).editor ?? null)

// ---------- Quyền mặc định của Biên tập (không phụ thuộc bảng đang lưu) ----------
const results = async (user: any, perms?: unknown) => {
  let out: any
  await tx(admin, async (req) => {
    const { normalizePermissions } = await import('../src/access/permissions')
    await payload.updateGlobal({ slug: 'permissions', data: { editor: normalizePermissions(perms) as any }, req })
    const userReq: any = await createLocalReq({ user }, payload)
    userReq.transactionID = req.transactionID
    out = await getAccessResults({ req: userReq })
  }, 'access results')
  return out
}
const on = (p: any) => Boolean(p?.permission ?? p)
const a = await results(editor)
const c = a.collections ?? {}
const g = a.globals ?? {}
for (const s of ['projects', 'news', 'services', 'jobs', 'media']) {
  check(`${s} create`, on(c[s]?.create), true)
  check(`${s} update`, on(c[s]?.update), true)
  check(`${s} delete`, on(c[s]?.delete), false)
}
check('inbox read', on(c.submissions?.read), true)
check('inbox delete', on(c.submissions?.delete), false)
check('cv read', on(c['application-files']?.read), false)
for (const s of ['users', 'redirects', 'audit-logs']) {
  check(`${s} create`, on(c[s]?.create), false)
  check(`${s} delete`, on(c[s]?.delete), false)
}
check('redirects read', on(c.redirects?.read), false)
check('audit read', on(c['audit-logs']?.read), false)
check('homepage update', on(g.homepage?.update), true)
check('company update', on(g.company?.update), false)
check('permissions read', on(g.permissions?.read), false)
check('permissions update', on(g.permissions?.update), false)
check('role field', on(c.users?.fields?.role?.update), false)
check('bank accounts', on(g.about?.fields?.bankAccounts?.update), false)
const b = await results(admin)
check('admin permissions', on(b.globals?.permissions?.update), true)
check('admin delete', on(b.collections?.projects?.delete), true)
for (const s of ['update', 'delete', 'create']) check(`admin audit ${s}`, on(b.collections?.['audit-logs']?.[s]), false)
const none = await results(null)
check('guest inbox', on(none.collections?.submissions?.read), false)
check('guest create', on(none.collections?.news?.create), false)

await denied('editor edits permissions', editor, (req) => payload.updateGlobal({ slug: 'permissions', data: {}, req, ...strict }))
await denied('editor creates admin', editor, (req) => payload.create({ collection: 'users', data: { email: 'zz@example.test', password: 'x', role: 'admin' } as any, req, ...strict }))
await denied('editor reads cv', editor, async (req) => {
  await payload.updateGlobal({ slug: 'permissions', data: { editor: {} }, req })
  await payload.find({ collection: 'application-files', req, ...strict })
})
await denied('editor adds redirect', editor, (req) => payload.create({ collection: 'redirects', data: { from: '/zz1', to: '/zz2' }, req, ...strict }))
await denied('admin external redirect', admin, (req) => payload.create({ collection: 'redirects', data: { from: '/zz1', to: 'https://evil.test' }, req, ...strict }), 'Link mới')
await denied('admin writes audit', admin, (req) => payload.create({ collection: 'audit-logs', data: { action: 'create', target: 'x' }, req, ...strict }))
await denied('demote last admin', admin, async (req) => {
  await payload.update({ collection: 'users', where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: admin.id } }] }, data: { role: 'editor' }, req })
  await payload.update({ collection: 'users', id: admin.id, data: { role: 'editor' }, req, ...strict })
}, 'ít nhất một')

// ---------- Thùng rác ----------
const now = () => new Date().toISOString()
const news: any = (await payload.find({ collection: 'news', where: { _status: { equals: 'published' } }, limit: 1, depth: 0 })).docs[0]
const guestFind = async (req: any, collection: any, id: any) => {
  const guest: any = await createLocalReq({}, payload)
  guest.transactionID = req.transactionID
  return (await payload.find({ collection, where: { id: { equals: id } }, trash: true, req: guest, ...strict })).totalDocs
}
await denied('editor without delete cannot trash', editor, async (req) => {
  await payload.updateGlobal({ slug: 'permissions', data: { editor: { news: { delete: false } } }, req })
  await payload.update({ collection: 'news', id: news.id, data: { deletedAt: now() } as any, req, ...strict })
})
await tx(editor, async (req) => {
  await payload.updateGlobal({ slug: 'permissions', data: { editor: { news: { delete: true } } }, req })
  const fresh: any = await createLocalReq({ user: editor }, payload)
  fresh.transactionID = req.transactionID
  check('guest sees live', await guestFind(req, 'news', news.id), 1)
  await payload.update({ collection: 'news', id: news.id, data: { deletedAt: now() } as any, req: fresh, ...strict })
  check('trashed: guest cannot see', await guestFind(req, 'news', news.id), 0)
  check('trashed: hidden from lists', (await payload.find({ collection: 'news', where: { id: { equals: news.id } }, req })).totalDocs, 0)
  const log: any = (await payload.find({ collection: 'audit-logs', sort: '-id', limit: 1, req })).docs[0]
  check('trash logged', [log?.action, log?.target, log?.docId], ['trash', 'Tin tức', String(news.id)])
  await payload.update({ collection: 'news', id: news.id, data: { deletedAt: null, _status: 'published' } as any, trash: true, req: fresh, ...strict })
  check('restored', await guestFind(req, 'news', news.id), 1)
}, 'trash and restore')
await denied('editor with delete cannot delete for good', editor, async (req) => {
  await payload.updateGlobal({ slug: 'permissions', data: { editor: { news: { delete: true } } }, req })
  // Bỏ vào thùng rác phải được; nếu bước này lỗi thì phép thử báo sai lỗi.
  await payload.update({ collection: 'news', id: news.id, data: { deletedAt: now() } as any, req, ...strict }).catch((e) => { throw new Error(`trash: ${e.message}`) })
  await payload.delete({ collection: 'news', id: news.id, trash: true, req, ...strict }).catch((e) => { throw new Error(`delete: ${e.name}`) })
}, 'delete: Forbidden')
await tx(admin, async (req) => {
  const sv: any = (await payload.find({ collection: 'services', limit: 1, depth: 0, req })).docs[0]
  await payload.update({ collection: 'services', id: sv.id, data: { deletedAt: now() } as any, req, ...strict })
  check('trashed service: guest cannot see', await guestFind(req, 'services', sv.id), 0)
  const featured: any = (await payload.findGlobal({ slug: 'homepage', depth: 0, req })).featuredProjects?.[0]
  if (featured) {
    await payload.update({ collection: 'projects', id: featured.project, data: { deletedAt: now() } as any, req, ...strict })
    const home: any = await payload.findGlobal({ slug: 'homepage', depth: 1, req })
    const ref = home.featuredProjects[0].project
    check('trashed featured project not loaded', ref === null || typeof ref !== 'object', true)
  }
}, 'trash service and featured project')

// ---------- Chuyển hướng tự động ----------
const rules = async (req: any) => (await payload.find({ collection: 'redirects', limit: 0, pagination: false, sort: 'from', req })).docs.map((d: any) => `${d.from}>${d.to}`)
await tx(admin, async (req) => {
  await payload.delete({ collection: 'redirects', where: { id: { exists: true } }, req })
  const s0 = news.slug
  const set = (slug: string, draft = false) =>
    payload.update({ collection: 'news', id: news.id, data: { slug, _status: draft ? 'draft' : 'published' }, draft, req, ...strict })
  await set('zz-nhap', true)
  check('draft adds nothing', await rules(req), [])
  await set('zz-a')
  check('publish adds old link', await rules(req), [`/news/${s0}>/news/zz-a`])
  await set('zz-b')
  check('chain flattened', await rules(req), [`/news/${s0}>/news/zz-b`, '/news/zz-a>/news/zz-b'].sort())
  await set('zz-c', true)
  await set('zz-c')
  check('draft then publish', (await rules(req)).includes('/news/zz-b>/news/zz-c'), true)
  await set(s0)
  check('rename back: no loop', (await rules(req)).some((x) => x.startsWith(`/news/${s0}>`)), false)
  for (const [collection, base, slug] of [['services', '/services', 'zz-dv'], ['projects', '/projects', 'zz-da']] as any[]) {
    const doc: any = (await payload.find({ collection, limit: 1, depth: 0, ...(collection === 'projects' ? { where: { _status: { equals: 'published' } } } : {}), req })).docs[0]
    await payload.update({ collection, id: doc.id, data: { slug } as any, req, ...strict })
    check(`${collection} redirect`, (await rules(req)).includes(`${base}/${doc.slug}>${base}/${slug}`), true)
  }
}, 'redirects')

// ---------- Nhật ký và tải danh sách ----------
await tx(admin, async (req) => {
  const s: any = await payload.create({ collection: 'submissions', data: { type: 'contact', name: 'Nguyễn Bí Mật', phone: '+84900000000', message: '=HYPERLINK("x")' }, req })
  await payload.update({ collection: 'submissions', id: s.id, data: { handled: true }, req, ...strict })
  const log: any = (await payload.find({ collection: 'audit-logs', sort: '-id', limit: 1, req })).docs[0]
  check('inbox log has no personal data', [log?.title, log?.fields, JSON.stringify(log).includes('Bí Mật')], [`#${s.id}`, 'handled', false])
  await payload.updateGlobal({ slug: 'company', data: { shortName: 'ZZ' }, req, ...strict })
  const glog: any = (await payload.find({ collection: 'audit-logs', sort: '-id', limit: 1, req })).docs[0]
  check('global log', [glog?.target, glog?.fields, glog?.userId], ['Thông tin công ty', 'shortName', String(admin.id)])
  const { exportSubmissions } = await import('../src/lib/exportSubmissions')
  const res = await exportSubmissions(req)
  const text = new TextDecoder('utf-16le').decode(await res.arrayBuffer())
  check('export ok', [res.status, text.includes('Nguyễn Bí Mật'), text.includes(`"'+84900000000"`), text.includes(`"'=HYPERLINK(""x"")"`)], [200, true, true, true])
  check('export logged', ((await payload.find({ collection: 'audit-logs', sort: '-id', limit: 1, req })).docs[0] as any)?.action, 'export')
}, 'audit and export')
await tx(null, async (req) => {
  const { exportSubmissions } = await import('../src/lib/exportSubmissions')
  check('guest export blocked', (await exportSubmissions(req)).status, 403)
}, 'guest export')
await tx(editor, async (req) => {
  await payload.updateGlobal({ slug: 'permissions', data: { editor: { submissions: { read: false } } }, req })
  const fresh: any = await createLocalReq({ user: editor }, payload)
  fresh.transactionID = req.transactionID
  const { exportSubmissions } = await import('../src/lib/exportSubmissions')
  check('editor without read cannot export', (await exportSubmissions(fresh)).status, 403)
}, 'editor export')
await tx(null, async (req) => {
  const n = (await payload.count({ collection: 'audit-logs', req })).totalDocs
  await payload.create({ collection: 'submissions', data: { type: 'contact', name: 'x', phone: '0900000000' }, req })
  check('website form is not logged', (await payload.count({ collection: 'audit-logs', req })).totalDocs, n)
}, 'no log without user')

check('database unchanged', await counts(), before)
check('permissions unchanged', JSON.stringify((await payload.findGlobal({ slug: 'permissions' })).editor ?? null), savedPermissions)
console.log(`PASSED ${passed} FAILED ${failed}`)
process.exit(failed ? 1 : 0)
