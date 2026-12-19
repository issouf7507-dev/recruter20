import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRecruteurAccess } from "@/lib/api-access";
import { badRequest, withErrorHandler } from "@/lib/api-error";

export const GET = withErrorHandler(async (req) => {
  const request = req as NextRequest;
  const recruteurId = request.nextUrl.searchParams.get("recruteurId");
  if (!recruteurId) return badRequest("recruteurId est requis");

  await requireRecruteurAccess(request, recruteurId);

  const collaborateurs = await prisma.collaborateur.findMany({
    where: { recruteurId },
    include: {
      invitation: { select: { accepted: true } },
      user: { select: { id: true, name: true, email: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: collaborateurs });
});
