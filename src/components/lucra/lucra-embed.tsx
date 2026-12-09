"use client";

import {
  loadLucra,
  LucraAds,
  type LucraComponentProps,
  type LucraEventDetail,
  LucraMessages,
  LucraOnboarding,
  LucraPayments,
  LucraPrograms,
  LucraProvider,
} from "@lucra/sdk/react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { z } from "zod";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Loader, Refresh } from "@/components/ui/icons";
import { brandConfig } from "@/config/brand";
import type { BrandEmbedComponent } from "@/validations/lucra";

const embedApiResponseSchema = z.object({
  data: z
    .object({
      clientSecret: z.string().min(1),
      expiresAt: z.string(),
      embedBaseUrl: z.string(),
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

const BRAND_EMBED_COMPONENTS_MAP: Record<
  BrandEmbedComponent,
  (props: LucraComponentProps) => React.JSX.Element
> = {
  onboarding: LucraOnboarding,
  programs: LucraPrograms,
  payments: LucraPayments,
  ads: LucraAds,
  messages: LucraMessages,
};

async function requestClientSecret(component: BrandEmbedComponent): Promise<string> {
  const response = await fetch("/api/lucra/embed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ components: [component] }),
  });

  const parsed = embedApiResponseSchema.safeParse(await response.json());
  if (!response.ok || !parsed.success || parsed.data.data === undefined) {
    const apiError = parsed.success ? parsed.data.error : undefined;
    const message = apiError?.message ?? "Failed to initialize Lucra embed.";
    const fix = apiError?.fix;
    throw new Error(fix !== undefined ? `${message} ${fix}` : message);
  }

  return parsed.data.data.clientSecret;
}

function LucraEmbedCanvas({
  component,
  embedBaseUrl,
  onReady,
  onError,
  onComplete,
}: {
  component: BrandEmbedComponent;
  embedBaseUrl: string;
  onReady: () => void;
  onError: (detail: LucraEventDetail) => void;
  onComplete: () => void;
}) {
  const lucra = useMemo(
    () =>
      loadLucra({
        baseUrl: embedBaseUrl,
        appearance: brandConfig.appearance,
        fetchClientSecret: () => requestClientSecret(component),
        renewClientSecret: () => requestClientSecret(component),
      }),
    [component, embedBaseUrl],
  );

  const Component = BRAND_EMBED_COMPONENTS_MAP[component];

  return (
    <LucraProvider lucra={lucra}>
      <Component onReady={onReady} onError={onError} onComplete={onComplete} className="w-full" />
    </LucraProvider>
  );
}

export function LucraEmbed({
  component,
  embedBaseUrl,
}: {
  component: BrandEmbedComponent;
  embedBaseUrl: string;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mountKey, setMountKey] = useState(0);

  const handleReady = useCallback(() => {
    setReady(true);
    setErrorMessage(null);
  }, []);

  const handleError = useCallback((detail: LucraEventDetail) => {
    setReady(true);
    setErrorMessage(
      detail.message ??
        "Could not load this Lucra module. Check that this app origin is listed under Embed origins on your Lucra API key.",
    );
  }, []);

  const handleComplete = useCallback(() => {
    if (component !== "onboarding") {
      return;
    }

    void fetch("/api/lucra/workspace", { method: "PATCH" }).finally(() => {
      router.push("/dashboard/programs");
      router.refresh();
    });
  }, [component, router]);

  function retry(): void {
    setReady(false);
    setErrorMessage(null);
    setMountKey((prev) => prev + 1);
  }

  return (
    <div className="space-y-4">
      {errorMessage !== null ? (
        <Alert title="Lucra embed error">
          <div className="space-y-2">
            <p>{errorMessage}</p>
            <Button variant="secondary" size="sm" onClick={retry}>
              <Refresh size={14} stroke={1.75} />
              Retry
            </Button>
          </div>
        </Alert>
      ) : null}

      <div className="relative min-h-[420px] overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-2xs">
        {!ready && errorMessage === null ? (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-white text-xs text-zinc-500">
            <Loader size={16} stroke={1.75} trigger="loop" />
            <span>Loading {component}…</span>
          </div>
        ) : null}

        <LucraEmbedCanvas
          key={mountKey}
          component={component}
          embedBaseUrl={embedBaseUrl}
          onReady={handleReady}
          onError={handleError}
          onComplete={handleComplete}
        />
      </div>
    </div>
  );
}
