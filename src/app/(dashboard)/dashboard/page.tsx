import { LucraError, type Program } from "@lucra/sdk";
import type { Metadata } from "next";
import Link from "next/link";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowRight, CheckCircle, KeyRound, Layers } from "@/components/ui/icons";
import { requireSession } from "@/lib/auth/server";
import { getLucraClient, getLucraEnvironment } from "@/lib/lucra/client";
import { BRAND_MODULES } from "@/lib/lucra/modules";
import { getBrandWorkspace } from "@/lib/lucra/workspaces";

export const metadata: Metadata = {
  title: "Overview",
};

interface ProgramsSummaryResult {
  programs: readonly Program[];
  error: string | null;
}

async function fetchRecentPrograms(lucraAccountId: string): Promise<ProgramsSummaryResult> {
  try {
    const { data } = await getLucraClient()
      .as(lucraAccountId)
      .programs.list({ query: { limit: 5 } });
    return { programs: data.data, error: null };
  } catch (error) {
    if (error instanceof LucraError) {
      return {
        programs: [],
        error: error.fix !== undefined ? `${error.message} ${error.fix}` : error.message,
      };
    }
    return { programs: [], error: "Unable to reach the Lucra API." };
  }
}

export default async function DashboardOverviewPage() {
  const session = await requireSession();
  const workspace = await getBrandWorkspace(session.user.id);
  if (workspace === null) {
    return null;
  }

  const env = getLucraEnvironment();
  const { programs, error } = await fetchRecentPrograms(workspace.lucraAccountId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">{workspace.name}</h1>
          <p className="text-xs text-zinc-500">
            Brand workspace linked to{" "}
            <code className="font-mono text-zinc-700">{workspace.lucraAccountId}</code>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge tone={env === "sandbox" ? "amber" : "emerald"}>
            <KeyRound size={12} stroke={1.75} />
            {env === "sandbox" ? "Sandbox API" : "Live API"}
          </Badge>
          {workspace.onboardingCompletedAt !== null ? (
            <Badge tone="emerald">
              <CheckCircle size={12} stroke={1.75} />
              Setup complete
            </Badge>
          ) : (
            <Link
              href="/dashboard/onboarding"
              className="ic-trigger inline-flex items-center gap-1.5 rounded-md border border-zinc-900 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-zinc-800"
            >
              Finish brand setup
              <ArrowRight size={13} stroke={1.75} />
            </Link>
          )}
        </div>
      </div>

      {error !== null ? <Alert title="Lucra API notice">{error}</Alert> : null}

      <section className="space-y-3">
        <h2 className="text-xs font-medium tracking-wider text-zinc-500 uppercase">
          Embedded brand modules
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BRAND_MODULES.map((item) => (
            <Link key={item.component} href={item.href} className="group block">
              <Card className="ic-trigger h-full transition-colors group-hover:border-zinc-300">
                <CardContent className="flex h-full flex-col justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-zinc-900">{item.label}</span>
                      <ArrowRight
                        size={15}
                        stroke={1.75}
                        className="text-zinc-400 transition-colors group-hover:text-zinc-900"
                      />
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-500">{item.description}</p>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-400">{item.component}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-medium tracking-wider text-zinc-500 uppercase">
            Recent programs (server SDK example)
          </h2>
          <Link
            href="/dashboard/programs"
            className="ic-trigger inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900"
          >
            Open Programs
            <ArrowRight size={13} stroke={1.75} />
          </Link>
        </div>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
              <Layers size={15} stroke={1.75} />
              <span>lucra.as(&quot;{workspace.lucraAccountId}&quot;).programs.list()</span>
            </div>
            <Badge>{programs.length} shown</Badge>
          </CardHeader>

          <CardContent className="p-0">
            {programs.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-zinc-500">
                No programs yet. Create your first one in{" "}
                <Link
                  href="/dashboard/programs"
                  className="font-medium text-zinc-900 underline underline-offset-4"
                >
                  Programs
                </Link>
                .
              </div>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {programs.map((program) => (
                  <li
                    key={program.id}
                    className="flex items-center justify-between gap-4 px-5 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-zinc-900">{program.name}</p>
                      <p className="truncate font-mono text-[11px] text-zinc-400">{program.id}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge>{program.type}</Badge>
                      <Badge tone={program.status === "open" ? "emerald" : "neutral"}>
                        {program.status}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
