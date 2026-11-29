import { FileText, Phone, ShieldCheck } from "lucide-react";

import { ApplicationForm } from "@/components/forms/ApplicationForm";
import { getCompany } from "@/lib/cms/company";
import { getOpenJobs } from "@/lib/cms/jobs";

/** Mục nộp hồ sơ online trên /tuyen-dung (neo #ung-tuyen). */
export async function RecruitmentApplyForm({ defaultJob }: { defaultJob?: string }) {
  const [company, jobs] = await Promise.all([getCompany(), getOpenJobs()]);

  return (
    <section id="ung-tuyen" aria-labelledby="apply-form-heading" className="home-section scroll-mt-24 bg-brand-light">
      <div className="site-container grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <div>
          <h2 id="apply-form-heading" className="home-heading">Nộp hồ sơ online</h2>
          <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-gray-600">
            Điền thông tin và đính kèm CV nếu có. Ban Nhân sự sẽ gọi lại để hẹn lịch phỏng vấn trực tiếp.
          </p>
          <ul className="mt-6 space-y-4 text-gray-700">
            <li className="flex gap-3">
              <FileText size={20} className="mt-0.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>Chưa có CV vẫn nộp được, chỉ cần họ tên và số điện thoại.</span>
            </li>
            <li className="flex gap-3">
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>CV được lưu riêng tư, chỉ người quản trị website của BT DECOM mở được.</span>
            </li>
            <li className="flex gap-3">
              <Phone size={20} className="mt-0.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                Muốn hỏi nhanh?{" "}
                <a href={company.phoneHref} className="font-semibold text-brand-primary underline-offset-4 hover:underline">
                  Gọi {company.phone}
                </a>
              </span>
            </li>
          </ul>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
          <ApplicationForm
            key={defaultJob ?? ""}
            jobs={jobs.map((j) => ({ slug: j.id, title: j.title }))}
            defaultJob={defaultJob}
            phone={company.phone}
            phoneHref={company.phoneHref}
          />
        </div>
      </div>
    </section>
  );
}
