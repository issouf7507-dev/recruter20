"use client";

import * as React from "react";
import {
  IconBriefcase,
  IconBell,
  IconFileText,
  IconFolder,
  IconMessage,
  IconTarget,
  IconUser,
  IconDashboard,
  IconLogout,
  IconDotsVertical,
  IconSparkles,
  IconCalendar,
  IconSearch,
  IconSettings,
  IconArrowUpRight,
} from "@tabler/icons-react";
import { useNotifications } from "@/lib/hooks/use-notifications";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCandidat } from "@/lib/hooks/use-candidat";
import { usePathname } from "next/navigation";
import Image from "next/image";

// ─── Navigation groups ─────────────────────────────────────────────────
const NAV_SUIVI = [
  { title: "Tableau de bord", url: "/candidat/dashboard", icon: IconDashboard },
  { title: "Candidatures", url: "/candidat/candidatures", icon: IconFileText },
  { title: "Entretiens & notes", url: "/candidat/entretiens", icon: IconCalendar },
  { title: "Messages", url: "/candidat/messages", icon: IconMessage },
  { title: "Notifications", url: "/candidat/notifications", icon: IconBell, badge: true },
];

const NAV_OFFRES = [
  { title: "Matching IA", url: "/candidat/matching", icon: IconSparkles },
  { title: "Parcourir les offres", url: "/candidat/offres", icon: IconSearch },
];

const NAV_PROFIL = [
  { title: "Mon profil", url: "/candidat/profil", icon: IconUser },
  { title: "Expériences", url: "/candidat/experiences", icon: IconBriefcase },
  { title: "Documents", url: "/candidat/documents", icon: IconFolder },
  { title: "Objectifs", url: "/candidat/objectifs", icon: IconTarget },
];

const NAV_COMPTE = [
  { title: "Paramètres", url: "/candidat/parametres", icon: IconSettings },
];

// ─── Nav group ─────────────────────────────────────────────────────────
function NavGroup({
  label,
  items,
  pathname,
  unreadCount,
}: {
  label: string;
  items: { title: string; url: string; icon: React.ElementType; badge?: boolean }[];
  pathname: string;
  unreadCount?: number;
}) {
  return (
    <SidebarGroup style={{ paddingBottom: 4 }}>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton tooltip={item.title} asChild isActive={pathname === item.url}>
                <a href={item.url} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <item.icon style={{ width: 16, height: 16, flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: 13.5 }}>{item.title}</span>
                  {item.badge && !!unreadCount && unreadCount > 0 && (
                    <span className="cand-nav-badge">{unreadCount > 99 ? "99+" : unreadCount}</span>
                  )}
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

// ─── User footer ───────────────────────────────────────────────────────
function CandidatNavUser() {
  const { candidat, handleSignOut } = useCandidat();
  const { isMobile } = useSidebar();
  const initials = ((candidat?.prenom?.[0] ?? "") + (candidat?.nom?.[0] ?? "")).toUpperCase() || "?";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              style={{
                borderRadius: 20,
                background: "rgba(255,255,255,0.06)",
                padding: "8px 10px",
                height: 52,
              }}
            >
              <div style={{
                width: 34, height: 34, borderRadius: 999, flexShrink: 0,
                background: "var(--y-lime)",
                color: "var(--y-lime-ink)", display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 12, fontWeight: 700,
              }}>
                {initials}
              </div>
              <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {candidat?.prenom} {candidat?.nom}
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)" }}>Espace candidat</div>
              </div>
              <IconDotsVertical style={{ width: 14, height: 14, color: "rgba(236,238,242,0.35)", flexShrink: 0 }} />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={6}
          >
            <div style={{ padding: "8px 12px 6px" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--y-ink)" }}>{candidat?.prenom} {candidat?.nom}</div>
              <div style={{ fontSize: 12, color: "var(--y-ink-3)" }}>Candidat</div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <a href="/candidat/profil">Mon profil</a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleSignOut}
              style={{ color: "#dc2626" }}
            >
              <IconLogout style={{ marginRight: 8, width: 14, height: 14 }} />
              Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

// ─── Sidebar ───────────────────────────────────────────────────────────
export function CandidatSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { data: notifData } = useNotifications();
  const unreadCount = notifData?.unreadCount ?? 0;

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      {/* Logo */}
      <SidebarHeader style={{ padding: "18px 14px 14px" }}>
        <a href="/" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Image
            src="/img/icon1.png"
            alt="Ylsix"
            width={80}
            height={30}
            style={{ height: 26, width: "auto", filter: "brightness(0) invert(1)" }}
          />
          <span
            style={{
              fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase",
              fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
              color: "var(--y-lime)", border: "1px solid rgba(217,255,91,0.35)",
              borderRadius: 999, padding: "3px 8px",
            }}
          >
            Candidat
          </span>
        </a>
      </SidebarHeader>

      {/* Nav */}
      <SidebarContent style={{ paddingTop: 6 }}>
        <NavGroup label="Mon suivi" items={NAV_SUIVI} pathname={pathname} unreadCount={unreadCount} />
        <NavGroup label="Trouver un poste" items={NAV_OFFRES} pathname={pathname} />
        <NavGroup label="Mon profil" items={NAV_PROFIL} pathname={pathname} />
        <NavGroup label="Compte" items={NAV_COMPTE} pathname={pathname} />

        {/* Raccourci vers le site public */}
        <div style={{ marginTop: "auto", padding: "8px 8px 4px" }}>
          <a
            href="/offres"
            className="group"
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
              borderRadius: 20, padding: "14px 14px 14px 16px",
              background: "linear-gradient(160deg, #6a4fe3 0%, #4a2ec2 100%)", color: "#fff",
            }}
          >
            <span>
              <span style={{ display: "block", fontSize: 13.5, fontWeight: 500 }}>Toutes les offres</span>
              <span style={{ display: "block", fontSize: 11.5, color: "rgba(255,255,255,0.7)" }}>Sur le site Ylsix</span>
            </span>
            <span style={{ width: 30, height: 30, borderRadius: 999, background: "var(--y-lime)", color: "var(--y-lime-ink)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <IconArrowUpRight style={{ width: 15, height: 15 }} />
            </span>
          </a>
        </div>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter style={{ paddingTop: 6 }}>
        <CandidatNavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
