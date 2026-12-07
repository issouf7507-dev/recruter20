"use client";

import Link from "next/link";
import { IconBell, IconSearch } from "@tabler/icons-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useNotifications } from "@/lib/hooks/use-notifications";

/** En-tête des pages de l'espace candidat (distinct de celui de l'espace recruteur). */
export function CandidatHeader({ title = "Tableau de bord" }: { title?: string }) {
  const { data } = useNotifications();
  const unread = data?.unreadCount ?? 0;

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-3 px-4 lg:px-8" style={{ borderBottom: "1px solid var(--y-line)" }}>
      <SidebarTrigger className="-ml-1 rounded-full" />
      <h1 className="text-[17px] font-medium tracking-[-0.02em] truncate" style={{ color: "var(--y-ink)" }}>
        {title}
      </h1>

      <div className="ml-auto flex items-center gap-2">
        <Link
          href="/candidat/offres"
          className="hidden sm:flex h-9 px-4 rounded-full items-center gap-2 text-[11.5px] font-mono uppercase tracking-[0.08em] transition-colors hover:bg-[var(--y-bg-soft)]"
          style={{ color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
        >
          <IconSearch size={14} /> Chercher un poste
        </Link>
        <Link
          href="/candidat/notifications"
          aria-label={unread > 0 ? `${unread} notification(s) non lue(s)` : "Notifications"}
          className="relative w-9 h-9 rounded-full flex items-center justify-center transition-colors hover:bg-[var(--y-bg-soft)]"
          style={{ color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
        >
          <IconBell size={16} />
          {unread > 0 && (
            <span
              className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center"
              style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)", boxShadow: "0 0 0 2px var(--y-bg)" }}
            >
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
