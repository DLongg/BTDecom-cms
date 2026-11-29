"use client";

import { createContext, useContext } from "react";
import type { CompanyInfo } from "@/lib/cms/company";

const CompanyContext = createContext<CompanyInfo | null>(null);

/** Cấp thông tin công ty (từ CMS) cho các client component như Header, Footer, CTA. */
export function CompanyProvider({ value, children }: { value: CompanyInfo; children: React.ReactNode }) {
  return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
}

export function useCompany(): CompanyInfo {
  const value = useContext(CompanyContext);
  if (!value) throw new Error("useCompany() phải nằm trong <CompanyProvider>");
  return value;
}
