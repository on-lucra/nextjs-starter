import type { LucraAppearance } from "@lucra/sdk";

/**
 * Single place to white-label this starter.
 * `appearance` is forwarded directly to `@lucra/sdk/react` so embedded Lucra
 * surfaces match the host shell's accent color, corner radius, and theme.
 */
export const brandConfig = {
  name: "Acme Creator Ops",
  tagline: "Brand portal powered by Lucra",
  description:
    "Self-hosted brand workspace for managing creator programs, payouts, ads, and messages on Lucra.",
  appearance: {
    theme: "light",
    colors: {
      primary: "#0e1217",
    },
    radius: 12,
  } satisfies LucraAppearance,
} as const;
