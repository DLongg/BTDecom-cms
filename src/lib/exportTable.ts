/** Bảng mở được bằng Excel ở mọi ngôn ngữ: UTF-16 và phân cách bằng tab. */
const cell = (value: unknown): string => {
  let text = value === null || value === undefined ? '' : String(value)
  // Chặn ô bị Excel hiểu là công thức.
  if (/^[\s\u0000-\u001f]*[=+\-@\uff1d\uff0b\uff0d\uff20]/.test(text) || /^[\t\r\n]/.test(text)) text = `'${text}`
  return `"${text.replace(/\u0000/g, '').replace(/\t/g, ' ').replace(/"/g, '""')}"`
}

export const toTable = (rows: unknown[][]): string => rows.map((row) => row.map(cell).join('\t')).join('\r\n') + '\r\n'

export const encodeForExcel = (text: string): Uint8Array<ArrayBuffer> => {
  const bytes = new Uint8Array(new ArrayBuffer(2 + text.length * 2))
  bytes.set([0xff, 0xfe])
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    bytes[2 + i * 2] = code & 0xff
    bytes[3 + i * 2] = code >> 8
  }
  return bytes
}
