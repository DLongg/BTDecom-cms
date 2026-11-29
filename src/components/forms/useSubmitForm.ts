"use client";

import { useActionState, useEffect, useRef } from "react";

import { initialFormState, type FormState } from "@/lib/forms";

type Action = (prev: FormState, fd: FormData) => Promise<FormState>;
type State = FormState & { attempt: number };

/**
 * Bọc server action cho form:
 * - `attempt` tăng mỗi lần gửi để remount form, điền lại giá trị đã nhập khi có lỗi
 *   (React 19 tự xóa form sau khi action chạy xong).
 * - Đưa focus tới thông báo kết quả để trình đọc màn hình đọc ngay.
 */
export function useSubmitForm(action: Action) {
  const [state, formAction, pending] = useActionState<State, FormData>(
    async (prev, fd) => ({ ...(await action(prev, fd)), attempt: prev.attempt + 1 }),
    { ...initialFormState, attempt: 0 },
  );
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.attempt > 0 && (state.status === "success" || state.message)) statusRef.current?.focus();
  }, [state]);

  const value = (key: string) => state.values?.[key] ?? "";
  const error = (key: string) => state.fieldErrors?.[key];

  return { state, formAction, pending, statusRef, value, error };
}
