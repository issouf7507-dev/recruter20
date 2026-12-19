import { NextRequest, NextResponse } from "next/server";
import { collaborateurRepository } from "@/lib/api/collaborateur/repository";
import { requireSession } from "@/lib/api-auth";
import { forbidden, notFound, withErrorHandler } from "@/lib/api-error";

/** GET /api/collaborateur — profil collaborateur de l'utilisateur connecté, et lui seul. */
export const GET = withErrorHandler(async (req) => {
  const request = req as NextRequest;
  const session = await requireSession(request);
  const userId = request.nextUrl.searchParams.get("userId");
  if (userId && userId !== session.user.id) return forbidden();

  const collaborateur = await collaborateurRepository.findByUserId(session.user.id);
  if (!collaborateur) return notFound("Collaborateur");
  return NextResponse.json({ success: true, data: collaborateur });
});
