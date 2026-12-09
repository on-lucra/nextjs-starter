import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  Layers,
  Mail,
  Megaphone,
  ShieldCheck,
} from "@/components/ui/icons";
import { brandConfig } from "@/config/brand";
import { getSession } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

const HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Programs & reviews",
    description: "Manage briefs, creator applications, and content approvals.",
  },
  {
    icon: CreditCard,
    title: "Payouts & retainers",
    description: "Run creator payments directly while Lucra handles payouts.",
  },
  {
    icon: Megaphone,
    title: "Creator ads",
    description: "Launch paid social campaigns from approved creator submissions.",
  },
  {
    icon: Mail,
    title: "Creator messages",
    description: "Communicate with creators who stay on Lucra.",
  },
] as const;

export default async function HomePage() {
  const session = await getSession().catch(() => null);

  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col justify-between px-6 py-12">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold tracking-tight text-zinc-900">
            {brandConfig.name}
          </span>
          <Badge>Brand starter</Badge>
        </div>

        <div className="flex items-center gap-2">
          {session !== null ? (
            <Link
              href="/dashboard"
              className="ic-trigger inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white transition-colors hover:bg-zinc-800"
            >
              Open dashboard
              <ArrowRight size={14} stroke={1.75} />
            </Link>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="ic-trigger inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white transition-colors hover:bg-zinc-800"
              >
                Get started
                <ArrowRight size={14} stroke={1.75} />
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="my-16 space-y-12">
        <section className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-600">
            <ShieldCheck size={13} stroke={1.75} />
            <span>Next.js · Drizzle · Better Auth · @lucra/sdk</span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            Run your own brand portal. Keep creators on Lucra.
          </h1>

          <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
            A minimal, strictly-typed starter for brands and operators moving their management UI
            onto their own domain with{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-800">
              @lucra/sdk
            </code>
            . Auth, Postgres migrations, env validation, embed minting, and webhooks are already
            wired.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={session !== null ? "/dashboard" : "/sign-up"}
              className="ic-trigger inline-flex h-9 items-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            >
              {session !== null ? "Go to workspace" : "Launch workspace"}
              <ArrowRight size={15} stroke={1.75} />
            </Link>
            <a
              href="https://www.onlucra.com/docs/sdk"
              target="_blank"
              rel="noreferrer"
              className="ic-trigger inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
            >
              Lucra SDK docs
              <ArrowUpRight size={15} stroke={1.75} />
            </a>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="ic-trigger">
              <CardContent className="flex items-start gap-3">
                <div className="rounded-lg border border-zinc-200/80 bg-zinc-50 p-2 text-zinc-700">
                  <Icon size={18} stroke={1.75} />
                </div>
                <div className="space-y-1">
                  <h2 className="text-sm font-medium text-zinc-900">{title}</h2>
                  <p className="text-xs leading-relaxed text-zinc-500">{description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      </main>

      <footer className="flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400">
        <span>{brandConfig.tagline}</span>
        <span className="font-mono">src/config/brand.ts</span>
      </footer>
    </div>
  );
}
