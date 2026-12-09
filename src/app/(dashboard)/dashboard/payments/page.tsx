import type { Metadata } from "next";

import { BrandModulePage } from "@/components/lucra/brand-module-page";

export const metadata: Metadata = {
  title: "Payments",
};

export default function PaymentsPage() {
  return <BrandModulePage component="payments" />;
}
