import { cn } from "@/lib/utils";

export const inputClass =
  "block w-full min-h-11 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-base text-brand-dark placeholder:text-gray-400 transition-colors hover:border-gray-400 focus:border-brand-primary focus:outline-none aria-[invalid=true]:border-red-600 disabled:bg-gray-100";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  /** Nhận các thuộc tính aria để gắn lên input/select/textarea. */
  children: (aria: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby"?: string;
    "aria-required"?: boolean;
  }) => React.ReactNode;
}

/** Nhãn + ô nhập + gợi ý + lỗi, gắn sẵn aria-describedby/aria-invalid. */
export function FormField({ id, label, required, hint, error, className, children }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-brand-dark">
        {label}
        {required ? (
          <span className="text-red-700" aria-hidden="true"> *</span>
        ) : (
          <span className="font-normal text-gray-500"> (không bắt buộc)</span>
        )}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy, "aria-required": required || undefined })}
      {hint && (
        <p id={hintId} className="text-sm text-gray-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

/** Ô ẩn chống bot: người dùng thật không thấy và không điền. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
