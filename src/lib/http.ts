import { NextResponse } from "next/server";
import type { z } from "zod";

export interface ApiErrorBody {
  code: string;
  message: string;
  fix?: string;
  requestId?: string;
  reason?: string;
  capability?: string;
  grant?: string;
  fieldErrors?: Record<string, string[]>;
}

export function jsonOk<T>(data: T, status = 200): NextResponse<{ data: T }> {
  return NextResponse.json({ data }, { status });
}

export function jsonError(
  error: ApiErrorBody,
  status: number,
): NextResponse<{ error: ApiErrorBody }> {
  return NextResponse.json({ error }, { status });
}

export async function readJson<Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
): Promise<
  | { ok: true; data: z.infer<Schema> }
  | { ok: false; response: NextResponse<{ error: ApiErrorBody }> }
> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return {
      ok: false,
      response: jsonError(
        { code: "invalid_json", message: "Request body must be valid JSON." },
        400,
      ),
    };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "_root";
      const existing = fieldErrors[key] ?? [];
      existing.push(issue.message);
      fieldErrors[key] = existing;
    }

    return {
      ok: false,
      response: jsonError(
        {
          code: "validation_error",
          message: "Request validation failed.",
          fieldErrors,
        },
        400,
      ),
    };
  }

  return { ok: true, data: parsed.data };
}
