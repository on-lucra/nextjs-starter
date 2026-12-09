import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { user } from "./auth";

/**
 * Maps an authenticated operator in this app to a managed Lucra brand (`acct_…`).
 * Extend this table or replace `userId` with an organization/team table when
 * adding multi-member access.
 */
export const brandWorkspace = pgTable("brand_workspace", {
  id: text().primaryKey(),
  userId: text()
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  name: text().notNull(),
  lucraAccountId: text().notNull().unique(),
  onboardingCompletedAt: timestamp({ withTimezone: true }),
  createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp({ withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

/**
 * Idempotency log for incoming Lucra webhooks (`evt_…`).
 * Storing the Lucra event ID as the primary key lets retries safely short-circuit.
 */
export const lucraWebhookEvent = pgTable(
  "lucra_webhook_event",
  {
    id: text().primaryKey(),
    type: text().notNull(),
    accountId: text(),
    payload: jsonb().$type<Record<string, unknown>>().notNull(),
    receivedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("lucra_webhook_event_type_idx").on(table.type),
    index("lucra_webhook_event_account_id_idx").on(table.accountId),
  ],
);

export type BrandWorkspace = typeof brandWorkspace.$inferSelect;
export type NewBrandWorkspace = typeof brandWorkspace.$inferInsert;
export type LucraWebhookEventRow = typeof lucraWebhookEvent.$inferSelect;
