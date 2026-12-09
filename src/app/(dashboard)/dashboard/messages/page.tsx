import type { Metadata } from "next";

import { BrandModulePage } from "@/components/lucra/brand-module-page";

export const metadata: Metadata = {
  title: "Messages",
};

export default function MessagesPage() {
  return <BrandModulePage component="messages" />;
}
