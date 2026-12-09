import "server-only";

import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { brandWorkspace, type BrandWorkspace } from "@/db/schema";
import type { ProvisionWorkspaceInput } from "@/validations/lucra";

import { getLucraClient } from "./client";

export async function getBrandWorkspace(userId: string): Promise<BrandWorkspace | null> {
  const [workspace] = await getDb()
    .select()
    .from(brandWorkspace)
    .where(eq(brandWorkspace.userId, userId))
    .limit(1);

  return workspace ?? null;
}

/**
 * Creates a managed Lucra brand (`acct_…`) or verifies and links an existing
 * one, then persists the mapping for this operator.
 */
export async function provisionBrandWorkspace(params: {
  userId: string;
  email: string;
  input: ProvisionWorkspaceInput;
}): Promise<BrandWorkspace> {
  const existing = await getBrandWorkspace(params.userId);
  if (existing !== null) {
    return existing;
  }

  const lucra = getLucraClient();
  let lucraAccountId: string;
  let workspaceName: string;

  if (params.input.mode === "create") {
    const { data: brand } = await lucra.brands.create({
      body: {
        name: params.input.name,
        email: params.email,
      },
      headers: {
        "Idempotency-Key": `brand-provision-${params.userId}`,
      },
    });
    lucraAccountId = brand.id;
    workspaceName = brand.name;
  } else {
    const { data: brand } = await lucra.brands.retrieve({
      path: { id: params.input.lucraAccountId },
    });
    lucraAccountId = brand.id;
    workspaceName = brand.name;
  }

  const [created] = await getDb()
    .insert(brandWorkspace)
    .values({
      id: crypto.randomUUID(),
      userId: params.userId,
      name: workspaceName,
      lucraAccountId,
    })
    .onConflictDoNothing({ target: brandWorkspace.userId })
    .returning();

  if (created !== undefined) {
    return created;
  }

  const concurrent = await getBrandWorkspace(params.userId);
  if (concurrent === null) {
    throw new Error("Failed to persist brand workspace.");
  }
  return concurrent;
}

export async function markWorkspaceOnboardingComplete(userId: string): Promise<void> {
  await getDb()
    .update(brandWorkspace)
    .set({ onboardingCompletedAt: new Date() })
    .where(eq(brandWorkspace.userId, userId));
}
