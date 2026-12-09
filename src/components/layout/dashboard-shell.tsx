"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { Badge } from "@/components/ui/badge";
import {
  CreditCard,
  Layers,
  LayoutDashboard,
  Mail,
  Megaphone,
  Settings,
} from "@/components/ui/icons";
import { brandConfig } from "@/config/brand";
import type { LucraEnvironment } from "@/lib/lucra/client";
import { BRAND_MODULES } from "@/lib/lucra/modules";
import { cn } from "@/lib/utils";
import type { BrandEmbedComponent } from "@/validations/lucra";

const MODULE_ICONS = {
  onboarding: Settings,
  programs: Layers,
  payments: CreditCard,
  ads: Megaphone,
  messages: Mail,
} as const satisfies Record<BrandEmbedComponent, typeof Settings>;

function ModuleIcon({ component, active }: { component: BrandEmbedComponent; active: boolean }) {
  const Icon = MODULE_ICONS[component];
  return <Icon size={16} stroke={1.75} variant={active ? "fill" : "line"} />;
}

export function DashboardShell({
  workspaceName,
  lucraAccountId,
  operatorEmail,
  environment,
  children,
}: {
  workspaceName: string;
  lucraAccountId: string;
  operatorEmail: string;
  environment: LucraEnvironment;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isOverview = pathname === "/dashboard";

  return (
    <div className="flex min-h-screen bg-zinc-50/70">
      <aside className="flex w-60 shrink-0 flex-col border-r border-zinc-200/80 bg-white">
        <div className="space-y-2 border-b border-zinc-100 px-4 py-4">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/dashboard"
              className="truncate text-sm font-semibold tracking-tight text-zinc-900"
            >
              {brandConfig.name}
            </Link>
            <Badge tone={environment === "sandbox" ? "amber" : "emerald"}>{environment}</Badge>
          </div>
          <div className="space-y-0.5">
            <p className="truncate text-xs font-medium text-zinc-800">{workspaceName}</p>
            <p className="truncate font-mono text-[11px] text-zinc-400">{lucraAccountId}</p>
          </div>
        </div>

        <nav aria-label="Brand workspace" className="flex-1 space-y-0.5 p-2.5">
          <Link
            href="/dashboard"
            className={cn(
              "ic-trigger flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
              isOverview
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
            )}
          >
            <LayoutDashboard size={16} stroke={1.75} variant={isOverview ? "fill" : "line"} />
            Overview
          </Link>

          <div className="px-2.5 pt-3 pb-1 text-[10px] font-medium tracking-wider text-zinc-400 uppercase">
            Brand Modules
          </div>

          {BRAND_MODULES.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.component}
                href={item.href}
                className={cn(
                  "ic-trigger flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
                )}
              >
                <ModuleIcon component={item.component} active={active} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-zinc-100 p-2.5">
          <p className="truncate px-2.5 text-[11px] text-zinc-500">{operatorEmail}</p>
          <SignOutButton />
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
      </main>
    </div>
  );
}
