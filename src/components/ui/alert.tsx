import type { ReactNode } from "react";

import { AlertCircle } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type AlertTone = "error" | "info";

const TONE_CLASSES: Record<AlertTone, string> = {
  error: "border-red-200 bg-red-50/70 text-red-900",
  info: "border-zinc-200 bg-zinc-50 text-zinc-800",
};

export function Alert({
  tone = "error",
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-xs leading-relaxed",
        TONE_CLASSES[tone],
        className,
      )}
    >
      <AlertCircle size={16} stroke={1.75} className="mt-0.5 shrink-0" />
      <div className="min-w-0 space-y-0.5">
        {title !== undefined ? <p className="font-medium">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
