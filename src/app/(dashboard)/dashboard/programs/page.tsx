import type { Metadata } from "next";

import { BrandModulePage } from "@/components/lucra/brand-module-page";

export const metadata: Metadata = {
  title: "Programs",
};

export default function ProgramsPage() {
  return <BrandModulePage component="programs" />;
}
