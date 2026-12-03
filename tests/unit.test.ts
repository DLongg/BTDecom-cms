/** Phép thử không cần database: npm run test:unit */
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { normalizePermissions, RESOURCES, resourceKeys, validatePermissions } from '../src/access/permissions'
import { adminOrigins } from '../src/lib/adminOrigins'
import { auditAction, changedFields } from '../src/lib/auditDiff'
import { pickClientIp } from '../src/lib/clientIp'
import { isRoleLocked } from '../src/lib/roleLock'
import { encodeForExcel, toTable } from '../src/lib/exportTable'
import { normalizePath, resolveRedirect, validateRedirect } from '../src/lib/redirects'

test('IP: chỉ tin địa chỉ do proxy ghi', () => {
  assert.equal(pickClientIp('1.1.1.1, 9.9.9.9'), '9.9.9.9')
  assert.equal(pickClientIp('1.1.1.1, 2.2.2.2, 9.9.9.9', '2'), '2.2.2.2')
  for (const bad of ['0', '-3', 'abc', '']) assert.equal(pickClientIp('1.1.1.1, 9.9.9.9', bad), '9.9.9.9')
  assert.equal(pickClientIp(null), 'unknown')
  assert.equal(pickClientIp('9.9.9.9', '3'), 'unknown')
})

test('Chuyển hướng: chuẩn hóa đường dẫn', () => {
  assert.equal(normalizePath(' /news/a/ '), '/news/a')
  assert.equal(normalizePath('/tin/%C4%91'), '/tin/đ')
  for (const bad of ['https://x.com', '//x.com', '/\\x.com', '/a?b=1', '/a#b', 'a', '/a b', '/a/../b', '/%', 5, null, '/a\u0000'])
    assert.equal(normalizePath(bad), null, String(bad))
})

test('Chuyển hướng: chuỗi, vòng lặp và link cấm', () => {
  const chain = [{ from: '/a', to: '/b' }, { from: '/b', to: '/c' }]
  assert.equal(resolveRedirect(chain, '/a'), '/c')
  assert.equal(resolveRedirect(chain, '/zz'), null)
  assert.equal(resolveRedirect([{ from: '/a', to: '/b' }, { from: '/b', to: '/a' }], '/a'), null)
  assert.equal(validateRedirect({ from: '/a', to: '/b' }, []), true)
  assert.equal(typeof validateRedirect({ from: '/b', to: '/a' }, [{ from: '/a', to: '/b' }]), 'string')
  for (const rule of [
    { from: '/a', to: '/a/' },
    { from: '/admin/x', to: '/a' },
    { from: '/a', to: '/api/x' },
    { from: '/a', to: 'https://evil.test' },
    { from: '/', to: '/a' },
  ])
    assert.equal(typeof validateRedirect(rule, []), 'string', JSON.stringify(rule))
})

test('Phân quyền: bảng mặc định và dữ liệu lạ', () => {
  const table = normalizePermissions({ news: { delete: 'yes' }, users: { delete: true } })
  assert.deepEqual(Object.keys(table), resourceKeys)
  assert.equal(table.news.delete, RESOURCES.news.defaults.delete)
  assert.equal(normalizePermissions({ news: { delete: true } }).news.delete, true)
  assert.equal(validatePermissions(normalizePermissions(null)), true)
  for (const bad of [[], 'x', { users: { delete: true } }, { company: { delete: true } }, { news: { create: 1 } }])
    assert.equal(typeof validatePermissions(bad), 'string')
})

test('Excel: chặn công thức, giữ tiếng Việt', () => {
  for (const bad of ['=1+1', '+84912', '-5', '@x', ' =1', '\t=1', '＝1']) assert.match(toTable([[bad]]), /^"'/, JSON.stringify(bad))
  assert.equal(toTable([['a "b"', 'x\ty', null]]), '"a ""b"""\t"x y"\t""\r\n')
  const bytes = encodeForExcel('Đặng')
  assert.equal(new TextDecoder('utf-16le').decode(bytes), 'Đặng')
  assert.deepEqual([...bytes.slice(0, 2)], [0xff, 0xfe])
})

test('Nhật ký: loại việc và ô đã đổi', () => {
  assert.equal(auditAction('create'), 'create')
  assert.equal(auditAction('update', {}, { deletedAt: 'x' }), 'trash')
  assert.equal(auditAction('update', { deletedAt: 'x' }, { deletedAt: null }), 'restore')
  assert.equal(auditAction('update', { _status: 'draft' }, { _status: 'published' }), 'publish')
  assert.equal(auditAction('update', { _status: 'published' }, { _status: 'draft' }), 'unpublish')
  assert.equal(auditAction('update', { _status: 'published' }, { _status: 'published' }), 'update')
  assert.deepEqual(changedFields({ title: 'a', image: 5, hash: 'x' }, { title: 'b', image: { id: 5, createdAt: '', updatedAt: '' }, hash: 'y', password: 'z' }), ['title'])
})

test('Admin: nhận địa chỉ có và không có www, không nhận nơi khác', () => {
  const both = ['https://btdecom.xyz', 'https://www.btdecom.xyz']
  assert.deepEqual(adminOrigins('https://btdecom.xyz'), both)
  assert.deepEqual(adminOrigins('https://www.btdecom.xyz/'), both)
  assert.deepEqual(adminOrigins('http://localhost:3001'), ['http://localhost:3001'])
  assert.deepEqual(adminOrigins('http://10.12.20.25:3001'), ['http://10.12.20.25:3001'])
  for (const bad of ['', undefined, 'abc']) assert.deepEqual(adminOrigins(bad), [])
})

test('Khóa vai trò: chỉ đúng tài khoản được liệt kê', () => {
  for (const id of [2, '2', 7]) assert.equal(isRoleLocked(id, '2, 7'), true)
  for (const id of [1, 22, '', undefined, null]) assert.equal(isRoleLocked(id, '2, 7'), false)
  for (const none of ['', ' , ']) assert.equal(isRoleLocked(2, none), false)
})
