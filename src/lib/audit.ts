import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook, PayloadRequest } from 'payload'

import { auditAction, changedFields, type AuditAction } from './auditDiff'

const KEEP_DAYS = 180
const DAY = 24 * 60 * 60 * 1000
let lastCleanup = 0

/** Mục chứa dữ liệu cá nhân của khách: nhật ký chỉ ghi mã số, không ghi tên. */
const PRIVATE = new Set(['submissions', 'application-files'])

type Entry = { action: AuditAction; target: string; docId?: string; title?: string; fields?: string[] }

/** Ghi một dòng nhật ký. Bỏ qua việc không do người dùng admin làm (form khách gửi, seed...). */
export async function writeAudit(req: PayloadRequest, entry: Entry): Promise<void> {
  const user = req.user as { id: number | string; email?: string; name?: string | null } | null
  if (!user) return
  await req.payload.create({
    collection: 'audit-logs',
    data: {
      action: entry.action,
      target: entry.target,
      docId: entry.docId,
      title: entry.title?.slice(0, 200),
      fields: entry.fields?.join(', ').slice(0, 1000),
      userId: String(user.id),
      userName: [user.name, user.email].filter(Boolean).join(' – ').slice(0, 200),
    },
    depth: 0,
    overrideAccess: true,
    req,
  })
  if (Date.now() - lastCleanup < DAY) return
  lastCleanup = Date.now()
  await req.payload.delete({
    collection: 'audit-logs',
    where: { createdAt: { less_than: new Date(Date.now() - KEEP_DAYS * DAY).toISOString() } },
    depth: 0,
    overrideAccess: true,
    req,
  })
}

type CollectionInfo = { slug: string; admin?: { useAsTitle?: string }; labels?: { singular?: unknown } }

function describe(collection: CollectionInfo, doc: Record<string, unknown>) {
  const label = collection.labels?.singular
  const title = doc[collection.admin?.useAsTitle ?? 'id']
  return {
    target: typeof label === 'string' ? label : collection.slug,
    docId: String(doc.id),
    title: PRIVATE.has(collection.slug) || typeof title !== 'string' ? `#${String(doc.id)}` : title,
  }
}

export const auditAfterChange: CollectionAfterChangeHook = async ({ collection, doc, operation, previousDoc, req }) => {
  const action = auditAction(operation, previousDoc, doc)
  const fields = action === 'create' ? [] : changedFields(previousDoc, doc)
  if (action === 'update' && fields.length === 0 && collection.slug !== 'users') return doc
  await writeAudit(req, { action, ...describe(collection as CollectionInfo, doc), fields })
  return doc
}

export const auditAfterDelete: CollectionAfterDeleteHook = async ({ collection, doc, req }) => {
  await writeAudit(req, { action: 'delete', ...describe(collection as CollectionInfo, doc) })
  return doc
}

export const auditGlobal: GlobalAfterChangeHook = async ({ doc, global, previousDoc, req }) => {
  const fields = changedFields(previousDoc, doc)
  if (fields.length === 0) return doc
  await writeAudit(req, { action: 'update', target: typeof global.label === 'string' ? global.label : global.slug, fields })
  return doc
}
