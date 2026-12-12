import { z } from "zod";
import { authenticateService, requireScope } from "@/lib/integrations/auth";
import { createAutomationForWorkspace } from "@/lib/campaigns/create";
import { prisma } from "@/lib/db/client";
import { getCampaign, getCampaignStats, listCampaigns } from "@/lib/integrations/campaigns";
import { apiError, ApiError, checkOrigin } from "@/lib/integrations/http";

export async function GET(request: Request) {
  try {
    checkOrigin(request);
    const context = await authenticateService(request);
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (id !== null && !z.string().min(1).max(100).safeParse(id).success) throw new ApiError("Invalid campaign id");
    if (url.searchParams.has("stats") && !id) throw new ApiError("Campaign id required for stats");
    const data = id ? url.searchParams.has("stats") ? await getCampaignStats(context, id) : await getCampaign(context, id) : await listCampaigns(context);
    return Response.json({ data }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return apiError(error); }
}

/**
 * Growf Studio: create a campaign with a service key that has campaigns:write.
 * Same validation and defaults as the dashboard form.
 */
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    const context = await authenticateService(request);
    requireScope(context, "campaigns:write");
    let body: unknown;
    try { body = await request.json(); } catch { throw new ApiError("Invalid JSON body"); }
    const result = await createAutomationForWorkspace(context.workspaceId, body);
    return Response.json(result.body, { status: result.status, headers: { "Cache-Control": "no-store" } });
  } catch (error) { return apiError(error); }
}

/** Growf Studio: switch a campaign on or off. Body: { id, isActive }. */
export async function PATCH(request: Request) {
  try {
    checkOrigin(request);
    const context = await authenticateService(request);
    requireScope(context, "campaigns:write");
    const input = z.object({ id: z.string().min(1).max(100), isActive: z.boolean() }).strict().safeParse(await request.json().catch(() => null));
    if (!input.success) throw new ApiError("Invalid input");
    const updated = await prisma.automation.updateMany({ where: { id: input.data.id, workspaceId: context.workspaceId }, data: { isActive: input.data.isActive } });
    if (updated.count === 0) throw new ApiError("Campaign not found", 404);
    return Response.json({ data: { id: input.data.id, isActive: input.data.isActive } }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return apiError(error); }
}
