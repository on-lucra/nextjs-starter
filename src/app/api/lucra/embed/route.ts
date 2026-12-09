import { brandConfig } from "@/config/brand";
import { getSession } from "@/lib/auth/server";
import { jsonError, jsonOk, readJson } from "@/lib/http";
import { getLucraClient, getLucraEmbedBaseUrl } from "@/lib/lucra/client";
import { lucraErrorResponse } from "@/lib/lucra/errors";
import { getBrandWorkspace } from "@/lib/lucra/workspaces";
import { createEmbedRequestSchema } from "@/validations/lucra";

export async function POST(request: Request) {
  const session = await getSession();
  if (session === null) {
    return jsonError({ code: "unauthorized", message: "Sign in required." }, 401);
  }

  const workspace = await getBrandWorkspace(session.user.id);
  if (workspace === null) {
    return jsonError(
      {
        code: "workspace_required",
        message: "Connect or create a brand workspace before opening Lucra embeds.",
      },
      400,
    );
  }

  const body = await readJson(request, createEmbedRequestSchema);
  if (!body.ok) {
    return body.response;
  }

  try {
    const embedBody = {
      components: body.data.components,
      email: session.user.email,
      appearance: brandConfig.appearance,
      ...(body.data.optionalSteps !== undefined ? { optionalSteps: body.data.optionalSteps } : {}),
    };

    const { data: embed } = await getLucraClient()
      .as(workspace.lucraAccountId)
      .embeds.create({ body: embedBody });

    return jsonOk({
      id: embed.id,
      clientSecret: embed.clientSecret,
      expiresAt: embed.expiresAt,
      embedBaseUrl: getLucraEmbedBaseUrl(),
    });
  } catch (error) {
    return lucraErrorResponse(error);
  }
}
