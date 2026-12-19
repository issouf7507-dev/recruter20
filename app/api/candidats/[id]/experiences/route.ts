import { NextResponse } from "next/server";
import { experienceService } from "@/lib/api/experiences";
import { requireCandidatOwner } from "@/lib/api-access";
import { withErrorHandler } from "@/lib/api-error";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withErrorHandler(async (req, ctx) => {
  const { id } = await (ctx as Ctx).params;
  await requireCandidatOwner(req, id);
  const experiences = await experienceService.getExperiencesByCandidatId(id);
  return NextResponse.json({ success: true, data: experiences });
});
