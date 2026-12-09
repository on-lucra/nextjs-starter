import "server-only";

import { LucraError } from "@lucra/sdk";
import type { NextResponse } from "next/server";

import { type ApiErrorBody, jsonError } from "@/lib/http";

export function lucraErrorResponse(error: unknown): NextResponse<{ error: ApiErrorBody }> {
  if (error instanceof LucraError) {
    const body: ApiErrorBody = {
      code: error.code,
      message: error.message,
    };
    if (error.fix !== undefined) {
      body.fix = error.fix;
    }
    if (error.requestId !== undefined) {
      body.requestId = error.requestId;
    }
    if (error.reason !== undefined) {
      body.reason = error.reason;
    }
    if (error.capability !== undefined) {
      body.capability = error.capability;
    }
    if (error.grant !== undefined) {
      body.grant = error.grant;
    }

    const status = error.status >= 400 && error.status < 600 ? error.status : 502;
    return jsonError(body, status);
  }

  console.error("[lucra] unexpected error:", error);
  return jsonError(
    {
      code: "internal_error",
      message: "Something went wrong talking to Lucra.",
    },
    500,
  );
}
