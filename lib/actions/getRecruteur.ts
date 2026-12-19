"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

const userSelect = {
  select: { id: true, name: true, email: true, image: true, type: true },
} as const;

/**
 * Profil collaborateur ou recruteur de l'utilisateur connecté.
 * L'identité vient de la session, jamais d'un paramètre.
 */
export async function getRecruteur() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;
  const userId = session.user.id;

  const collaborateur = await prisma.collaborateur.findUnique({
    where: { userId },
    include: { user: userSelect },
  });
  if (collaborateur) return collaborateur;

  return prisma.recruteur.findUnique({
    where: { userId },
    include: { user: userSelect },
  });
}
