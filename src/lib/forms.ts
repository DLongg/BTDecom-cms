/** Trạng thái trả về từ server action của form (dùng với useActionState). */
export type FormState = {
  status: "idle" | "success" | "error";
  /** Thông báo chung (lỗi hệ thống, quá giới hạn gửi, cần sửa trường...). */
  message?: string;
  /** Lỗi theo từng trường, key là `name` của input. */
  fieldErrors?: Record<string, string>;
  /** Giá trị đã nhập, để điền lại khi có lỗi (form React 19 tự reset sau khi gửi). */
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };
