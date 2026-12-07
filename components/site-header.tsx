"use client";

import Link from "next/link";
import { IconPlus } from "@tabler/icons-react";
import { SidebarTrigger } from "@/components/ui/sidebar";

interface SiteHeaderProps {
  title?: string;
}

/** En-tête des pages de l'espace recruteur. */
export function SiteHeader({ title = "Tableau de bord" }: SiteHeaderProps) {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-3 border-b px-4 lg:px-8 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <SidebarTrigger className="-ml-1 rounded-full" />
      <h1 className="text-[17px] font-medium tracking-[-0.02em] truncate">{title}</h1>

      <div className="ml-auto flex items-center gap-2">
        <Link
          href="/recruteur/offres/creer"
          className="flex md:hidden h-9 pl-4 pr-1 rounded-full items-center gap-2 text-[11.5px] font-mono uppercase tracking-[0.08em] font-medium transition-[filter] hover:brightness-95"
          style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
        >
          Publier une offre
          <span className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "var(--y-lime-ink)", color: "var(--y-lime)" }}>
            <IconPlus size={14} />
          </span>
        </Link>
      </div>
    </header>
  );
}
