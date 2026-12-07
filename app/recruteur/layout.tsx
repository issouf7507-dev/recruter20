"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import AuthGuard from "@/components/auth/AuthGuard";

/*
 * Charte YLSIX de l'espace recruteur.
 * - La barre latérale est sombre dans les deux thèmes.
 * - Cartes, champs et boutons reprennent les variables --y-*, qui ont une version
 *   claire et une version sombre : le contenu reste lisible dans les deux thèmes.
 */
const RECRUTEUR_STYLES = `
  /* Version sombre de la charte : les composants qui utilisent les variables --y-* s'adaptent. */
  /* (appliquée aussi au body pour que les fenêtres et menus, rendus hors de .rec-shell, suivent) */
  html.dark:has(.rec-shell) body,
  html.dark .rec-shell {
    --y-primary: #a590ff;
    --y-primary-600: #b3a1ff;
    --y-primary-700: #c4b5ff;
    --y-primary-50: rgba(165,144,255,0.14);
    --y-primary-100: rgba(165,144,255,0.22);
    --y-bg: #0F0E15;
    --y-bg-pure: #17151F;
    --y-bg-soft: #221F2D;
    --y-bg-ink: #2A2342;
    --y-ink: #F4F2FA;
    --y-ink-2: #CFCBDC;
    --y-ink-3: #9E99AF;
    --y-ink-4: #706B82;
    --y-line: rgba(255,255,255,0.08);
    --y-line-2: rgba(255,255,255,0.16);
    --y-shadow-sm: 0 1px 2px rgba(0,0,0,0.4);
    --y-shadow-md: 0 4px 14px -4px rgba(0,0,0,0.5);
    --y-shadow-lg: 0 18px 40px -16px rgba(0,0,0,0.6);
    --y-lime: #D9FF5B;
    --y-lime-600: #C6F23A;
    --y-lime-ink: #13111C;
  }
  html.dark .rec-shell .yl-skel {
    background: linear-gradient(90deg, var(--y-bg-soft) 0%, #2E2A3C 50%, var(--y-bg-soft) 100%);
    background-size: 200% 100%;
  }
  .rec-shell .no-scrollbar { scrollbar-width: none; }
  .rec-shell .no-scrollbar::-webkit-scrollbar { display: none; }
  html.dark .rec-shell select option { background: #17151F; color: #F4F2FA; }

  /* Barre latérale */
  .rec-shell [data-slot="sidebar"] { background: #0E0D14 !important; }
  .rec-shell [data-slot="sidebar-menu-button"],
  .rec-shell [data-slot="sidebar-menu-sub-button"] {
    color: rgba(255,255,255,0.62) !important;
    border-radius: 999px !important;
    font-size: 13.5px !important;
  }
  .rec-shell [data-slot="sidebar-menu-button"] { height: 36px !important; padding-left: 12px !important; }
  .rec-shell [data-slot="sidebar-menu-button"]:hover:not([data-active="true"]),
  .rec-shell [data-slot="sidebar-menu-sub-button"]:hover:not([data-active="true"]) {
    background: rgba(255,255,255,0.07) !important;
    color: #fff !important;
  }
  .rec-shell [data-slot="sidebar-menu-button"][data-active="true"],
  .rec-shell [data-slot="sidebar-menu-sub-button"][data-active="true"] {
    background: var(--y-lime) !important;
    color: var(--y-lime-ink) !important;
    font-weight: 500 !important;
  }
  .rec-shell [data-slot="sidebar-group-label"] {
    color: rgba(255,255,255,0.38) !important;
    font-family: var(--font-geist-mono), ui-monospace, monospace !important;
    font-size: 10px !important;
    font-weight: 400 !important;
    letter-spacing: 0.16em !important;
    text-transform: uppercase !important;
  }

  /* Contenu — les variables --y-* ont une version sombre, donc ces règles valent pour les deux thèmes */
  .rec-shell [data-slot="sidebar-inset"] { background: var(--y-bg) !important; }
  .rec-area [data-slot="card"] {
    border: 0 !important;
    border-radius: 28px !important;
    background: var(--y-bg-pure) !important;
    box-shadow: inset 0 0 0 1px var(--y-line) !important;
  }
  .rec-area [data-slot="card-title"] {
    font-weight: 500 !important;
    letter-spacing: -0.025em !important;
    color: var(--y-ink) !important;
  }
  .rec-area [data-slot="card-description"] { color: var(--y-ink-3) !important; }
  .rec-area [data-slot="label"] { font-weight: 400 !important; color: var(--y-ink-2) !important; }
  .rec-area [data-slot="input"],
  .rec-area [data-slot="textarea"],
  .rec-area [data-slot="select-trigger"],
  .rec-area select {
    background: var(--y-bg-soft) !important;
    border-color: transparent !important;
    border-radius: 16px !important;
    box-shadow: none !important;
    color: var(--y-ink) !important;
  }
  .rec-area [data-slot="input"]:focus-visible,
  .rec-area [data-slot="textarea"]:focus-visible {
    box-shadow: inset 0 0 0 1.5px var(--y-ink) !important;
  }
  .rec-area [data-slot="button"] { border-radius: 999px !important; }
  .rec-area [data-slot="badge"] { border-radius: 999px !important; }
  .rec-area [data-slot="tabs-list"] { border-radius: 999px !important; background: var(--y-bg-soft) !important; }
  .rec-area [data-slot="tabs-trigger"] { border-radius: 999px !important; }
  .rec-area [data-slot="tabs-trigger"][data-state="active"] { background: var(--y-ink) !important; color: var(--y-bg-pure) !important; }
  .rec-area [data-slot="button"][data-variant="outline"],
  .rec-area [data-slot="button"].border {
    background: transparent !important;
    border-color: var(--y-line-2) !important;
    color: var(--y-ink) !important;
  }
`;

export default function RecruteurLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard redirectTo="/auth/recruteur/login">
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <style>{RECRUTEUR_STYLES}</style>
        <SidebarProvider
          className="rec-shell"
          style={
            {
              "--sidebar-width": "calc(var(--spacing) * 64)",
              "--header-height": "calc(var(--spacing) * 16)",
              "--sidebar": "#0E0D14",
              "--sidebar-foreground": "rgba(255,255,255,0.72)",
              "--sidebar-accent": "rgba(255,255,255,0.07)",
              "--sidebar-accent-foreground": "#fff",
              "--sidebar-border": "rgba(255,255,255,0.08)",
              "--sidebar-primary": "#D9FF5B",
              "--sidebar-primary-foreground": "#13111C",
              "--sidebar-ring": "rgba(217,255,91,0.4)",
            } as React.CSSProperties
          }
        >
          <AppSidebar variant="inset" />
          <SidebarInset className="min-w-0">
            <div className="flex flex-1 flex-col min-w-0">
              <main className="rec-area flex-1 min-w-0">{children}</main>
            </div>
          </SidebarInset>
        </SidebarProvider>
        <Toaster />
      </ThemeProvider>
    </AuthGuard>
  );
}
