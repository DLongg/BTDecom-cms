import 'server-only'

import { convertLexicalToMarkdown, editorConfigFactory } from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { cache } from 'react'

import { getPayloadClient } from './client'

const getEditorConfig = cache(async () => {
  const payload = await getPayloadClient()
  return editorConfigFactory.default({ config: payload.config })
})

/**
 * Chuyển nội dung Lexical sang Markdown để giữ nguyên cách trang hiện tại render
 * (chia mục theo H2, ReactMarkdown...).
 */
export async function richTextToMarkdown(data: unknown): Promise<string> {
  if (!data || typeof data !== 'object') return ''
  const editorConfig = await getEditorConfig()
  return convertLexicalToMarkdown({ data: data as SerializedEditorState, editorConfig })
}
