import { config } from "dotenv";
import { Server as SocketIOServer } from "socket.io";
import { createServer } from "http";
import { createSocketToken, verifySocketToken } from "./socket-token";

// Mêmes fichiers et même priorité que Next.js : les deux processus doivent
// partager le secret qui signe les jetons.
const mode = process.env.NODE_ENV === "production" ? "production" : "development";
config({ path: [`.env.${mode}.local`, ".env.local", `.env.${mode}`, ".env"], quiet: true });

// Échoue au démarrage, avec un message clair, si le secret est absent
createSocketToken({ kind: "internal" });

const PORT = parseInt(process.env.SOCKET_PORT || "3001", 10);

const httpServer = createServer();

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

interface MessageData {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: "CANDIDAT" | "RECRUTEUR";
  content: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Identité de l'utilisateur dans une conversation, issue du jeton vérifié. */
interface Membership {
  userId: string;
  userType: "CANDIDAT" | "RECRUTEUR";
}

const room = (conversationId: string) => `conversation:${conversationId}`;

// Aucune connexion sans jeton signé par Next.js
io.use((socket, next) => {
  const identity = verifySocketToken(socket.handshake.auth?.token);
  if (!identity || identity.kind === "conversation") {
    return next(new Error("Non autorisé"));
  }
  socket.data.identity = identity;
  next();
});

io.on("connection", (socket) => {
  const identity = socket.data.identity;

  // ── API Next.js : seule source des messages (déjà vérifiés et enregistrés) ──
  if (identity.kind === "internal") {
    socket.on(
      "send_message",
      (data: { message: MessageData; candidatId: string; recruteurId: string }) => {
        // Uniquement les deux participants, sur tous leurs onglets ouverts
        const participants = [
          `candidat:${data.candidatId}`,
          `recruteur:${data.recruteurId}`,
        ];
        io.to(participants).emit("new_message", data.message);
        io.to(participants).emit("conversation_updated", {
          conversationId: data.message.conversationId,
          lastMessage: data.message,
        });
      },
    );
    return;
  }

  // ── Utilisateurs ──
  if (identity.candidatId) socket.join(`candidat:${identity.candidatId}`);
  if (identity.recruteurId) socket.join(`recruteur:${identity.recruteurId}`);

  const memberships = new Map<string, Membership>();

  socket.on("join_conversation", (data?: { token?: string }) => {
    const access = verifySocketToken(data?.token);
    if (access?.kind !== "conversation" || access.userId !== identity.userId) return;

    memberships.set(access.conversationId, {
      userId: access.senderId,
      userType: access.senderType,
    });
    socket.join(room(access.conversationId));
  });

  socket.on("leave_conversation", (data?: { conversationId?: string }) => {
    if (!data?.conversationId) return;
    memberships.delete(data.conversationId);
    socket.leave(room(data.conversationId));
  });

  socket.on("typing", (data?: { conversationId?: string; isTyping?: boolean }) => {
    const member = data?.conversationId && memberships.get(data.conversationId);
    if (!data?.conversationId || !member) return;
    socket.to(room(data.conversationId)).emit("user_typing", {
      conversationId: data.conversationId,
      isTyping: !!data.isTyping,
      ...member,
    });
  });

  socket.on("message_read", (data?: { conversationId?: string; messageId?: string }) => {
    const member = data?.conversationId && memberships.get(data.conversationId);
    if (!data?.conversationId || !member) return;
    socket.to(room(data.conversationId)).emit("message_was_read", {
      conversationId: data.conversationId,
      messageId: data.messageId,
      readerId: member.userId,
    });
  });
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Serveur Socket.IO démarré sur le port ${PORT}`);
});

export { io, httpServer };
