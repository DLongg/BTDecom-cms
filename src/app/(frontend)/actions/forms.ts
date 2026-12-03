"use server";

import { headers } from "next/headers";
import { z } from "zod";

import { APPLICATION_FILE_MAX_BYTES, APPLICATION_FILE_TYPES } from "@/collections/ApplicationFiles";
import { getPayloadClient } from "@/lib/cms/client";
import type { FormState } from "@/lib/forms";

// ---------- kiểm tra dữ liệu ----------

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s.()-]/g, ""))
  .refine((v) => /^(\+?84|0)\d{8,10}$/.test(v), "Số điện thoại chưa đúng (VD: 0936 189 292).");

const optionalEmail = z
  .string()
  .trim()
  .max(254)
  .refine((v) => v === "" || z.email().safeParse(v).success, "Email chưa đúng định dạng.");

const name = z.string().trim().min(2, "Vui lòng nhập họ tên.").max(120, "Họ tên quá dài.");

const contactSchema = z.object({
  name,
  phone,
  email: optionalEmail,
  service: z.string().trim().max(200),
  message: z
    .string()
    .trim()
    .min(10, "Vui lòng mô tả ngắn nhu cầu (ít nhất 10 ký tự).")
    .max(5000, "Nội dung quá dài (tối đa 5.000 ký tự)."),
});

const applicationSchema = z.object({
  name,
  phone,
  email: optionalEmail,
  job: z.string().trim().max(200),
  message: z.string().trim().max(3000, "Lời nhắn quá dài (tối đa 3.000 ký tự)."),
});

// ---------- chống spam ----------

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

/** Giới hạn đơn giản theo IP (bộ nhớ của tiến trình; đủ cho một máy chủ). */
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  }
  return false;
}

/**
 * IP do reverse proxy của mình ghi (địa chỉ cuối của X-Forwarded-For).
 * Các địa chỉ đứng trước do người gửi tự khai được nên không dùng.
 * Có thêm lớp proxy (VD Cloudflare) thì đặt TRUSTED_PROXY_COUNT bằng số lớp.
 */
async function clientIp(): Promise<string> {
  const chain = ((await headers()).get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const hops = Math.max(1, Math.floor(Number(process.env.TRUSTED_PROXY_COUNT)) || 1);
  return chain[chain.length - hops] ?? "unknown";
}

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};

/** Trường ẩn chỉ bot điền vào. */
const isBot = (fd: FormData) => str(fd, "website") !== "";

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

const SPAM_MESSAGE = "Bạn gửi quá nhiều lần trong thời gian ngắn. Vui lòng thử lại sau ít phút hoặc gọi hotline.";
const SERVER_ERROR = "Chưa gửi được do lỗi hệ thống. Vui lòng thử lại hoặc gọi hotline để được hỗ trợ ngay.";

// ---------- liên hệ / báo giá ----------

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = {
    name: str(fd, "name"),
    phone: str(fd, "phone"),
    email: str(fd, "email"),
    service: str(fd, "service"),
    message: str(fd, "message"),
  };
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", message: "Vui lòng kiểm tra lại các trường được đánh dấu.", fieldErrors: fieldErrors(parsed.error), values };
  }
  // Bot: bỏ qua nhưng không tiết lộ là đã bị chặn.
  if (isBot(fd)) return { status: "success" };
  if (rateLimited(await clientIp())) return { status: "error", message: SPAM_MESSAGE, values };

  try {
    const payload = await getPayloadClient();
    const d = parsed.data;
    await payload.create({
      collection: "submissions",
      data: {
        type: "contact",
        name: d.name,
        phone: d.phone,
        email: d.email || undefined,
        service: d.service || undefined,
        message: d.message,
        sourcePage: "/contact",
      },
    });
    return { status: "success" };
  } catch (err) {
    console.error("submitContact failed", err);
    return { status: "error", message: SERVER_ERROR, values };
  }
}

// ---------- ứng tuyển ----------

export async function submitApplication(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = {
    name: str(fd, "name"),
    phone: str(fd, "phone"),
    email: str(fd, "email"),
    job: str(fd, "job"),
    message: str(fd, "message"),
  };
  const parsed = applicationSchema.safeParse(values);
  const errors = parsed.success ? {} : fieldErrors(parsed.error);

  const file = fd.get("cv");
  const hasFile = file instanceof File && file.size > 0;
  if (hasFile) {
    if (file.size > APPLICATION_FILE_MAX_BYTES) errors.cv = "Tệp lớn hơn 5 MB. Vui lòng nén hoặc chọn tệp khác.";
    else if (!APPLICATION_FILE_TYPES[file.type]) errors.cv = "Chỉ nhận PDF, Word (.doc, .docx) hoặc ảnh JPG/PNG.";
  }
  if (!parsed.success || Object.keys(errors).length) {
    return { status: "error", message: "Vui lòng kiểm tra lại các trường được đánh dấu.", fieldErrors: errors, values };
  }
  if (isBot(fd)) return { status: "success" };
  if (rateLimited(await clientIp())) return { status: "error", message: SPAM_MESSAGE, values };

  try {
    const payload = await getPayloadClient();
    const d = parsed.data;

    // Chỉ nhận vị trí đang tuyển và đã xuất bản.
    let jobId: number | undefined;
    if (d.job) {
      const found = await payload.find({
        collection: "jobs",
        where: { and: [{ slug: { equals: d.job } }, { _status: { equals: "published" } }, { open: { equals: true } }] },
        limit: 1,
        depth: 0,
      });
      jobId = found.docs[0]?.id;
    }

    let attachment: number | undefined;
    if (hasFile) {
      const data = Buffer.from(await file.arrayBuffer());
      const ext = APPLICATION_FILE_TYPES[file.type];
      const safeName = `cv-${d.name}`
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/đ/gi, "d")
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60)
        .toLowerCase();
      try {
        const uploaded = await payload.create({
          collection: "application-files",
          data: {},
          file: { data, mimetype: file.type, name: `${safeName}${ext}`, size: data.length },
        });
        attachment = uploaded.id;
      } catch (err) {
        // Payload kiểm tra nội dung tệp (VD: PDF hỏng, đổi đuôi): báo tại ô CV thay vì "lỗi hệ thống".
        if ((err as { name?: string }).name === "ValidationError") {
          return {
            status: "error",
            message: "Tệp CV không đọc được. Vui lòng chọn tệp khác hoặc nộp không kèm CV.",
            fieldErrors: { cv: "Tệp bị lỗi hoặc không đúng định dạng thật (PDF, Word, JPG, PNG)." },
            values,
          };
        }
        throw err;
      }
    }

    await payload.create({
      collection: "submissions",
      data: {
        type: "application",
        name: d.name,
        phone: d.phone,
        email: d.email || undefined,
        job: jobId,
        message: d.message || undefined,
        attachment,
        sourcePage: "/tuyen-dung",
      },
    });
    return { status: "success" };
  } catch (err) {
    console.error("submitApplication failed", err);
    return { status: "error", message: SERVER_ERROR, values };
  }
}
