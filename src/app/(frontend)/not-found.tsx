import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = { title: "Không tìm thấy trang | BT DECOM" };

export default function NotFound() {
  return (
    <>
      <Header />
      <section id="main-content" tabIndex={-1} className="bg-brand-light pt-32 pb-20 focus:outline-none md:pt-40 md:pb-28">
        <div className="site-container">
          <p className="font-semibold text-brand-primary">Lỗi 404</p>
          <h1 className="home-heading mt-3 font-heading text-brand-dark">Không tìm thấy trang</h1>
          <p className="mt-4 max-w-xl leading-relaxed text-gray-600">
            Địa chỉ có thể đã thay đổi hoặc nội dung không còn. Bạn có thể quay về trang chủ hoặc xem các dự án của BT DECOM.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/" className="primary-link">Về trang chủ</Link>
            <Link href="/projects" className="text-link">Xem dự án</Link>
            <Link href="/contact" className="text-link">Liên hệ</Link>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
