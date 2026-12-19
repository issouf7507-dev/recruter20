import { NextRequest, NextResponse } from "next/server";
import { candidatRepository } from "@/lib/api/candidats";
import { requireActor, requireCandidatOwner } from "@/lib/api-access";
import { forbidden, notFound, withErrorHandler } from "@/lib/api-error";

type Ctx = { params: Promise<{ id: string }> };

/**
 * GET /api/candidats/[id] — profil complet.
 * Réservé au candidat lui-même et aux recruteurs. La page publique
 * /profil/[candidatId] utilise /api/candidats/[id]/public.
 */
export const GET = withErrorHandler(async (req, ctx) => {
  const { id } = await (ctx as Ctx).params;
  const actor = await requireActor(req);
  const isOwner = actor.candidatId === id;
  if (!isOwner && !actor.recruteurId) return forbidden();

  const candidat = await candidatRepository.findWithDetails(id);
  if (!candidat) return notFound("Candidat");

  // Un recruteur ne voit pas les candidatures envoyées à d'autres entreprises.
  const { applications, ...profil } = candidat;
  return NextResponse.json({
    success: true,
    data: isOwner ? candidat : profil,
  });
});

export const PUT = withErrorHandler(async (req, ctx) => {
  const request = req as NextRequest;
  const { id } = await (ctx as Ctx).params;
  await requireCandidatOwner(request, id);
  const body = await request.json();
  const candidat = await candidatRepository.update(id, body);
  return NextResponse.json({ success: true, data: candidat });
});
