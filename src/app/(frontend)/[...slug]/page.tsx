import { redirectOrNotFound } from "@/lib/cms/redirects";

/** Địa chỉ không có thật: chuyển tới link mới nếu có, không thì dùng trang 404 của website. */
export default async function UnknownPage(props: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await props.params;
  return redirectOrNotFound(`/${slug.join("/")}`);
}
