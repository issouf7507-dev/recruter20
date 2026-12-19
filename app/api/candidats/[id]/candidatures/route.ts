import { NextResponse } from "next/server";
import { applicationService } from "@/lib/api/candidatures";
import { requireCandidatOwner } from "@/lib/api-access";
import { withErrorHandler } from "@/lib/api-error";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withErrorHandler(async (req, ctx) => {
  const { id } = await (ctx as Ctx).params;
  await requireCandidatOwner(req, id);
  const applications = await applicationService.getApplicationsByCandidatId(id);
  return NextResponse.json({ success: true, data: applications });
});
