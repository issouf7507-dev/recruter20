"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
// import { Badge } from "@/components/ui/badge";
import { SiteHeader } from "@/components/site-header";
import { RecSearch, RecAvatar, RecEmpty, recBtn, recBtnStyle, recCard, recCardStyle } from "@/components/recruteur/ui";
import {
  IconCheck,
  IconChecks,
  IconSend,
  IconArrowLeft,
  IconTemplate,
} from "@tabler/icons-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const MESSAGE_TEMPLATES = [
  {
    label: "Convocation entretien",
    content:
      "Bonjour,\n\nNous avons bien reçu votre candidature et nous serions ravis de vous rencontrer pour un entretien. Seriez-vous disponible prochainement ?\n\nCordialement,",
  },
  {
    label: "Demande de disponibilités",
    content:
      "Bonjour,\n\nAfin de planifier un échange, pourriez-vous nous indiquer vos disponibilités pour la semaine prochaine ?\n\nCordialement,",
  },
  {
    label: "Demande d'informations complémentaires",
    content:
      "Bonjour,\n\nMerci pour votre candidature. Afin de compléter notre étude de votre dossier, pourriez-vous nous faire parvenir des informations supplémentaires sur votre expérience ?\n\nCordialement,",
  },
  {
    label: "Refus de candidature",
    content:
      "Bonjour,\n\nNous vous remercions de l'intérêt que vous portez à notre entreprise. Après examen attentif de votre dossier, nous ne sommes malheureusement pas en mesure de donner suite à votre candidature. Nous vous souhaitons bonne chance dans vos recherches.\n\nCordialement,",
  },
  {
    label: "Confirmation de recrutement",
    content:
      "Bonjour,\n\nNous avons le plaisir de vous informer que votre candidature a été retenue. Nous reviendrons vers vous très prochainement avec les détails de notre offre.\n\nCordialement,",
  },
];
import { useSession } from "@/lib/auth-client";
import { useRecruteurByUserId } from "@/lib/hooks/use-recruteurs";
import { toast } from "sonner";
import { useConversations } from "@/lib/hooks/use-conversations";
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
  candidat: {
    id: string;
    nom: string;
    prenom: string;
    image: string | null;
    user: {
      email: string;
      name: string | null;
    };
  };
  jobOffer: {
    id: string;
    title: string;
    company: string | null;
  };
  messages: Message[];
}

export default function MessageriePage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const searchParams = useSearchParams();
  const router = useRouter();
  const conversationIdFromUrl = searchParams.get("conversationId");

  const { data: session } = useSession();
  const { data: recruteur } = useRecruteurByUserId(session?.user?.id);
  const recruteurId = recruteur?.id;

  const {
    conversationsRecruteur,
    isLoadingConversationsRecruteur,
    errorConversationsRecruteur,
    refetchConversationsRecruteur,

    conversationsMessages,
    isLoadingConversationsMessages,
    errorConversationsMessages,
    refetchConversationsMessages,
  } = useConversations(recruteurId, conversationIdFromUrl || undefined);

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
    [selectedConversation?.id],
  );

  // Callback pour les mises à jour de conversation (liste des conversations)
  const handleConversationUpdate = useCallback(() => {
    refetchConversationsRecruteur();
  }, [refetchConversationsRecruteur]);

  // Hook Socket.IO pour les messages en temps réel
  const {
    isConnected,
    isTyping,
    handleTypingStart,
    handleTypingStop,
    sendMessage,
  } = useSocket({
    conversationId: selectedConversation?.id,
    userId: recruteurId,
    userType: "RECRUTEUR",
    onNewMessage: handleNewMessage,
    onConversationUpdate: handleConversationUpdate,
  });

  // console.log("conversationsRecruteur", conversationsRecruteur);

  // Synchroniser les messages avec conversationsMessages
  useEffect(() => {
    if (conversationsMessages) {
      setMessages(conversationsMessages);
    } else {
      setMessages([]);
    }
  }, [conversationsMessages]);

  // Sélectionner la conversation depuis l'URL
  useEffect(() => {
    if (conversationIdFromUrl && conversationsRecruteur?.length > 0) {
      const conversation = conversationsRecruteur?.find(
        (c: Conversation) => c.id === conversationIdFromUrl,
      );
      if (conversation) {
        handleConversationSelect(conversation);
      }
    } else if (conversationsRecruteur?.length > 0 && !selectedConversation) {
      // Sélectionner la première conversation par défaut
      handleConversationSelect(conversationsRecruteur[0]);
    }
  }, [conversationIdFromUrl, conversationsRecruteur]);

  // Scroll vers le bas quand les messages changent
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleConversationSelect = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setShowMobileChat(true);

    // Mettre à jour l'URL - React Query refetch automatiquement quand conversationIdFromUrl change
    router.push(`/recruteur/messagerie?conversationId=${conversation.id}`);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !recruteurId) {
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
            senderId: recruteurId,
            senderType: "RECRUTEUR",
            content: newMessage,
          }),
        },
      );

      const result = await response.json();

      if (result.success) {
        setNewMessage("");
        // Recharger les messages et les conversations
        refetchConversationsMessages();
        refetchConversationsRecruteur();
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

  const filteredConversations = conversationsRecruteur?.filter(
    (conv: Conversation) =>
      `${conv.candidat.prenom} ${conv.candidat.nom}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  );

  const dernier = (c: Conversation) => c.messages?.[c.messages.length - 1];
  const nonLus = (c: Conversation) => (c.messages ?? []).filter((m) => m.senderType === "CANDIDAT" && !m.isRead).length;
  const enTrainDEcrire = Object.values(isTyping).some(Boolean);

  // Regroupe les messages par jour pour afficher des séparateurs
  const jourDe = (t: string) => {
    const d = new Date(t);
    const j = Math.round((new Date(new Date().toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
    if (j === 0) return "Aujourd'hui";
    if (j === 1) return "Hier";
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  };

  const envoyer = () => {
    handleTypingStop();
    handleSendMessage();
  };

  if (!isLoadingConversationsRecruteur && (conversationsRecruteur?.length ?? 0) === 0) {
    return (
      <>
        <SiteHeader title="Messagerie" />
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          <RecEmpty
            icon={<IconMessage className="h-6 w-6" />}
            title="Aucune conversation"
            text="Écrivez à un candidat depuis la page Candidatures : la conversation apparaîtra ici."
          >
            <button onClick={() => router.push("/recruteur/candidatures")} className={recBtn("lime")} style={recBtnStyle("lime")}>
              Voir les candidatures
            </button>
          </RecEmpty>
        </div>
      </>
    );
  }

  return (
    <>
      <SiteHeader title="Messagerie" />
      <div className="px-3 lg:px-6 py-3 lg:py-5">
        <div
          className={`${recCard} overflow-hidden grid grid-cols-1 md:grid-cols-[320px_1fr] lg:grid-cols-[360px_1fr] h-[calc(100svh-var(--header-height)-3rem)] min-h-[520px]`}
          style={recCardStyle}
        >
          {/* ── Liste des conversations ── */}
          <aside className={`${showMobileChat ? "hidden md:flex" : "flex"} flex-col min-h-0`} style={{ borderRight: "1px solid var(--y-line)" }}>
            <div className="p-4 pb-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-medium tracking-[-0.03em]" style={{ color: "var(--y-ink)" }}>Conversations</h2>
                <span className="text-[12px] font-mono" style={{ color: "var(--y-ink-3)" }}>{conversationsRecruteur?.length ?? 0}</span>
              </div>
              <div className="mt-3 flex">
                <RecSearch value={searchTerm} onChange={setSearchTerm} placeholder="Rechercher un candidat…" />
              </div>
            </div>
            <ul className="flex-1 overflow-y-auto px-2 pb-2">
              {isLoadingConversationsRecruteur ? (
                [0, 1, 2].map((i) => <li key={i} className="yl-skel h-16 m-1" style={{ borderRadius: 18 }} />)
              ) : filteredConversations?.length === 0 ? (
                <li className="px-3 py-6 text-center text-[13px]" style={{ color: "var(--y-ink-3)" }}>Aucun candidat ne correspond.</li>
              ) : (
                filteredConversations?.map((c: Conversation) => {
                  const on = selectedConversation?.id === c.id;
                  const last = dernier(c);
                  const n = nonLus(c);
                  const nom = `${c.candidat.prenom} ${c.candidat.nom}`.trim();
                  return (
                    <li key={c.id}>
                      <button
                        onClick={() => handleConversationSelect(c)}
                        className="w-full text-left flex items-center gap-3 p-3 rounded-[18px] transition-colors hover:bg-[var(--y-bg-soft)]"
                        style={on ? { background: "var(--y-bg-soft)" } : undefined}
                      >
                        <RecAvatar name={nom} image={c.candidat.image} size={42} />
                        <span className="flex-1 min-w-0">
                          <span className="flex items-baseline justify-between gap-2">
                            <span className={`truncate text-[14px] ${n ? "font-semibold" : "font-medium"}`} style={{ color: "var(--y-ink)" }}>{nom}</span>
                            {last && <span className="text-[11px] shrink-0" style={{ color: "var(--y-ink-3)" }}>{formatLastMessageTime(last.createdAt)}</span>}
                          </span>
                          <span className="block truncate text-[12px]" style={{ color: "var(--y-primary-700)" }}>{c.jobOffer.title}</span>
                          <span className="flex items-center justify-between gap-2">
                            <span className="truncate text-[12.5px]" style={{ color: n ? "var(--y-ink)" : "var(--y-ink-3)" }}>
                              {last ? `${last.senderType === "RECRUTEUR" ? "Vous : " : ""}${last.content}` : "Pas encore de message"}
                            </span>
                            {n > 0 && (
                              <span className="h-5 min-w-5 px-1.5 rounded-full text-[11px] font-medium inline-flex items-center justify-center shrink-0" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>{n}</span>
                            )}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </aside>

          {/* ── Fil de discussion ── */}
          <section className={`${showMobileChat ? "flex" : "hidden md:flex"} flex-col min-h-0 min-w-0`}>
            {!selectedConversation ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <span className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}><IconMessage className="h-6 w-6" /></span>
                <p className="mt-3 text-[14px]" style={{ color: "var(--y-ink-3)" }}>Choisissez une conversation.</p>
              </div>
            ) : (
              <>
                <header className="flex items-center gap-3 px-4 md:px-5 h-[72px] shrink-0" style={{ borderBottom: "1px solid var(--y-line)" }}>
                  <button onClick={() => setShowMobileChat(false)} className="md:hidden w-9 h-9 rounded-full inline-flex items-center justify-center hover:bg-[var(--y-bg-soft)]" style={{ color: "var(--y-ink)" }} aria-label="Retour aux conversations">
                    <IconArrowLeft size={18} />
                  </button>
                  <RecAvatar name={`${selectedConversation.candidat.prenom} ${selectedConversation.candidat.nom}`} image={selectedConversation.candidat.image} size={40} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-medium truncate" style={{ color: "var(--y-ink)" }}>
                      {selectedConversation.candidat.prenom} {selectedConversation.candidat.nom}
                    </div>
                    <div className="text-[12.5px] truncate" style={{ color: "var(--y-ink-3)" }}>
                      {enTrainDEcrire ? <span style={{ color: "var(--y-primary-700)" }}>est en train d&apos;écrire…</span> : <>Candidature : {selectedConversation.jobOffer.title}</>}
                    </div>
                  </div>
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-[11.5px]" style={{ color: "var(--y-ink-3)" }} title={isConnected ? "Les messages arrivent en temps réel" : "Connexion temps réel indisponible : rechargez la page pour voir les nouveaux messages"}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: isConnected ? "#3FB984" : "var(--y-ink-4)" }} />
                    {isConnected ? "En direct" : "Hors ligne"}
                  </span>
                </header>

                <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5" style={{ background: "var(--y-bg)" }}>
                  {isLoadingConversationsMessages ? (
                    <div className="flex flex-col gap-3">
                      {[0, 1, 2].map((i) => <div key={i} className={`yl-skel h-12 w-2/3 ${i % 2 ? "self-end" : ""}`} style={{ borderRadius: 18 }} />)}
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center">
                      <p className="text-[14px]" style={{ color: "var(--y-ink-2)" }}>Aucun message pour l&apos;instant.</p>
                      <p className="text-[13px] mt-1" style={{ color: "var(--y-ink-3)" }}>Lancez la conversation, ou partez d&apos;un modèle ci-dessous.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {messages.map((message, i) => {
                        const isOwn = message.senderType === "RECRUTEUR";
                        const jour = jourDe(message.createdAt);
                        const nouveauJour = i === 0 || jourDe(messages[i - 1].createdAt) !== jour;
                        return (
                          <div key={message.id} className="flex flex-col">
                            {nouveauJour && (
                              <div className="my-3 text-center">
                                <span className="text-[11px] font-mono uppercase tracking-[0.12em] px-3 py-1 rounded-full" style={{ background: "var(--y-bg-pure)", color: "var(--y-ink-3)" }}>{jour}</span>
                              </div>
                            )}
                            <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                              <div className={`max-w-[78%] md:max-w-[65%] flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
                                <div
                                  className={`px-4 py-2.5 text-[14px] leading-relaxed whitespace-pre-wrap break-words ${isOwn ? "rounded-[20px] rounded-br-md" : "rounded-[20px] rounded-bl-md"}`}
                                  style={isOwn ? { background: "var(--y-primary)", color: "#fff" } : { background: "var(--y-bg-pure)", color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
                                >
                                  {message.content}
                                </div>
                                <div className="mt-1 px-1 flex items-center gap-1 text-[11px]" style={{ color: "var(--y-ink-3)" }}>
                                  {formatTime(message.createdAt)}
                                  {isOwn && (message.isRead ? <IconChecks size={13} style={{ color: "var(--y-primary-700)" }} aria-label="Lu" /> : <IconCheck size={13} aria-label="Envoyé" />)}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>

                {/* Saisie */}
                <div className="p-3 md:p-4 shrink-0" style={{ borderTop: "1px solid var(--y-line)" }}>
                  <div className="rounded-[22px] p-2 flex flex-col gap-2" style={{ background: "var(--y-bg-soft)" }}>
                    <textarea
                      rows={newMessage.includes("\n") ? 5 : 2}
                      placeholder="Écrire un message…  (Entrée pour envoyer, Maj + Entrée pour aller à la ligne)"
                      className="w-full resize-none bg-transparent px-3 pt-2 text-[14px] outline-none placeholder:text-[var(--y-ink-4)]"
                      style={{ color: "var(--y-ink)" }}
                      value={newMessage}
                      onChange={(e) => { setNewMessage(e.target.value); handleTypingStart(); }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          envoyer();
                        }
                      }}
                      onBlur={handleTypingStop}
                      disabled={isSending}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="h-8 px-3 rounded-full text-[12.5px] inline-flex items-center gap-1.5 hover:bg-[var(--y-bg-pure)]" style={{ color: "var(--y-ink-2)" }}>
                            <IconTemplate size={14} /> Modèles
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-64">
                          <DropdownMenuLabel>Insérer un modèle</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {MESSAGE_TEMPLATES.map((t) => (
                            <DropdownMenuItem key={t.label} onSelect={() => setNewMessage(t.content)} className="cursor-pointer">
                              {t.label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <button onClick={envoyer} disabled={!newMessage.trim() || isSending} className={recBtn("lime", "sm")} style={recBtnStyle("lime")}>
                        {isSending ? "Envoi…" : "Envoyer"} <IconSend size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function IconMessage({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  );
}
