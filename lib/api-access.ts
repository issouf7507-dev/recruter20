import { requireSession } from "@/lib/api-auth";
import { ApiError } from "@/lib/api-error";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Contrôle d'accès aux ressources.
 *
 * Règle : l'identité vient TOUJOURS de la session, relue en base. Un
 * `recruteurId`, `candidatId` ou `senderId` envoyé par le navigateur sert
 * uniquement à désigner une ressource, jamais à prouver un droit.
 */
export interface Actor {
  userId: string;
  /** Profil candidat de l'utilisateur, s'il en a un. */
  candidatId: string | null;
  /** Espace recruteur accessible : le sien, ou celui dont il est collaborateur. */
  recruteurId: string | null;
  /** `OWNER` pour le titulaire, sinon le rôle du collaborateur. */
  recruteurRole: "OWNER" | "ADMIN" | "USER" | "MANAGER" | "VIEWER" | null;
}

async function loadActor(userId: string): Promise<Actor> {
  const [candidat, recruteur, collaborateur] = await Promise.all([
    prisma.candidat.findUnique({ where: { userId }, select: { id: true } }),
    prisma.recruteur.findUnique({ where: { userId }, select: { id: true } }),
    prisma.collaborateur.findUnique({
      where: { userId },
      select: { recruteurId: true, role: true },
    }),
  ]);

  return {
    userId,
    candidatId: candidat?.id ?? null,
    recruteurId: recruteur?.id ?? collaborateur?.recruteurId ?? null,
    recruteurRole: recruteur ? "OWNER" : (collaborateur?.role ?? null),
  };
}

/** Utilisateur courant, ou `null` si la requête est anonyme (routes publiques). */
export async function getActor(req: Request): Promise<Actor | null> {
  const session = await auth.api.getSession({ headers: req.headers });
  return session?.user ? loadActor(session.user.id) : null;
}

/** Utilisateur courant ; 401 si non connecté. */
export async function requireActor(req: Request): Promise<Actor> {
  const session = await requireSession(req);
  return loadActor(session.user.id);
}

/** Exige que le profil candidat appartienne à l'utilisateur connecté. */
export async function requireCandidatOwner(req: Request, candidatId: string) {
  const actor = await requireActor(req);
  if (!actor.candidatId || actor.candidatId !== candidatId) {
    throw new ApiError(403, "Accès refusé");
  }
  return actor;
}

/** Exige un compte recruteur ou collaborateur. */
export async function requireRecruteur(req: Request) {
  const actor = await requireActor(req);
  if (!actor.recruteurId) {
    throw new ApiError(403, "Accès réservé aux recruteurs");
  }
  return { ...actor, recruteurId: actor.recruteurId };
}

/** Exige l'accès à cet espace recruteur précis (et un des rôles, si fournis). */
export async function requireRecruteurAccess(
  req: Request,
  recruteurId: string,
  roles?: NonNullable<Actor["recruteurRole"]>[],
) {
  const actor = await requireRecruteur(req);
  if (
    actor.recruteurId !== recruteurId ||
    (roles && !roles.includes(actor.recruteurRole!))
  ) {
    throw new ApiError(403, "Accès refusé");
  }
  return actor;
}

/** Exige que la candidature porte sur une offre du recruteur connecté. */
export async function requireApplicationRecruteur(
  req: Request,
  applicationId: string,
) {
  const actor = await requireRecruteur(req);
  const application = await prisma.application.findFirst({
    where: { id: applicationId, jobOffer: { recruteurId: actor.recruteurId } },
    select: { id: true },
  });
  if (!application) throw new ApiError(404, "Candidature introuvable");
  return actor;
}

/**
 * Exige de participer à la conversation. Retourne le rôle et l'identifiant de
 * l'expéditeur à utiliser : ils ne sont jamais lus dans le corps de la requête.
 */
export async function requireConversationMember(
  req: Request,
  conversationId: string,
) {
  const actor = await requireActor(req);
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, candidatId: true, recruteurId: true },
  });

  if (conversation && conversation.candidatId === actor.candidatId) {
    return { conversation, senderType: "CANDIDAT" as const, senderId: conversation.candidatId };
  }
  if (conversation && conversation.recruteurId === actor.recruteurId) {
    return { conversation, senderType: "RECRUTEUR" as const, senderId: conversation.recruteurId };
  }
  // Même réponse que la conversation existe ou non.
  throw new ApiError(404, "Conversation introuvable");
}
