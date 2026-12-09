import type { Route } from "next";

import type { BrandEmbedComponent } from "@/validations/lucra";

export interface BrandModuleMeta {
  component: BrandEmbedComponent;
  label: string;
  description: string;
  href: Route;
}

export const BRAND_MODULES: readonly BrandModuleMeta[] = [
  {
    component: "onboarding",
    label: "Setup",
    description: "Brand profile, payment method, store, and ad accounts.",
    href: "/dashboard/onboarding",
  },
  {
    component: "programs",
    label: "Programs",
    description: "Manage briefs, creator applications, and submission reviews.",
    href: "/dashboard/programs",
  },
  {
    component: "payments",
    label: "Payments",
    description: "Creator payouts ledger, one-off payments, and retainers.",
    href: "/dashboard/payments",
  },
  {
    component: "ads",
    label: "Ads",
    description: "Launch and monitor paid social campaigns with creator content.",
    href: "/dashboard/ads",
  },
  {
    component: "messages",
    label: "Messages",
    description: "Direct conversations with creators staying on Lucra.",
    href: "/dashboard/messages",
  },
] as const;

export function getBrandModule(component: BrandEmbedComponent): BrandModuleMeta {
  const found = BRAND_MODULES.find((item) => item.component === component);
  if (found === undefined) {
    throw new Error(`Unknown brand module: ${component}`);
  }
  return found;
}
