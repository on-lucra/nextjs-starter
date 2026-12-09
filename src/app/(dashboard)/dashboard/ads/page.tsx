import type { Metadata } from "next";

import { BrandModulePage } from "@/components/lucra/brand-module-page";

export const metadata: Metadata = {
  title: "Ads",
};

export default function AdsPage() {
  return <BrandModulePage component="ads" />;
}
