import { z } from "zod";

export const BRAND_EMBED_COMPONENTS = [
  "onboarding",
  "programs",
  "payments",
  "ads",
  "messages",
] as const;

export type BrandEmbedComponent = (typeof BRAND_EMBED_COMPONENTS)[number];

export const brandEmbedComponentSchema = z.enum(BRAND_EMBED_COMPONENTS);

export const brandOnboardingOptionalStepSchema = z.enum(["payment_method"]);

export const createEmbedRequestSchema = z.object({
  components: z.array(brandEmbedComponentSchema).min(1).max(BRAND_EMBED_COMPONENTS.length),
  optionalSteps: z.array(brandOnboardingOptionalStepSchema).optional(),
});

export const provisionWorkspaceSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("create"),
    name: z.string().trim().min(2, "Brand name must be at least 2 characters").max(80),
  }),
  z.object({
    mode: z.literal("link"),
    lucraAccountId: z
      .string()
      .trim()
      .regex(/^acct_[A-Za-z0-9_-]+$/, "Must be a Lucra brand account ID starting with acct_"),
  }),
]);

export const lucraWebhookEventSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  createdAt: z.string().min(1),
  account: z.string().nullable(),
  data: z.record(z.string(), z.string()),
});

export type CreateEmbedRequest = z.infer<typeof createEmbedRequestSchema>;
export type ProvisionWorkspaceInput = z.infer<typeof provisionWorkspaceSchema>;
export type LucraWebhookPayload = z.infer<typeof lucraWebhookEventSchema>;
