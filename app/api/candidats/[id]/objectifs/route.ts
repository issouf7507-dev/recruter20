import { NextResponse } from "next/server";
import { objectifService } from "@/lib/api/objectifs";
import { requireCandidatOwner } from "@/lib/api-access";
import { withErrorHandler } from "@/lib/api-error";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withErrorHandler(async (req, ctx) => {
  const { id: candidatId } = await (ctx as Ctx).params;
  await requireCandidatOwner(req, candidatId);
  const objectifs = await objectifService.getObjectifsByCandidatId(candidatId);
  return NextResponse.json(objectifs);
});
