import Link from "next/link";
import type { ReactNode } from "react";

import { brandConfig } from "@/config/brand";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="mb-6 text-center">
        <Link href="/" className="text-sm font-semibold tracking-tight text-zinc-900">
          {brandConfig.name}
        </Link>
        <p className="mt-1 text-xs text-zinc-500">{brandConfig.tagline}</p>
      </div>
      <div className="w-full max-w-sm rounded-xl border border-zinc-200/90 bg-white p-6 shadow-2xs">
        {children}
      </div>
    </div>
  );
}
