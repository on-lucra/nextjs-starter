import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.url("DATABASE_URL must be a valid PostgreSQL connection URL"),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.url("BETTER_AUTH_URL must be a valid URL"),
  NEXT_PUBLIC_APP_URL: z.url("NEXT_PUBLIC_APP_URL must be a valid URL"),
  LUCRA_API_KEY: z
    .string()
    .min(1, "LUCRA_API_KEY is required")
    .refine(
      (key) => /^lucra_(?:test|sandbox|live)_/.test(key),
      "LUCRA_API_KEY must start with lucra_test_, lucra_sandbox_, or lucra_live_",
    ),
  LUCRA_BASE_URL: z.url("LUCRA_BASE_URL must be a valid URL").optional(),
  LUCRA_WEBHOOK_SECRET: z.string().min(1).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Validated server environment variables. Lazily parsed once per process so
 * build-time module evaluation never requires runtime secrets.
 */
export function getEnv(): ServerEnv {
  if (cachedEnv !== null) {
    return cachedEnv;
  }

  const parsed = serverEnvSchema.safeParse({
    NODE_ENV: process.env["NODE_ENV"],
    DATABASE_URL: process.env["DATABASE_URL"],
    BETTER_AUTH_SECRET: process.env["BETTER_AUTH_SECRET"],
    BETTER_AUTH_URL: process.env["BETTER_AUTH_URL"],
    NEXT_PUBLIC_APP_URL: process.env["NEXT_PUBLIC_APP_URL"],
    LUCRA_API_KEY: process.env["LUCRA_API_KEY"],
    LUCRA_BASE_URL: process.env["LUCRA_BASE_URL"] || undefined,
    LUCRA_WEBHOOK_SECRET: process.env["LUCRA_WEBHOOK_SECRET"] || undefined,
  });

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${details}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}
