import { notFound } from "next/navigation";

/** Mọi địa chỉ không có thật đều dùng trang 404 của website. */
export default function UnknownPage() {
  notFound();
}
