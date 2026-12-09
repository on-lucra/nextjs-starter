import type { Metadata } from "next";

import { BrandModulePage } from "@/components/lucra/brand-module-page";

export const metadata: Metadata = {
  title: "Setup",
};

export default function OnboardingPage() {
  return <BrandModulePage component="onboarding" />;
}
