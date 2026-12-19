"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Profil candidat de l'utilisateur connecté.
 * Une Server Action est appelable par n'importe qui : l'identité vient de la
 * session, jamais d'un paramètre.
 */
export async function getCandidat() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  return prisma.candidat.findUnique({
    where: { userId: session.user.id },
    include: {
      candidatCompetences: true,
      certifications: true,
      niveauEtude: true,
      user: {
        select: { id: true, name: true, email: true, image: true, type: true },
      },
    },
  });
}
