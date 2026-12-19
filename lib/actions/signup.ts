// app/actions/signup.ts
"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Utilisateur qui vient de s'inscrire (session ouverte par `signUp.email`).
 * Refuse tout compte déjà finalisé : sans cela, n'importe qui pourrait changer
 * le type d'un compte existant à partir de son email.
 */
async function requireNewUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Non autorisé");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, type: true },
  });
  if (!user || user.type) throw new Error("Inscription déjà finalisée");
  return user;
}

export async function completeSignupRecruteur(data: {
  description: string;
  type: "ENTREPRISE" | "PARTICULIER" | "ENTITE";
  firstName: string;
  lastName: string;
  companyName: string;
  phone: string;
}) {
  const newUser = await requireNewUser();
  await prisma.user.update({
    where: { id: newUser.id },
    data: {
      name: data.firstName + " " + data.lastName,
      type: "RECRUTEUR",
      recruteur: {
        create: {
          type: data.type || "ENTREPRISE",
          companyName: data.companyName,
          description: data.description,
          firstName: data.firstName,
          lastName: data.lastName,
          email: newUser.email,
          phone: data.phone,
        },
      },
    },
  });
}

export async function completeSignupCandidat(data: {
  nom: string;
  prenom: string;
  telephone: string;
  pays: string;
  dateNaissance: string;
  nationalite: string;
  situationFamiliale?: string;
  permisConduire?: string;
}) {
  // Valider et convertir la date de naissance
  let dateNaissanceValue: Date;
  if (data.dateNaissance && data.dateNaissance.trim() !== "") {
    const parsedDate = new Date(data.dateNaissance);
    if (isNaN(parsedDate.getTime())) {
      // Si la date est invalide, utiliser une date par défaut (18 ans)
      dateNaissanceValue = new Date();
      dateNaissanceValue.setFullYear(dateNaissanceValue.getFullYear() - 18);
    } else {
      dateNaissanceValue = parsedDate;
    }
  } else {
    // Si aucune date n'est fournie, utiliser une date par défaut (18 ans)
    dateNaissanceValue = new Date();
    dateNaissanceValue.setFullYear(dateNaissanceValue.getFullYear() - 18);
  }

  const newUser = await requireNewUser();
  await prisma.user.update({
    where: { id: newUser.id },
    data: {
      name: data.nom + " " + data.prenom,
      type: "CANDIDAT",
      candidat: {
        create: {
          nom: data.nom,
          prenom: data.prenom,
          telephone: data.telephone,
          pays: data.pays,
          dateNaissance: dateNaissanceValue,
          nationalite: data.nationalite,
          situationFamiliale: data.situationFamiliale,
          permisConduire: data.permisConduire,
        },
      },
    },
  });
}
