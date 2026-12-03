'use client'

import { Fragment } from 'react'
import { FieldError, useField } from '@payloadcms/ui'
import type { JSONFieldClientComponent } from 'payload'

import { ACTIONS, normalizePermissions, RESOURCES, resourceKeys, type Action, type Resource } from '../../access/permissions'

const groups = [...new Set(resourceKeys.map((k) => RESOURCES[k].group))]

export const PermissionTable: JSONFieldClientComponent = ({ path: pathProp, readOnly }) => {
  const { value, setValue, disabled, path, showError, errorMessage } = useField<unknown>({ potentiallyStalePath: pathProp })
  const table = normalizePermissions(value)
  const locked = Boolean(readOnly || disabled)

  const toggle = (key: Resource, action: Action) =>
    setValue({ ...table, [key]: { ...table[key], [action]: !table[key][action] } })

  return (
    <div className="field-type bt-perm">
      <FieldError path={path} message={errorMessage} showError={showError} />
      <div className="bt-perm__scroll" tabIndex={0} role="region" aria-label="Bảng quyền của Biên tập">
        <table>
          <caption>Quyền của Biên tập. Ô gạch ngang là việc không áp dụng hoặc chỉ Quản trị làm được.</caption>
          <thead>
            <tr>
              <th scope="col">Mục</th>
              {ACTIONS.map((a) => (
                <th key={a.key} scope="col">{a.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <Fragment key={group}>
                <tr className="bt-perm__group">
                  <th scope="rowgroup" colSpan={ACTIONS.length + 1}>{group}</th>
                </tr>
                {resourceKeys
                  .filter((key) => RESOURCES[key].group === group)
                  .map((key) => (
                    <tr key={key}>
                      <th scope="row">{RESOURCES[key].label}</th>
                      {ACTIONS.map(({ key: action, label }) => (
                        <td key={action}>
                          {action in RESOURCES[key].defaults ? (
                            <label>
                              <input
                                type="checkbox"
                                checked={table[key][action] === true}
                                disabled={locked}
                                onChange={() => toggle(key, action)}
                                aria-label={`${label}: ${RESOURCES[key].label}`}
                              />
                            </label>
                          ) : (
                            <span aria-label="Không áp dụng">–</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="bt-perm__reset" disabled={locked} onClick={() => setValue(normalizePermissions(null))}>
        Đặt lại theo mặc định
      </button>
      <p className="bt-perm__note">Bấm Lưu để áp dụng. Xem nội dung, đổi thông tin của chính mình thì ai cũng làm được. Quản lý tài khoản, phân quyền và nạp dữ liệu mẫu chỉ dành cho Quản trị.</p>
    </div>
  )
}
