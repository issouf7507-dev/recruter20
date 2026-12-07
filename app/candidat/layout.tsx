"use client";

import { CandidatSidebar } from "@/components/candidat-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import AuthGuard from "@/components/auth/AuthGuard";

export default function CandidatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard redirectTo="/auth/candidat/login">
      <style>{`
        /* ── Espace candidat : charte YLSIX (violet + citron, fond crème) ── */

        /* Barre latérale sombre */
        [data-slot="sidebar"] {
          background: var(--y-bg-ink) !important;
        }
        [data-slot="sidebar-menu-button"] {
          color: rgba(255,255,255,0.62) !important;
          border-radius: 999px !important;
          font-size: 13.5px !important;
          height: 36px !important;
          padding-left: 12px !important;
        }
        [data-slot="sidebar-menu-button"]:hover:not([data-active="true"]) {
          background: rgba(255,255,255,0.07) !important;
          color: #fff !important;
        }
        [data-slot="sidebar-menu-button"][data-active="true"] {
          background: var(--y-lime) !important;
          color: var(--y-lime-ink) !important;
          font-weight: 500 !important;
        }
        [data-slot="sidebar-group-label"] {
          color: rgba(255,255,255,0.38) !important;
          font-family: var(--font-geist-mono), ui-monospace, monospace !important;
          font-size: 10px !important;
          font-weight: 400 !important;
          letter-spacing: 0.16em !important;
          text-transform: uppercase !important;
        }
        [data-slot="sidebar-inset"] {
          background: var(--y-bg) !important;
        }

        /* Pastille de compteur dans la navigation */
        .cand-nav-badge {
          background: var(--y-lime);
          color: var(--y-lime-ink);
          font-size: 10px;
          font-weight: 700;
          border-radius: 99px;
          min-width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 5px;
        }
        [data-active="true"] .cand-nav-badge {
          background: var(--y-lime-ink);
          color: var(--y-lime);
        }

        /* ── Composants de formulaire (shadcn) dans l'espace candidat ── */
        .cand-area [data-slot="card"] {
          border: 0 !important;
          border-radius: 28px !important;
          background: var(--y-bg-pure) !important;
          box-shadow: inset 0 0 0 1px var(--y-line) !important;
        }
        .cand-area [data-slot="card-title"] {
          font-weight: 500 !important;
          letter-spacing: -0.025em !important;
          font-size: 18px !important;
          color: var(--y-ink) !important;
        }
        .cand-area [data-slot="card-description"] { color: var(--y-ink-3) !important; }
        .cand-area [data-slot="label"] {
          font-weight: 400 !important;
          font-size: 13px !important;
          color: var(--y-ink-2) !important;
        }
        .cand-area [data-slot="input"],
        .cand-area [data-slot="textarea"],
        .cand-area [data-slot="select-trigger"],
        .cand-area select,
        .cand-area [role="combobox"] {
          background: var(--y-bg-soft) !important;
          border-color: transparent !important;
          border-radius: 16px !important;
          box-shadow: none !important;
          color: var(--y-ink) !important;
        }
        .cand-area [data-slot="input"],
        .cand-area [data-slot="select-trigger"],
        .cand-area select { min-height: 44px !important; }
        .cand-area [data-slot="input"]:focus-visible,
        .cand-area [data-slot="textarea"]:focus-visible,
        .cand-area select:focus-visible {
          box-shadow: inset 0 0 0 1.5px var(--y-ink) !important;
        }
        .cand-area [data-slot="button"] { border-radius: 999px !important; }
        .cand-area [data-slot="badge"] { border-radius: 999px !important; }
        .cand-area [data-slot="tabs-list"] { border-radius: 999px !important; background: var(--y-bg-soft) !important; }
        .cand-area [data-slot="tabs-trigger"] { border-radius: 999px !important; }
        .cand-area [data-slot="tabs-trigger"][data-state="active"] { background: var(--y-bg-ink) !important; color: #fff !important; }
      `}</style>

      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 60)",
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
        <CandidatSidebar variant="inset" />
        <SidebarInset>
          <div className="flex flex-1 flex-col" style={{ overflow: "hidden", height: "100%" }}>
            <main className="cand-area flex-1" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
              {children}
            </main>
          </div>
        </SidebarInset>
      </SidebarProvider>
      <Toaster />
    </AuthGuard>
  );
}
