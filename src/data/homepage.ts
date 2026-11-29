import type { FeaturedProject, Project } from "@/types";

export type { FeaturedProject };

export const featuredProjectsSeed = [
  {
    slug: "thi-cong-xay-lap-hang-muc-chieu-sang-1",
    displayName: "Cầu vượt Chùa Bộc – Thái Hà",
    image: "/images/home/chua-boc-thai-ha.webp",
    imageAlt: "Cầu vượt Chùa Bộc – Thái Hà với hệ thống đèn và lan can dọc mặt cầu",
  },
  {
    slug: "cap-ngam-24kv-thanh-pho-giao-luu",
    displayName: "Cấp nguồn khu đô thị Thành phố Giao Lưu",
    image: "/images/home/thanh-pho-giao-luu.webp",
    imageAlt: "Toàn cảnh khu đô thị Thành phố Giao Lưu bên hồ nước",
  },
  {
    slug: "cap-thoat-nuoc-truong-koala-house",
    displayName: "Cấp thoát nước trường Koala House",
    image: "/images/home/koala-house.webp",
    imageAlt: "Khuôn viên trường mầm non Koala House với sân chơi ngoài trời",
  },
  {
    slug: "thi-cong-xay-lap-tram-bien-ap-750-kva-may-phat-dien-du-phong-100-kva-va-tuyen-c-6",
    displayName: "Trạm biến áp 750 KVA & cáp ngầm 24KV",
    image: "/images/projects/thi-cong-xay-lap-tram-bien-ap-750-kva-may-phat-dien-du-phong-100-kva-va-tuyen-c-6/1.png",
    imageAlt: "Trạm biến áp 750 KVA và tuyến cáp ngầm 24KV Khu Liên hợp Phụ nữ",
  },
] as const;

// Keep full project records and routes; only the homepage presentation is curated.
export function selectFeaturedProjects(projects: Project[]): FeaturedProject[] {
  return featuredProjectsSeed.flatMap(item => {
    const project = projects.find(project => project.slug === item.slug);
    return project ? [{ ...project, ...item }] : [];
  });
}

export const homepageServices: Record<string, { name: string; description: string }> = {
  "thi-cong-xay-lap-dien": { name: "Xây lắp điện", description: "Đường dây cao – hạ thế, tuyến cáp ngầm và trạm biến áp." },
  "co-dien-va-tien-ich": { name: "Cơ điện và tiện ích", description: "Hệ thống điện, chiếu sáng, cấp thoát nước, điều hòa và PCCC." },
  "xay-dung-va-ha-tang": { name: "Xây dựng và hạ tầng", description: "Thi công, cải tạo công trình dân dụng, công nghiệp và hạ tầng kỹ thuật." },
  "tu-van-thiet-ke-giam-sat": { name: "Tư vấn, thiết kế và giám sát", description: "Khảo sát hiện trạng, lập phương án kỹ thuật và giám sát thi công." },
};

/** Nguồn seed cho hero trang chủ (global "Trang chủ" → Hero). */
export const heroSeed = {
  titleLine1: "Chúng tôi sống",
  titleLine2: "vì thử thách",
  highlight: "thử thách",
  subheading:
    "Tại BT DECOM, chúng tôi hợp tác với khách hàng để hiện thực hóa tham vọng của họ, thực hiện các dự án tạo ra sự khác biệt lâu dài và có ý nghĩa đối với con người và cộng đồng.",
};

/** Nguồn seed cho dải "Khách hàng & Đối tác" (global "Trang chủ" → Đối tác). */
export const partnersSeed = [
  { name: "Công ty TNHH MTV phát triển công nghệ và hạ tầng - Newtatco", short: "Newtatco" },
  { name: "Ban quản lý Khu Công nghệ cao Hòa Lạc (HHPD)", short: "Khu CNC Hòa Lạc" },
  { name: "Sở GTVT Hà Nội", short: "Sở GTVT Hà Nội" },
  { name: "Tổng cục II", short: "Tổng cục II" },
  { name: "Công ty Nước sạch Hà Nội", short: "Nước sạch HN" },
];
