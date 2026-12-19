import { NextRequest, NextResponse } from "next/server";
import { recruteurRepository } from "@/lib/api/recruteurs/repository";
import { requireSession } from "@/lib/api-auth";
import { forbidden, notFound, withErrorHandler } from "@/lib/api-error";

/** GET /api/recruteurs — profil recruteur de l'utilisateur connecté, et lui seul. */
export const GET = withErrorHandler(async (req) => {
  const request = req as NextRequest;
  const session = await requireSession(request);
  const userId = request.nextUrl.searchParams.get("userId");
  if (userId && userId !== session.user.id) return forbidden();

  const recruteur = await recruteurRepository.findByUserId(session.user.id);
  if (!recruteur) return notFound("Recruteur");
  return NextResponse.json({ success: true, data: recruteur });
});
