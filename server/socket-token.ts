import { createHmac, timingSafeEqual } from "crypto";

/**
 * Jetons courts entre Next.js et le serveur Socket.IO.
 *
 * Le serveur Socket.IO n'a accès ni à la base ni au cookie de session : il fait
 * confiance à un jeton signé par Next.js, qui a vérifié la session.
 * Ce fichier est compilé avec server/socket.ts : pas d'import "@/…" ici.
 */
export type SocketTokenPayload =
  /** Connexion d'un utilisateur : donne accès à ses propres événements. */
  | {
      kind: "user";
      userId: string;
      candidatId: string | null;
      recruteurId: string | null;
    }
  /** Accès à une conversation dont l'utilisateur est membre. */
  | {
      kind: "conversation";
      userId: string;
      conversationId: string;
      senderId: string;
      senderType: "CANDIDAT" | "RECRUTEUR";
    }
  /** Connexion de l'API Next.js, seule autorisée à diffuser des messages. */
  | { kind: "internal" };

const TTL_MS = 60 * 1000;

function sign(body: string): string {
  const secret = process.env.SOCKET_SECRET || process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error("SOCKET_SECRET ou BETTER_AUTH_SECRET est requis");
  }
  return createHmac("sha256", secret)
    .update(`ylsix-socket:${body}`)
    .digest("base64url");
}

export function createSocketToken(payload: SocketTokenPayload): string {
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + TTL_MS }),
  ).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifySocketToken(token: unknown): SocketTokenPayload | null {
  if (typeof token !== "string") return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = Buffer.from(sign(body));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }

  const payload = JSON.parse(Buffer.from(body, "base64url").toString());
  return payload.exp > Date.now() ? payload : null;
}
