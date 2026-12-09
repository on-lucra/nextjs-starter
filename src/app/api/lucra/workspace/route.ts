import { getSession } from "@/lib/auth/server";
import { jsonError, jsonOk, readJson } from "@/lib/http";
import { lucraErrorResponse } from "@/lib/lucra/errors";
import {
  getBrandWorkspace,
  markWorkspaceOnboardingComplete,
  provisionBrandWorkspace,
} from "@/lib/lucra/workspaces";
import { provisionWorkspaceSchema } from "@/validations/lucra";

export async function GET() {
  const session = await getSession();
  if (session === null) {
    return jsonError({ code: "unauthorized", message: "Sign in required." }, 401);
  }

  const workspace = await getBrandWorkspace(session.user.id);
  return jsonOk({ workspace });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (session === null) {
    return jsonError({ code: "unauthorized", message: "Sign in required." }, 401);
  }

  const body = await readJson(request, provisionWorkspaceSchema);
  if (!body.ok) {
    return body.response;
  }

  try {
    const workspace = await provisionBrandWorkspace({
      userId: session.user.id,
      email: session.user.email,
      input: body.data,
    });
    return jsonOk({ workspace }, 201);
  } catch (error) {
    return lucraErrorResponse(error);
  }
}

export async function PATCH() {
  const session = await getSession();
  if (session === null) {
    return jsonError({ code: "unauthorized", message: "Sign in required." }, 401);
  }

  await markWorkspaceOnboardingComplete(session.user.id);
  return jsonOk({ completed: true });
}
