import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

type BadgeTone = "neutral" | "amber" | "emerald";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "border-zinc-200 bg-zinc-100/80 text-zinc-700",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  tone?: BadgeTone;
}

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-tight",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  );
}
