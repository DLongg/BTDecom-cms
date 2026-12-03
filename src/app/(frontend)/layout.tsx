import type { Metadata } from "next";
import { Montserrat, Inter } from "next/font/google";
import "./globals.css";
import { CompanyProvider } from "@/components/providers/CompanyProvider";
import { getCompany } from "@/lib/cms/company";
import { SITE_URL } from "@/lib/site";

const montserrat = Montserrat({ 
  subsets: ["latin", "vietnamese"],
  variable: "--font-montserrat",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({ 
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
  display: "swap",
});

/**
 * Trang public render theo request; dữ liệu CMS được cache (lib/cms/cache.ts) và
 * làm mới khi nội dung thay đổi. Nhờ vậy `next build` không cần kết nối DB.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "BT DECOM | Xây lắp chuyên nghiệp - Phát triển bền vững",
  description: "Công ty TNHH Xây lắp và Phát triển Thương mại BT (BT DECOM). Chuyên thi công đường dây, trạm biến áp, hệ thống cơ điện M&E, chiếu sáng, PCCC và cấp thoát nước.",
  keywords: "BT DECOM, xây lắp điện, trạm biến áp, cơ điện tòa nhà, M&E, PCCC, chiếu sáng, cấp thoát nước, thi công điện Hà Nội",
  openGraph: {
    title: "BT DECOM | Xây lắp & Phát triển Thương mại",
    description: "Đồng hành cùng khách hàng trong thi công xây lắp điện, cơ điện và phát triển thương mại.",
    type: "website",
    locale: "vi_VN",
    url: "https://btdecom.vn",
    siteName: "BT DECOM",
    images: [{ url: "/images/bt-logo.png", alt: "BT DECOM" }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const company = await getCompany();
  return (
    <html lang="vi" data-scroll-behavior="smooth" className={`${montserrat.variable} ${inter.variable}`}>
      <body className="antialiased min-h-screen flex flex-col">
        <a href="#main-content" className="skip-link">Đến nội dung chính</a>
        <CompanyProvider value={company}>
          <main className="flex-grow">
            {children}
          </main>
        </CompanyProvider>
      </body>
    </html>
  );
}
