import { NextRequest, NextResponse } from "next/server";
import { conversationRepository } from "@/lib/api/conversations/repository";
import { requireRecruteurAccess } from "@/lib/api-access";
import { badRequest, notFound, withErrorHandler } from "@/lib/api-error";
import prisma from "@/lib/prisma";

export const GET = withErrorHandler(async (req) => {
  const request = req as NextRequest;
  const recruteurId = request.nextUrl.searchParams.get("recruteurId");
  if (!recruteurId) return badRequest("recruteurId est requis");
  await requireRecruteurAccess(request, recruteurId);
  const conversations = await conversationRepository.findByRecruteurId(recruteurId);
  return NextResponse.json({ success: true, data: conversations });
});

export const POST = withErrorHandler(async (req) => {
  const { jobOfferId, candidatId, recruteurId } = await (req as NextRequest).json();
  if (!jobOfferId || !candidatId || !recruteurId) {
    return badRequest("jobOfferId, candidatId et recruteurId sont requis");
  }
  await requireRecruteurAccess(req, recruteurId);

  // La conversation doit porter sur une offre de ce recruteur
  const offre = await prisma.jobOffer.findFirst({
    where: { id: jobOfferId, recruteurId },
    select: { id: true },
  });
  if (!offre) return notFound("Offre");

  const conversation = await conversationRepository.create({ jobOfferId, candidatId, recruteurId });
  return NextResponse.json({
    success: true,
    data: conversation,
    isNew: !conversation?.messages?.length,
  });
});
