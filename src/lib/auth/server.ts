import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { getEnv } from "@/env";

function createAuth() {
  const env = getEnv();

  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    plugins: [nextCookies()],
  });
}

type AuthInstance = ReturnType<typeof createAuth>;

let cachedAuth: AuthInstance | null = null;

export function getAuth(): AuthInstance {
  if (cachedAuth === null) {
    cachedAuth = createAuth();
  }
  return cachedAuth;
}

export type Session = NonNullable<Awaited<ReturnType<AuthInstance["api"]["getSession"]>>>;

export async function getSession(): Promise<Session | null> {
  const session = await getAuth().api.getSession({
    headers: await headers(),
  });
  return session ?? null;
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (session === null) {
    redirect("/sign-in");
  }
  return session;
}
