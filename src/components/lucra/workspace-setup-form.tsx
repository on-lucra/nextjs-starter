"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { z } from "zod";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowRight, Building, LinkIcon, Loader } from "@/components/ui/icons";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { provisionWorkspaceSchema } from "@/validations/lucra";

type SetupMode = "create" | "link";

const workspaceApiResponseSchema = z.object({
  data: z
    .object({
      workspace: z.object({
        id: z.string(),
        name: z.string(),
        lucraAccountId: z.string(),
      }),
    })
    .optional(),
  error: z
    .object({
      code: z.string(),
      message: z.string(),
      fix: z.string().optional(),
    })
    .optional(),
});

export function WorkspaceSetupForm({ defaultEmail }: { defaultEmail: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<SetupMode>("create");
  const [name, setName] = useState("");
  const [lucraAccountId, setLucraAccountId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    const candidate =
      mode === "create"
        ? ({ mode: "create", name } as const)
        : ({ mode: "link", lucraAccountId } as const);

    const parsed = provisionWorkspaceSchema.safeParse(candidate);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your input.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/lucra/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const payload = workspaceApiResponseSchema.safeParse(await response.json());
      if (!response.ok || !payload.success || payload.data.data === undefined) {
        const apiError = payload.success ? payload.data.error : undefined;
        const message = apiError?.message ?? "Failed to connect brand workspace.";
        const fix = apiError?.fix;
        setError(fix !== undefined ? `${message} ${fix}` : message);
        return;
      }

      router.push(mode === "create" ? "/dashboard/onboarding" : "/dashboard");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1">
        <h1 className="text-base font-semibold tracking-tight text-zinc-900">
          Connect your Lucra brand
        </h1>
        <p className="text-xs leading-relaxed text-zinc-500">
          Create a new brand under your partner API key, or attach an existing{" "}
          <code className="font-mono text-zinc-700">acct_…</code> account to manage here while
          creators stay on Lucra.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("create");
              setError(null);
            }}
            className={cn(
              "ic-trigger flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              mode === "create"
                ? "bg-white text-zinc-900 shadow-2xs"
                : "text-zinc-600 hover:text-zinc-900",
            )}
          >
            <Building size={14} stroke={1.75} />
            Create brand
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("link");
              setError(null);
            }}
            className={cn(
              "ic-trigger flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              mode === "link"
                ? "bg-white text-zinc-900 shadow-2xs"
                : "text-zinc-600 hover:text-zinc-900",
            )}
          >
            <LinkIcon size={14} stroke={1.75} />
            Link existing
          </button>
        </div>

        <form
          onSubmit={(event) => {
            void submit(event);
          }}
          className="space-y-4"
        >
          {error !== null ? <Alert>{error}</Alert> : null}

          {mode === "create" ? (
            <div className="space-y-1.5">
              <Label htmlFor="brand-name">Brand name</Label>
              <Input
                id="brand-name"
                type="text"
                required
                placeholder="Acme Goods"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <p className="text-[11px] text-zinc-500">
                Contact email defaults to <span className="font-mono">{defaultEmail}</span>.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="lucra-account-id">Lucra brand account ID</Label>
              <Input
                id="lucra-account-id"
                type="text"
                required
                placeholder="acct_01abc..."
                className="font-mono"
                value={lucraAccountId}
                onChange={(event) => setLucraAccountId(event.target.value)}
              />
              <p className="text-[11px] text-zinc-500">
                Must be accessible by your configured{" "}
                <span className="font-mono">LUCRA_API_KEY</span>.
              </p>
            </div>
          )}

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? (
              <>
                <Loader size={16} stroke={1.75} trigger="loop" />
                {mode === "create" ? "Provisioning brand…" : "Verifying brand…"}
              </>
            ) : (
              <>
                {mode === "create" ? "Create brand on Lucra" : "Link brand account"}
                <ArrowRight size={16} stroke={1.75} />
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
