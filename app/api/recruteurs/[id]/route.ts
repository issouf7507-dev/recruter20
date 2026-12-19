import { recruteurRepository } from "@/lib/api/recruteurs";
import { requireRecruteurAccess } from "@/lib/api-access";
import { withErrorHandler } from "@/lib/api-error";
import { NextRequest, NextResponse } from "next/server";

type Ctx = { params: Promise<{ id: string }> };

/** PUT — identité du titulaire du compte : lui seul peut la modifier. */
export const PUT = withErrorHandler(async (req, ctx) => {
  const { id } = await (ctx as Ctx).params;
  await requireRecruteurAccess(req, id, ["OWNER"]);
  const body = await (req as NextRequest).json();
  const { recruteur, user } =
    await recruteurRepository.updateRecruteurInformation(id, body);
  return NextResponse.json({
    success: true,
    data: { recruteur, user },
    message: "Recruteur information updated successfully",
  });
});
