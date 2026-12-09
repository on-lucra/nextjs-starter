import "server-only";

import { Lucra } from "@lucra/sdk";

import { getEnv } from "@/env";

const TEST_KEY_PATTERN = /^lucra_(?:test|sandbox)_/;

export type LucraEnvironment = "sandbox" | "live";

let cachedClient: Lucra | null = null;

export function getLucraEnvironment(): LucraEnvironment {
  return TEST_KEY_PATTERN.test(getEnv().LUCRA_API_KEY) ? "sandbox" : "live";
}

/**
 * Matches the SDK's automatic host selection so `@lucra/sdk/react` loads
 * iframes from the same environment as `LUCRA_API_KEY`.
 */
export function getLucraEmbedBaseUrl(): string {
  const env = getEnv();
  if (env.LUCRA_BASE_URL !== undefined) {
    return env.LUCRA_BASE_URL;
  }
  return getLucraEnvironment() === "sandbox"
    ? "https://api-sandbox.onlucra.com"
    : "https://api.onlucra.com";
}

export function getLucraClient(): Lucra {
  if (cachedClient !== null) {
    return cachedClient;
  }

  const env = getEnv();
  cachedClient = new Lucra(
    env.LUCRA_API_KEY,
    env.LUCRA_BASE_URL !== undefined ? { baseUrl: env.LUCRA_BASE_URL } : undefined,
  );
  return cachedClient;
}
