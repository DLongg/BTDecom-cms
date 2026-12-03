"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <Header />
      <section id="main-content" tabIndex={-1} className="bg-brand-light pt-32 pb-20 focus:outline-none md:pt-40 md:pb-28">
        <div className="site-container" role="alert">
          <h1 className="home-heading font-heading text-brand-dark">Trang đang gặp sự cố</h1>
          <p className="mt-4 max-w-xl leading-relaxed text-gray-600">
            Vui lòng thử lại sau ít phút. Nếu cần gấp, bạn có thể gọi BT DECOM theo số ở trang Liên hệ.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" onClick={() => retry()} className="primary-link">Thử lại</button>
            <Link href="/" className="text-link">Về trang chủ</Link>
            <Link href="/contact" className="text-link">Liên hệ</Link>
          </div>
        </div>
      </section>
    </>
  );
}
