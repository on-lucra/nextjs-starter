import { createHmac, timingSafeEqual } from "node:crypto";

import { getDb } from "@/db";
import { lucraWebhookEvent } from "@/db/schema";
import { getEnv } from "@/env";
import { jsonError, jsonOk } from "@/lib/http";
import { lucraWebhookEventSchema, type LucraWebhookPayload } from "@/validations/lucra";

const MAX_WEBHOOK_AGE_SECONDS = 300;

/**
 * Verifies Lucra's `Lucra-Signature` header (`t=<seconds>,v1=<hex>`), where
 * `v1` is HMAC-SHA256 of `<t>.<rawBody>` keyed with your `whsec_…` secret.
 * See https://www.onlucra.com/docs/webhooks
 */
function verifyLucraWebhook(rawBody: string, header: string | null, secret: string): boolean {
  if (header === null || header.length === 0) {
    return false;
  }

  let timestamp: string | undefined;
  let signature: string | undefined;

  for (const part of header.split(",")) {
    const [key, value] = part.split("=");
    if (key?.trim() === "t") {
      timestamp = value?.trim();
    } else if (key?.trim() === "v1") {
      signature = value?.trim();
    }
  }

  if (timestamp === undefined || signature === undefined) {
    return false;
  }

  const parsedTimestamp = Number(timestamp);
  if (
    !Number.isFinite(parsedTimestamp) ||
    Math.abs(Date.now() / 1000 - parsedTimestamp) > MAX_WEBHOOK_AGE_SECONDS
  ) {
    return false;
  }

  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  const providedBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expected);

  return providedBuf.length === expectedBuf.length && timingSafeEqual(providedBuf, expectedBuf);
}

async function handleLucraEvent(event: LucraWebhookPayload): Promise<void> {
  // Extend this switch with your domain logic. Fetch full records via
  // `getLucraClient().as(event.account)` using the IDs in `event.data`.
  switch (event.type) {
    case "brand.updated":
    case "connection.connected":
    case "connection.expired":
    case "application.created":
    case "application.approved":
    case "submission.created":
    case "submission.approved":
    case "payment.succeeded":
    case "payment.failed":
    case "campaign.live":
    case "campaign.needs_attention":
    case "ad.rejected":
    case "message.created":
      return;
    default:
      // New event types can be added over time: safely ignore unhandled ones.
      return;
  }
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const webhookSecret = getEnv().LUCRA_WEBHOOK_SECRET;

  if (webhookSecret !== undefined) {
    const signature = request.headers.get("lucra-signature");
    if (!verifyLucraWebhook(rawBody, signature, webhookSecret)) {
      return jsonError({ code: "invalid_signature", message: "Invalid Lucra-Signature." }, 401);
    }
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return jsonError({ code: "invalid_json", message: "Webhook body must be valid JSON." }, 400);
  }

  const parsed = lucraWebhookEventSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return jsonError(
      { code: "invalid_payload", message: "Unexpected webhook payload shape." },
      400,
    );
  }

  const event = parsed.data;
  const eventId = request.headers.get("lucra-event-id") ?? event.id;

  const inserted = await getDb()
    .insert(lucraWebhookEvent)
    .values({
      id: eventId,
      type: event.type,
      accountId: event.account,
      payload: event,
    })
    .onConflictDoNothing({ target: lucraWebhookEvent.id })
    .returning({ id: lucraWebhookEvent.id });

  // Duplicate delivery: acknowledge 2xx without re-running side effects.
  if (inserted.length === 0) {
    return jsonOk({ received: true, duplicate: true });
  }

  await handleLucraEvent(event);
  return jsonOk({ received: true, duplicate: false });
}
