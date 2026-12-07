"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  IconSearch,
  IconSend,
  IconCheck,
  IconChecks,
  IconBriefcase,
  IconMapPin,
  IconArrowLeft,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { MessageCircle } from "lucide-react";
import { useSocket } from "@/lib/hooks/use-socket";
import type { MessageData } from "@/lib/socket";

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: "CANDIDAT" | "RECRUTEUR";
  content: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Conversation {
  id: string;
  jobOfferId: string;
  candidatId: string;
  recruteurId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  recruteur: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    companyName: string | null;
    logo: string | null;
    type: string;
  };
  jobOffer: {
    id: string;
    title: string;
    company: string | null;
    location: string | null;
  };
  messages: Message[];
}

interface MessagesSectionProps {
  candidatId?: string;
}

export function MessagesSection({ candidatId }: MessagesSectionProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Callback pour gérer les nouveaux messages en temps réel
  const handleNewMessage = useCallback(
    (message: MessageData) => {
      // Ajouter le message s'il appartient à la conversation sélectionnée
      if (message.conversationId === selectedConversation?.id) {
        setMessages((prev) => {
          // Éviter les doublons
          if (prev.some((m) => m.id === message.id)) {
            return prev;
          }
          return [...prev, message];
        });
      }
    },
    [selectedConversation?.id]
  );

  // Callback pour les mises à jour de conversation (liste des conversations)
  const handleConversationUpdate = useCallback(() => {
    loadConversations();
  }, [candidatId]);

  // Hook Socket.IO pour les messages en temps réel
  const {
    isConnected,
    isTyping,
    handleTypingStart,
    handleTypingStop,
    sendMessage,
  } = useSocket({
    conversationId: selectedConversation?.id,
    userId: candidatId,
    userType: "CANDIDAT",
    onNewMessage: handleNewMessage,
    onConversationUpdate: handleConversationUpdate,
  });

  useEffect(() => {
    if (candidatId) {
      loadConversations();
    }
  }, [candidatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadConversations = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/candidats/${candidatId}/conversations`
      );
      const result = await response.json();

      if (result.success) {
        setConversations(result.data);
        if (result.data.length > 0 && !selectedConversation) {
          handleConversationSelect(result.data[0]);
        }
      } else {
        toast.error("Erreur lors du chargement des conversations");
      }
    } catch (error) {
      console.error("Error loading conversations:", error);
      toast.error("Erreur lors du chargement des conversations");
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const response = await fetch(
        `/api/conversations/${conversationId}/messages`
      );
      const result = await response.json();

      if (result.success) {
        setMessages(result.data);
      } else {
        toast.error("Erreur lors du chargement des messages");
      }
    } catch (error) {
      console.error("Error loading messages:", error);
      toast.error("Erreur lors du chargement des messages");
    }
  };

  const handleConversationSelect = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setShowChat(true);
    loadMessages(conversation.id);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !candidatId) {
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch(
        `/api/conversations/${selectedConversation.id}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            senderId: candidatId,
            senderType: "CANDIDAT",
            content: newMessage,
          }),
        }
      );

      const result = await response.json();

      if (result.success) {
        setMessages((prev) => [...prev, result.data]);
        setNewMessage("");
        loadConversations();
      } else {
        toast.error("Erreur lors de l'envoi du message");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Erreur lors de l'envoi du message");
    } finally {
      setIsSending(false);
    }
  };

  const getStatusIcon = (message: Message) => {
    if (message.senderType === "CANDIDAT") {
      if (message.isRead) {
        return <IconChecks className="h-3.5 w-3.5" style={{ color: "var(--y-primary-700)" }} />;
      }
      return <IconCheck className="h-3.5 w-3.5" />;
    }
    return null;
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const formatLastMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInMinutes < 1) return "À l'instant";
    if (diffInMinutes < 60) return `${diffInMinutes} min`;
    if (diffInHours < 24) return `${diffInHours}h`;
    if (diffInDays === 1) return "Hier";
    if (diffInDays < 7) return `${diffInDays}j`;
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
    });
  };

  const getRecruteurName = (recruteur: Conversation["recruteur"]) => {
    if (recruteur.type === "ENTREPRISE" && recruteur.companyName) {
      return recruteur.companyName;
    }
    if (recruteur.firstName && recruteur.lastName) {
      return `${recruteur.firstName} ${recruteur.lastName}`;
    }
    return "Recruteur";
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const filteredConversations = conversations.filter(
    (conv) =>
      getRecruteurName(conv.recruteur)
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      conv.jobOffer.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Regroupe les messages par jour pour afficher des séparateurs de date
  const dayLabel = (iso: string) => {
    const d = new Date(iso);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return "Aujourd'hui";
    if (d.toDateString() === yesterday.toDateString()) return "Hier";
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  };

  const isUnread = (conv: Conversation) => {
    const last = conv.messages?.[0];
    return !!last && last.senderType === "RECRUTEUR" && !last.isRead;
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-3">
        <div className="yl-skel h-[420px]" style={{ borderRadius: 28 }} />
        <div className="yl-skel h-[420px] hidden lg:block" style={{ borderRadius: 28 }} />
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="rounded-[28px] py-16 px-6 text-center" style={{ background: "var(--y-bg-soft)" }}>
        <span className="w-14 h-14 mx-auto rounded-full flex items-center justify-center" style={{ background: "var(--y-bg-pure)", color: "var(--y-ink-3)" }}>
          <MessageCircle className="h-6 w-6" />
        </span>
        <h3 className="mt-5 text-xl font-medium tracking-[-0.03em]" style={{ color: "var(--y-ink)" }}>Aucune conversation</h3>
        <p className="mt-2 text-[14px] max-w-sm mx-auto" style={{ color: "var(--y-ink-3)" }}>
          Quand un recruteur vous écrira à propos d&apos;une candidature, la conversation apparaîtra ici.
        </p>
      </div>
    );
  }

  const typing = Object.values(isTyping).some(Boolean);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-3 h-[calc(100vh-9rem)] min-h-[520px]">
      {/* ── Liste des conversations ── */}
      <aside
        className={`${showChat ? "hidden lg:flex" : "flex"} flex-col rounded-[28px] overflow-hidden`}
        style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
      >
        <div className="p-5 pb-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-medium tracking-[-0.03em]" style={{ color: "var(--y-ink)" }}>Conversations</h2>
            <span className="text-[12px]" style={{ color: "var(--y-ink-3)" }}>{conversations.length}</span>
          </div>
          <div className="mt-4 relative">
            <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "var(--y-ink-3)" }} />
            <input
              placeholder="Entreprise ou offre…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 rounded-full pl-10 pr-4 text-[14px] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--y-ink)]"
              style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {filteredConversations.map((conversation) => {
            const name = getRecruteurName(conversation.recruteur);
            const lastMessage = conversation.messages?.[0];
            const active = selectedConversation?.id === conversation.id;
            const unread = isUnread(conversation) && !active;
            return (
              <button
                key={conversation.id}
                onClick={() => handleConversationSelect(conversation)}
                className="w-full text-left flex items-start gap-3 rounded-[20px] p-3 transition-colors"
                style={{ background: active ? "var(--y-bg-ink)" : "transparent" }}
              >
                <span
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[13px] font-semibold shrink-0"
                  style={active ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}
                >
                  {getInitials(name)}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center justify-between gap-2">
                    <span className={`text-[14px] truncate ${unread ? "font-semibold" : "font-medium"}`} style={{ color: active ? "#fff" : "var(--y-ink)" }}>{name}</span>
                    {lastMessage && (
                      <span className="text-[11px] shrink-0" style={{ color: active ? "rgba(255,255,255,0.5)" : "var(--y-ink-3)" }}>
                        {formatLastMessageTime(lastMessage.createdAt)}
                      </span>
                    )}
                  </span>
                  <span className="block text-[12px] truncate" style={{ color: active ? "var(--y-lime)" : "var(--y-primary-700)" }}>{conversation.jobOffer.title}</span>
                  <span className="mt-1 flex items-center gap-2">
                    <span className="flex-1 text-[13px] truncate" style={{ color: active ? "rgba(255,255,255,0.65)" : unread ? "var(--y-ink)" : "var(--y-ink-3)" }}>
                      {lastMessage ? (lastMessage.senderType === "CANDIDAT" ? "Vous : " : "") + lastMessage.content : "Aucun message"}
                    </span>
                    {unread && <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: "var(--y-lime-600)" }} aria-label="Non lu" />}
                  </span>
                </span>
              </button>
            );
          })}
          {filteredConversations.length === 0 && (
            <p className="px-3 py-6 text-center text-[13px]" style={{ color: "var(--y-ink-3)" }}>Aucun résultat pour « {searchTerm} »</p>
          )}
        </div>
      </aside>

      {/* ── Fil de discussion ── */}
      <section
        className={`${showChat ? "flex" : "hidden lg:flex"} flex-col rounded-[28px] overflow-hidden min-h-0`}
        style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
      >
        {selectedConversation ? (
          <>
            <header className="flex items-center gap-3 px-4 md:px-6 py-4" style={{ borderBottom: "1px solid var(--y-line)" }}>
              <button
                onClick={() => setShowChat(false)}
                className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}
                aria-label="Retour aux conversations"
              >
                <IconArrowLeft className="h-4 w-4" />
              </button>
              <span className="w-11 h-11 rounded-full flex items-center justify-center text-[13px] font-semibold shrink-0" style={{ background: "var(--y-bg-ink)", color: "var(--y-lime)" }}>
                {getInitials(getRecruteurName(selectedConversation.recruteur))}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-[15px] font-medium tracking-[-0.015em] truncate" style={{ color: "var(--y-ink)" }}>
                  {getRecruteurName(selectedConversation.recruteur)}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 text-[12.5px]" style={{ color: "var(--y-ink-3)" }}>
                  <a href={`/offres/${selectedConversation.jobOffer.id}`} className="inline-flex items-center gap-1 hover:underline" style={{ color: "var(--y-primary-700)" }}>
                    <IconBriefcase className="h-3.5 w-3.5" />
                    {selectedConversation.jobOffer.title}
                  </a>
                  {selectedConversation.jobOffer.location && (
                    <span className="inline-flex items-center gap-1"><IconMapPin className="h-3.5 w-3.5" />{selectedConversation.jobOffer.location}</span>
                  )}
                </div>
              </div>
              <span
                className="hidden sm:inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-[11px]"
                style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-3)" }}
                title={isConnected ? "Connecté en temps réel" : "Non connecté"}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: isConnected ? "var(--y-lime-600)" : "var(--y-ink-4)" }} />
                {isConnected ? "En direct" : "Hors ligne"}
              </span>
            </header>

            <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5" style={{ background: "linear-gradient(180deg, var(--y-bg) 0%, var(--y-bg-pure) 100%)" }}>
              <div className="flex flex-col gap-2 max-w-3xl mx-auto">
                {messages.map((message, i) => {
                  const isOwn = message.senderType === "CANDIDAT";
                  const prev = messages[i - 1];
                  const newDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(message.createdAt).toDateString();
                  const grouped = !!prev && !newDay && prev.senderType === message.senderType;
                  return (
                    <div key={message.id}>
                      {newDay && (
                        <div className="flex justify-center my-3">
                          <span className="text-[11px] font-mono uppercase tracking-[0.1em] px-3 py-1 rounded-full" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-3)" }}>
                            {dayLabel(message.createdAt)}
                          </span>
                        </div>
                      )}
                      <div className={`flex ${isOwn ? "justify-end" : "justify-start"} ${grouped ? "" : "mt-2"}`}>
                        <div className="max-w-[80%] md:max-w-[70%]">
                          <div
                            className={`px-4 py-2.5 text-[14.5px] leading-relaxed whitespace-pre-wrap break-words ${isOwn ? "rounded-[20px] rounded-br-md" : "rounded-[20px] rounded-bl-md"}`}
                            style={isOwn ? { background: "var(--y-bg-ink)", color: "#fff" } : { background: "var(--y-bg-pure)", color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
                          >
                            {message.content}
                          </div>
                          <div className={`mt-1 flex items-center gap-1 text-[11px] ${isOwn ? "justify-end" : ""}`} style={{ color: "var(--y-ink-3)" }}>
                            {formatTime(message.createdAt)}
                            {isOwn && getStatusIcon(message)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {typing && (
                  <div className="flex items-center gap-1.5 mt-2 px-4 py-3 w-fit rounded-[20px] rounded-bl-md" style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }} aria-label="En train d'écrire">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: "var(--y-ink-3)", animationDelay: `${d * 120}ms` }} />
                    ))}
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleTypingStop();
                handleSendMessage();
              }}
              className="p-3 md:p-4"
              style={{ borderTop: "1px solid var(--y-line)" }}
            >
              <div className="flex items-end gap-2 max-w-3xl mx-auto">
                <textarea
                  rows={1}
                  placeholder="Écrire un message…"
                  value={newMessage}
                  onChange={(e) => {
                    setNewMessage(e.target.value);
                    handleTypingStart();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleTypingStop();
                      handleSendMessage();
                    }
                  }}
                  onBlur={handleTypingStop}
                  aria-label="Votre message"
                  className="flex-1 resize-none max-h-32 min-h-[48px] rounded-[24px] px-5 py-3 text-[14.5px] leading-relaxed outline-none focus:shadow-[inset_0_0_0_1.5px_var(--y-ink)]"
                  style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || isSending}
                  aria-label="Envoyer"
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-[filter,opacity] hover:brightness-95 disabled:opacity-40"
                  style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
                >
                  {isSending ? <span className="w-4 h-4 border-2 border-[var(--y-lime-ink)] border-t-transparent rounded-full animate-spin" /> : <IconSend className="h-5 w-5" />}
                </button>
              </div>
              <p className="mt-2 text-center text-[11px]" style={{ color: "var(--y-ink-4)" }}>Entrée pour envoyer · Maj + Entrée pour aller à la ligne</p>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-[14px]" style={{ color: "var(--y-ink-3)" }}>
            Choisissez une conversation
          </div>
        )}
      </section>
    </div>
  );
}
