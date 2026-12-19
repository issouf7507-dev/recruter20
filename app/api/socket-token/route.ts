import { NextRequest, NextResponse } from "next/server";
import { requireActor, requireConversationMember } from "@/lib/api-access";
import { withErrorHandler } from "@/lib/api-error";
import { createSocketToken } from "@/server/socket-token";

export const dynamic = "force-dynamic";

/**
 * GET /api/socket-token — jeton de connexion au temps réel (60 s).
 * Avec `?conversationId=`, jeton d'accès à cette conversation.
 */
export const GET = withErrorHandler(async (req) => {
  const conversationId = (req as NextRequest).nextUrl.searchParams.get("conversationId");
  const { userId, candidatId, recruteurId } = await requireActor(req);

  let token: string;
  if (conversationId) {
    const { senderId, senderType } = await requireConversationMember(req, conversationId);
    token = createSocketToken({ kind: "conversation", userId, conversationId, senderId, senderType });
  } else {
    token = createSocketToken({ kind: "user", userId, candidatId, recruteurId });
  }

  return NextResponse.json(
    { success: true, data: { token } },
    { headers: { "Cache-Control": "no-store" } },
  );
});
