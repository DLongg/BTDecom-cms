/** Chèn dữ liệu Schema.org. Thay "<" để nội dung CMS không thể đóng thẻ script. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
