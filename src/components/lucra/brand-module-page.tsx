import { LucraEmbed } from "@/components/lucra/lucra-embed";
import { getLucraEmbedBaseUrl } from "@/lib/lucra/client";
import { getBrandModule } from "@/lib/lucra/modules";
import type { BrandEmbedComponent } from "@/validations/lucra";

export function BrandModulePage({ component }: { component: BrandEmbedComponent }) {
  const meta = getBrandModule(component);

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">{meta.label}</h1>
        <p className="text-xs text-zinc-500">{meta.description}</p>
      </div>

      <LucraEmbed component={component} embedBaseUrl={getLucraEmbedBaseUrl()} />
    </div>
  );
}
