"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { useNotifications, useMarkAllRead, useMarkOneRead } from "@/lib/hooks/use-notifications";
import { IconBell, IconBriefcase, IconMessage, IconSparkles, IconCalendarEvent, IconChecks, IconArrowUpRight } from "@tabler/icons-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

/* eslint-disable @typescript-eslint/no-explicit-any */

const TYPE_CONFIG: Record<string, { icon: typeof IconBell; label: string; href: string; tone: "violet" | "lime" | "ink" }> = {
  APPLICATION_STATUS_CHANGED: { icon: IconBriefcase, label: "Candidature", href: "/candidat/candidatures", tone: "violet" },
  JOB_ALERT_NEW_MATCHES: { icon: IconSparkles, label: "Offres pour vous", href: "/candidat/matching", tone: "lime" },
  JOB_ALERT_MATCH: { icon: IconSparkles, label: "Offres pour vous", href: "/candidat/matching", tone: "lime" },
  CONVERSATION_NEW_MESSAGE: { icon: IconMessage, label: "Message", href: "/candidat/messages", tone: "ink" },
  APPLICATION_MESSAGE: { icon: IconMessage, label: "Message", href: "/candidat/messages", tone: "ink" },
  INTERVIEW_SCHEDULED: { icon: IconCalendarEvent, label: "Entretien", href: "/candidat/entretiens", tone: "ink" },
  INTERVIEW_REMINDER: { icon: IconCalendarEvent, label: "Entretien", href: "/candidat/entretiens", tone: "ink" },
};
const DEFAULT_CONFIG = { icon: IconBell, label: "Notification", href: "/candidat/dashboard", tone: "violet" as const };

const TONE = {
  violet: { background: "var(--y-primary-50)", color: "var(--y-primary-700)" },
  lime: { background: "var(--y-lime)", color: "var(--y-lime-ink)" },
  ink: { background: "var(--y-bg-ink)", color: "var(--y-lime)" },
};

function groupLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Aujourd'hui";
  if (d.toDateString() === yesterday.toDateString()) return "Hier";
  return "Plus tôt";
}

export default function NotificationsPage() {
  const router = useRouter();
  const { data, isLoading } = useNotifications();
  const markAll = useMarkAllRead();
  const markOne = useMarkOneRead();
  const [onlyUnread, setOnlyUnread] = useState(false);

  const notifications: any[] = data?.data ?? [];
  const unreadCount = data?.unreadCount ?? 0;
  const visibles = onlyUnread ? notifications.filter((n) => !n.read) : notifications;

  // Regroupement par jour, en conservant l'ordre chronologique
  const groups: { label: string; items: any[] }[] = [];
  for (const n of visibles) {
    const label = groupLabel(n.createdAt);
    const g = groups.find((x) => x.label === label);
    if (g) g.items.push(n);
    else groups.push({ label, items: [n] });
  }

  const open = (n: any) => {
    if (!n.read) markOne.mutate(n.id);
    router.push((TYPE_CONFIG[n.type] ?? DEFAULT_CONFIG).href);
  };

  return (
    <>
      <CandidatHeader title="Notifications" />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-[1.9rem] md:text-[2.4rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
                Notifications
              </h2>
              <p className="mt-2 text-[15px]" style={{ color: "var(--y-ink-2)" }}>
                {unreadCount > 0 ? `${unreadCount} non lue${unreadCount > 1 ? "s" : ""} sur ${notifications.length}` : "Vous êtes à jour."}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={() => markAll.mutate()}
                disabled={markAll.isPending}
                className="self-start sm:self-auto inline-flex items-center gap-2 h-10 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] disabled:opacity-50"
                style={{ color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
              >
                <IconChecks size={15} /> Tout marquer comme lu
              </button>
            )}
          </div>

          {/* Filtre */}
          <div className="mt-6 inline-grid grid-cols-2 p-1 rounded-full" style={{ background: "var(--y-bg-soft)" }} role="tablist">
            {[
              { v: false, l: "Toutes", n: notifications.length },
              { v: true, l: "Non lues", n: unreadCount },
            ].map((f) => {
              const active = onlyUnread === f.v;
              return (
                <button
                  key={f.l}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setOnlyUnread(f.v)}
                  className="h-9 px-4 rounded-full text-[13px] inline-flex items-center gap-2"
                  style={active ? { background: "var(--y-bg-ink)", color: "#fff" } : { color: "var(--y-ink-2)" }}
                >
                  {f.l}
                  <span className="text-[11px] min-w-[20px] h-5 px-1.5 rounded-full inline-flex items-center justify-center" style={active ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-bg-pure)", color: "var(--y-ink-3)" }}>
                    {f.n}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            {isLoading ? (
              <div className="flex flex-col gap-2">
                {[0, 1, 2].map((i) => <div key={i} className="yl-skel h-20" style={{ borderRadius: 22 }} />)}
              </div>
            ) : visibles.length === 0 ? (
              <div className="rounded-[28px] py-14 px-6 text-center" style={{ background: "var(--y-bg-soft)" }}>
                <span className="w-12 h-12 mx-auto rounded-full flex items-center justify-center" style={{ background: "var(--y-bg-pure)", color: "var(--y-ink-3)" }}>
                  <IconBell size={20} />
                </span>
                <p className="mt-4 text-[15px] font-medium" style={{ color: "var(--y-ink)" }}>
                  {onlyUnread ? "Aucune notification non lue" : "Aucune notification pour l'instant"}
                </p>
                <p className="mt-1 text-[13px]" style={{ color: "var(--y-ink-3)" }}>
                  Les réponses des recruteurs et les offres recommandées apparaîtront ici.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-7">
                {groups.map((g) => (
                  <section key={g.label}>
                    <h3 className="text-[11px] font-mono uppercase tracking-[0.16em] mb-3" style={{ color: "var(--y-ink-3)" }}>{g.label}</h3>
                    <div className="flex flex-col gap-2">
                      {g.items.map((n) => {
                        const cfg = TYPE_CONFIG[n.type] ?? DEFAULT_CONFIG;
                        const Icon = cfg.icon;
                        const d = n.data ?? {};
                        return (
                          <button
                            key={n.id}
                            onClick={() => open(n)}
                            className="group w-full text-left flex items-start gap-4 rounded-[22px] p-4 transition-transform hover:-translate-y-0.5"
                            style={{
                              background: "var(--y-bg-pure)",
                              boxShadow: n.read ? "inset 0 0 0 1px var(--y-line)" : "inset 0 0 0 1.5px var(--y-ink), var(--y-shadow-md)",
                            }}
                          >
                            <span className="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style={TONE[cfg.tone]}>
                              <Icon size={18} />
                            </span>
                            <span className="flex-1 min-w-0">
                              <span className="flex items-center gap-2">
                                <span className="text-[11px] font-mono uppercase tracking-[0.1em]" style={{ color: "var(--y-ink-3)" }}>{cfg.label}</span>
                                {!n.read && <span className="w-2 h-2 rounded-full" style={{ background: "var(--y-lime-600)" }} aria-label="Non lue" />}
                              </span>
                              <span className={`block mt-0.5 text-[15px] tracking-[-0.01em] ${n.read ? "" : "font-medium"}`} style={{ color: "var(--y-ink)" }}>
                                {d.message ?? d.titre ?? cfg.label}
                              </span>
                              {d.offreTitle && <span className="block text-[13px] mt-0.5" style={{ color: "var(--y-primary-700)" }}>{d.offreTitle}</span>}
                              <span className="block text-[12px] mt-1.5" style={{ color: "var(--y-ink-3)" }}>
                                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: fr })}
                              </span>
                            </span>
                            <IconArrowUpRight size={16} className="shrink-0 mt-1 transition-transform group-hover:rotate-45" style={{ color: "var(--y-ink-3)" }} />
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
