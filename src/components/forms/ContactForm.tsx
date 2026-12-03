"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";

import { submitContact } from "@/app/(frontend)/actions/forms";
import { FormField, Honeypot, inputClass } from "./FormField";
import { useSubmitForm } from "./useSubmitForm";

interface ContactFormProps {
  /** Tên các dịch vụ (từ CMS) cho ô chọn "Dịch vụ quan tâm". */
  services: string[];
  /** Dịch vụ chọn sẵn (khi đến từ trang dịch vụ). */
  defaultService?: string;
  phone: string;
  phoneHref: string;
}

export function ContactForm({ services, defaultService = "", phone, phoneHref }: ContactFormProps) {
  const { state, formAction, pending, statusRef, value, error } = useSubmitForm(submitContact);
  const [dismissed, setDismissed] = useState(0);

  if (state.status === "success" && state.attempt !== dismissed) {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="rounded-xl border border-brand-primary/30 bg-emerald-50 p-6 focus:outline-none"
      >
        <CheckCircle2 size={28} className="text-brand-primary" aria-hidden="true" />
        <h3 className="mt-3 text-lg font-semibold font-heading text-brand-dark">Đã nhận yêu cầu của bạn</h3>
        <p className="mt-2 text-gray-700 leading-relaxed">
          BT DECOM sẽ liên hệ lại qua số điện thoại bạn để lại trong giờ làm việc. Cần gấp, vui lòng gọi{" "}
          <a href={phoneHref} className="font-semibold text-brand-primary underline-offset-4 hover:underline">
            {phone}
          </a>
          .
        </p>
        <button type="button" onClick={() => setDismissed(state.attempt)} className="text-link mt-2 px-0">
          Gửi yêu cầu khác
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
          <p>{state.message}</p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="contact-name" label="Họ tên" required error={error("name")}>
          {(aria) => <input {...aria} name="name" type="text" autoComplete="name" defaultValue={value("name")} className={inputClass} />}
        </FormField>
        <FormField id="contact-phone" label="Điện thoại" required error={error("phone")}>
          {(aria) => (
            <input {...aria} name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={value("phone")} className={inputClass} />
          )}
        </FormField>
      </div>

      <FormField id="contact-email" label="Email" error={error("email")}>
        {(aria) => <input {...aria} name="email" type="email" autoComplete="email" defaultValue={value("email")} className={inputClass} />}
      </FormField>

      <FormField id="contact-service" label="Dịch vụ quan tâm" error={error("service")}>
        {(aria) => (
          <select {...aria} name="service" defaultValue={state.attempt ? value("service") : defaultService} className={inputClass}>
            <option value="">Chọn dịch vụ</option>
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value="Khác">Khác</option>
          </select>
        )}
      </FormField>

      <FormField
        id="contact-message"
        label="Nội dung"
        required
        hint="Công trình, địa điểm, hạng mục cần triển khai và thời gian dự kiến."
        error={error("message")}
      >
        {(aria) => <textarea {...aria} name="message" rows={5} defaultValue={value("message")} className={`${inputClass} resize-y`} />}
      </FormField>

      <Honeypot />

      <button type="submit" disabled={pending} className="primary-link self-start disabled:cursor-wait disabled:opacity-70">
        <Send size={18} aria-hidden="true" />
        {pending ? "Đang gửi…" : "Gửi yêu cầu"}
      </button>
    </form>
  );
}
