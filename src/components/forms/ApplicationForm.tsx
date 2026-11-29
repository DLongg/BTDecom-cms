"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";

import { submitApplication } from "@/app/(frontend)/actions/forms";
import { FormField, Honeypot, inputClass } from "./FormField";
import { useSubmitForm } from "./useSubmitForm";

interface ApplicationFormProps {
  jobs: { slug: string; title: string }[];
  /** Vị trí chọn sẵn (từ ?vi-tri=slug). */
  defaultJob?: string;
  phone: string;
  phoneHref: string;
}

export function ApplicationForm({ jobs, defaultJob, phone, phoneHref }: ApplicationFormProps) {
  const { state, formAction, pending, statusRef, value, error } = useSubmitForm(submitApplication);
  const [dismissed, setDismissed] = useState(0);
  const job = state.values ? value("job") : defaultJob && jobs.some((j) => j.slug === defaultJob) ? defaultJob : "";

  if (state.status === "success" && state.attempt !== dismissed) {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="rounded-xl border border-brand-primary/30 bg-emerald-50 p-6 focus:outline-none"
      >
        <CheckCircle2 size={28} className="text-brand-primary" aria-hidden="true" />
        <h3 className="mt-3 text-lg font-semibold font-heading text-brand-dark">Đã nhận hồ sơ của bạn</h3>
        <p className="mt-2 text-gray-700 leading-relaxed">
          Ban Nhân sự BT DECOM sẽ gọi lại để hẹn lịch phỏng vấn. Muốn trao đổi ngay, hãy gọi{" "}
          <a href={phoneHref} className="font-semibold text-brand-primary underline-offset-4 hover:underline">
            {phone}
          </a>
          .
        </p>
        <button type="button" onClick={() => setDismissed(state.attempt)} className="text-link mt-2 px-0">
          Nộp hồ sơ khác
        </button>
      </div>
    );
  }

  return (
    <form key={state.attempt} action={formAction} noValidate className="relative flex flex-col gap-5">
      {state.status === "error" && state.message && (
        <div
          ref={statusRef}
          tabIndex={-1}
          role="alert"
          className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 focus:outline-none"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            {state.message}
            {state.fieldErrors?.cv === undefined && state.values && " Nếu đã chọn CV, vui lòng chọn lại tệp."}
          </p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="apply-name" label="Họ tên" required error={error("name")}>
          {(aria) => <input {...aria} name="name" type="text" autoComplete="name" defaultValue={value("name")} className={inputClass} />}
        </FormField>
        <FormField id="apply-phone" label="Điện thoại" required error={error("phone")}>
          {(aria) => (
            <input {...aria} name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={value("phone")} className={inputClass} />
          )}
        </FormField>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="apply-job" label="Vị trí ứng tuyển" error={error("job")}>
          {(aria) => (
            <select {...aria} name="job" defaultValue={job} className={inputClass}>
              <option value="">Chưa chọn / vị trí khác</option>
              {jobs.map((j) => (
                <option key={j.slug} value={j.slug}>
                  {j.title}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField id="apply-email" label="Email" error={error("email")}>
          {(aria) => <input {...aria} name="email" type="email" autoComplete="email" defaultValue={value("email")} className={inputClass} />}
        </FormField>
      </div>

      <FormField
        id="apply-cv"
        label="CV / hồ sơ"
        hint="PDF, Word hoặc ảnh chụp (JPG, PNG), tối đa 5 MB. Không có CV vẫn nộp được."
        error={error("cv")}
      >
        {(aria) => (
          <input
            {...aria}
            name="cv"
            type="file"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
            className={`${inputClass} file:mr-4 file:rounded-md file:border-0 file:bg-brand-light file:px-3 file:py-1.5 file:font-semibold file:text-brand-dark`}
          />
        )}
      </FormField>

      <FormField id="apply-message" label="Lời nhắn" hint="Kinh nghiệm, thời gian có thể bắt đầu đi làm..." error={error("message")}>
        {(aria) => <textarea {...aria} name="message" rows={4} defaultValue={value("message")} className={`${inputClass} resize-y`} />}
      </FormField>

      <Honeypot />

      <button type="submit" disabled={pending} className="primary-link self-start disabled:cursor-wait disabled:opacity-70">
        <Send size={18} aria-hidden="true" />
        {pending ? "Đang gửi…" : "Nộp hồ sơ"}
      </button>
    </form>
  );
}
