import "server-only";

import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres, { type Sql } from "postgres";

import { getEnv } from "@/env";

import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

declare global {
  var lucraSql: Sql | undefined;
  var lucraDb: Database | undefined;
}

export function getDb(): Database {
  if (globalThis.lucraDb !== undefined) {
    return globalThis.lucraDb;
  }

  const sql = globalThis.lucraSql ?? postgres(getEnv().DATABASE_URL, { max: 10 });
  const db = drizzle(sql, { schema, casing: "snake_case" });

  globalThis.lucraSql = sql;
  globalThis.lucraDb = db;

  return db;
}
