import { recruteurRepository } from "@/lib/api/recruteurs";
import { requireRecruteurAccess } from "@/lib/api-access";
import { withErrorHandler } from "@/lib/api-error";
import { NextRequest, NextResponse } from "next/server";

type Ctx = { params: Promise<{ id: string }> };

/** PUT — fiche entreprise : titulaire ou collaborateur ADMIN. */
export const PUT = withErrorHandler(async (req, ctx) => {
  const { id } = await (ctx as Ctx).params;
  await requireRecruteurAccess(req, id, ["OWNER", "ADMIN"]);
  const body = await (req as NextRequest).json();
  const recruteur =
    await recruteurRepository.updateRecruteurInformationEntreprise(id, body);
  return NextResponse.json({
    success: true,
    data: recruteur,
    message: "Recruteur information updated successfully",
  });
});
