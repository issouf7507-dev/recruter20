import { NextResponse } from "next/server";
import { candidatRepository } from "@/lib/api/candidats";
import { notFound, withErrorHandler } from "@/lib/api-error";

type Ctx = { params: Promise<{ id: string }> };

/**
 * GET /api/candidats/[id]/public — données de la page de profil partageable.
 * Route sans connexion : aucun email, téléphone, adresse, date de naissance
 * ni document.
 */
export const GET = withErrorHandler(async (_req, ctx) => {
  const { id } = await (ctx as Ctx).params;
  const candidat = await candidatRepository.findPublicProfile(id);
  if (!candidat) return notFound("Candidat");
  return NextResponse.json({ success: true, data: candidat });
});
