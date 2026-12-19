import { NextResponse } from "next/server";
import { candidatRepository } from "@/lib/api/candidats";
import { requireRecruteur } from "@/lib/api-access";
import { withErrorHandler } from "@/lib/api-error";

export const GET = withErrorHandler(async (req) => {
  await requireRecruteur(req);
  const facets = await candidatRepository.getFacets();
  return NextResponse.json({ success: true, data: facets });
});
