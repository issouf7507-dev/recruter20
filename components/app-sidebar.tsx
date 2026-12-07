"use client";

import * as React from "react";
import { useState } from "react";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import {
  IconBriefcase,
  IconCalendar,
  IconChartBar,
  IconDashboard,
  IconFileDescription,
  IconFlask,
  IconHelp,
  IconLayoutKanban,
  IconLock,
  IconMessage,
  IconMoon,
  IconPlus,
  IconSearch,
  IconSettings,
  IconShare,
  IconStar,
  IconSun,
  IconSparkles,
  IconUsersPlus,
} from "@tabler/icons-react";

import { NavUser } from "@/components/nav-user";
import { SidebarUpgradeBanner } from "@/components/shared/SidebarUpgradeBanner";
import { PlanSelectionModal } from "@/components/shared/PlanSelectionModal";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSession } from "@/lib/auth-client";
import { useRecruteurByUserId, useCollaborateurByUserId } from "@/lib/hooks/use-recruteurs";
import { useAbonnement } from "@/lib/hooks/use-abonnement";
import { planMeetsRequirement, type PlanDefinition } from "@/lib/plans";
import Image from "next/image";

type NavItem = {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  minPlan?: PlanDefinition["planType"];
};

// Navigation regroupée par usage (mêmes pages et mêmes restrictions de plan qu'avant)
const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Pilotage",
    items: [
      { title: "Tableau de bord", url: "/recruteur/dashboard", icon: IconDashboard },
      { title: "Statistiques", url: "/recruteur/statistiques", icon: IconChartBar, minPlan: "PME" },
    ],
  },
  {
    label: "Recrutement",
    items: [
      { title: "Mes offres", url: "/recruteur/offres", icon: IconBriefcase },
      { title: "Candidatures", url: "/recruteur/candidatures", icon: IconFileDescription },
      { title: "Kanban", url: "/recruteur/kanban", icon: IconLayoutKanban, minPlan: "PME" },
      { title: "Entretiens", url: "/recruteur/entretiens", icon: IconCalendar, minPlan: "PME" },
      { title: "Messagerie", url: "/recruteur/messagerie", icon: IconMessage },
      { title: "Candidats favoris", url: "/recruteur/candidats-favoris", icon: IconStar },
    ],
  },
  {
    label: "Sourcing",
    items: [
      { title: "Recherche de candidats", url: "/recruteur/recherche-cv", icon: IconSearch, minPlan: "PME" },
      { title: "Matching IA", url: "/recruteur/matching-ai", icon: IconSparkles, minPlan: "BUSINESS" },
      { title: "Multi-diffusion", url: "/recruteur/multi-diffusion", icon: IconShare, minPlan: "BUSINESS" },
    ],
  },
  {
    label: "Équipe & compte",
    items: [
      { title: "Invitations", url: "/recruteur/invitations", icon: IconUsersPlus, minPlan: "PME" },
      { title: "Paramètres", url: "/recruteur/parametres", icon: IconSettings },
      { title: "Aide et support", url: "/recruteur/aide-support", icon: IconHelp },
    ],
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  const { data: session } = useSession();
  const { data: recruteur } = useRecruteurByUserId(session?.user?.id);
  const { data: collaborateur } = useCollaborateurByUserId(session?.user?.id);
  const recruteurId = recruteur?.id ?? collaborateur?.recruteurId;
  const { data: abonnement } = useAbonnement(recruteurId);

  const user = {
    name: session?.user?.name || "",
    email: session?.user?.email || "",
    avatar: session?.user?.image || "",
  };

  const isActive = (url: string) =>
    url === "/recruteur/offres" ? pathname === url || (pathname.startsWith("/recruteur/offres/") && !pathname.endsWith("/creer")) : pathname === url || pathname.startsWith(url + "/");

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader style={{ padding: "18px 14px 10px" }}>
        <a href="/recruteur/dashboard" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Image src="/img/icon1.png" alt="Ylsix" width={80} height={30} style={{ height: 26, width: "auto", filter: "brightness(0) invert(1)" }} />
          <span
            style={{
              fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase",
              fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
              color: "var(--y-lime)", border: "1px solid rgba(217,255,91,0.35)",
              borderRadius: 999, padding: "3px 8px",
            }}
          >
            Recruteur
          </span>
        </a>
        {/* Action principale */}
        <a
          href="/recruteur/offres/creer"
          className="mt-4 flex items-center justify-between h-11 pl-4 pr-1.5 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium transition-[filter] hover:brightness-95"
          style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
        >
          Publier une offre
          <span className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "var(--y-lime-ink)", color: "var(--y-lime)" }}>
            <IconPlus style={{ width: 15, height: 15 }} />
          </span>
        </a>
      </SidebarHeader>

      <SidebarContent style={{ paddingTop: 4 }}>
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label} style={{ paddingBottom: 2 }}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const locked = !!item.minPlan && !planMeetsRequirement(abonnement ?? null, item.minPlan);
                  return (
                    <SidebarMenuItem key={item.title}>
                      {locked ? (
                        // Verrouillé : ouvre la fenêtre de choix de plan
                        <SidebarMenuButton
                          tooltip={`${item.title} — plan supérieur requis`}
                          onClick={() => setUpgradeModalOpen(true)}
                          className="cursor-pointer"
                          style={{ opacity: 0.5 }}
                        >
                          <item.icon className="h-4 w-4" />
                          <span className="flex-1">{item.title}</span>
                          <IconLock className="h-3 w-3 ml-auto shrink-0" />
                        </SidebarMenuButton>
                      ) : (
                        <SidebarMenuButton tooltip={item.title} asChild isActive={isActive(item.url)}>
                          <a href={item.url}>
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </a>
                        </SidebarMenuButton>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        <div className="mt-auto pt-2">
          <SidebarUpgradeBanner recruteurId={recruteurId ?? undefined} />

          {/* Lien dev uniquement */}
          {process.env.NODE_ENV !== "production" && (
            <div className="mx-2 mb-1">
              <a
                href="/recruteur/dev"
                className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.08em] rounded-full transition-colors hover:bg-white/10"
                style={{ color: "rgba(255,255,255,0.5)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)" }}
              >
                <IconFlask className="h-3.5 w-3.5" />
                Changer de plan (dev)
              </a>
            </div>
          )}

          <div className="px-2 pb-1">
            <button
              onClick={toggleTheme}
              className="w-full h-9 flex items-center gap-2 px-3 rounded-full text-[13px] transition-colors hover:bg-white/10"
              style={{ color: "rgba(255,255,255,0.62)" }}
            >
              {theme === "dark" ? <IconSun className="h-4 w-4" /> : <IconMoon className="h-4 w-4" />}
              {theme === "dark" ? "Mode clair" : "Mode sombre"}
            </button>
          </div>
        </div>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>

      <PlanSelectionModal open={upgradeModalOpen} onClose={() => setUpgradeModalOpen(false)} />
    </Sidebar>
  );
}
