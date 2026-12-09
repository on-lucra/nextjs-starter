import type { Metadata } from "next";
import type { ReactNode } from "react";

import { brandConfig } from "@/config/brand";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: brandConfig.name,
    template: `%s · ${brandConfig.name}`,
  },
  description: brandConfig.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
