import { NextResponse } from "next/server";
import { conversationRepository } from "@/lib/api/conversations/repository";
import { requireCandidatOwner } from "@/lib/api-access";
import { withErrorHandler } from "@/lib/api-error";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withErrorHandler(async (req, ctx) => {
  const { id: candidatId } = await (ctx as Ctx).params;
  await requireCandidatOwner(req, candidatId);
  const conversations = await conversationRepository.findByCandidatId(candidatId);
  return NextResponse.json({ success: true, data: conversations });
});
