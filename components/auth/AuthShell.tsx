"use client";

/**
 * Mise en page commune des pages d'authentification :
 * panneau « ciel » à gauche (desktop uniquement), contenu à droite.
 * Aucun chiffre ni témoignage : uniquement ce que la plateforme fait réellement.
 */

import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowLeft, Check, Calendar, Sparkles } from "lucide-react";

export type AuthUserType = "candidat" | "recruteur";

const PANEL: Record<AuthUserType | "neutre", { title: string; muted: string; points: string[]; foot: string }> = {
  candidat: {
    title: "Votre prochain poste",
    muted: "commence ici.",
    points: [
      "Un profil et un CV déposés une fois, puis postulez en un clic",
      "Le statut de chaque candidature, mis à jour par le recruteur",
      "Des offres recommandées chaque semaine selon votre profil",
    ],
    foot: "Gratuit pour les candidats",
  },
  recruteur: {
    title: "Tout votre recrutement,",
    muted: "au même endroit.",
    points: [
      "Publiez une offre et partagez-la sur LinkedIn en un clic",
      "Triez avec le score de matching et l'analyse IA",
      "Suivez chaque candidat en équipe sur un kanban",
    ],
    foot: "Plan Découverte gratuit · prix en FCFA",
  },
  neutre: {
    title: "Le bon talent,",
    muted: "le bon emploi.",
    points: [
      "Pour les candidats : postuler et suivre ses candidatures",
      "Pour les recruteurs : publier, trier et recruter en équipe",
      "Conçu à Abidjan pour l'Afrique francophone",
    ],
    foot: "Paiement en FCFA · Mobile Money",
  },
};

/* Aperçus produit, différents selon le public */
function CandidatPreview() {
  const rows = [
    { t: "Comptable confirmé·e", s: "En révision", dark: true },
    { t: "Contrôleur de gestion", s: "En attente" },
  ];
  return (
    <div className="flex flex-col gap-2">
      <div className="rounded-2xl p-3.5 flex items-center gap-3" style={{ background: "var(--y-lime)" }}>
        <Calendar size={16} style={{ color: "var(--y-lime-ink)" }} />
        <div className="text-[12.5px] leading-snug" style={{ color: "var(--y-lime-ink)" }}>
          <b>Entretien jeudi, 10:00</b>
          <br />
          Comptable confirmé·e · Abidjan
        </div>
      </div>
      {rows.map((r) => (
        <div key={r.t} className="rounded-2xl px-3.5 py-3 flex items-center justify-between gap-3" style={{ background: "#fff" }}>
          <span className="text-[12.5px] font-medium truncate" style={{ color: "var(--y-ink)" }}>{r.t}</span>
          <span
            className="text-[10.5px] font-medium px-2 py-0.5 rounded-full shrink-0"
            style={r.dark ? { background: "var(--y-bg-ink)", color: "#fff" } : { background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}
          >
            {r.s}
          </span>
        </div>
      ))}
    </div>
  );
}

function RecruteurPreview() {
  const cols = [
    { t: "Reçues", n: ["Awa K.", "Yao B."] },
    { t: "Entretien", n: ["Moussa D."] },
    { t: "Embauché", n: ["Fatou S."], done: true },
  ];
  return (
    <div className="rounded-2xl p-3" style={{ background: "#fff" }}>
      <div className="flex items-center justify-between px-1 mb-2.5">
        <span className="text-[12px] font-medium" style={{ color: "var(--y-ink)" }}>Comptable confirmé·e</span>
        <span className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full" style={{ background: "var(--y-bg-ink)", color: "var(--y-lime)" }}>
          <Sparkles size={10} /> 92 % match
        </span>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {cols.map((c) => (
          <div key={c.t} className="rounded-xl p-2 flex flex-col gap-1.5" style={{ background: c.done ? "rgba(217,255,91,0.45)" : "var(--y-bg-soft)" }}>
            <span className="text-[10px]" style={{ color: "var(--y-ink-3)" }}>{c.t}</span>
            {c.n.map((n) => (
              <span key={n} className="rounded-lg px-2 py-1.5 text-[10.5px] font-medium" style={{ background: "#fff", color: "var(--y-ink)" }}>{n}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuthLogo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="Ylsix — accueil">
      <Image
        src={light ? "/img/icon1.png" : "/img/icon2.png"}
        alt="Ylsix"
        width={90}
        height={36}
        className="h-8 w-auto"
        style={{ width: "auto", ...(light ? { filter: "brightness(0) invert(1)" } : {}) }}
        priority
      />
    </Link>
  );
}

export default function AuthShell({
  userType,
  topRight,
  children,
}: {
  userType?: AuthUserType;
  topRight?: ReactNode;
  children: ReactNode;
}) {
  const p = PANEL[userType ?? "neutre"];

  return (
    <div className="min-h-screen p-2 md:p-3 grid grid-cols-1 lg:grid-cols-2 gap-3" style={{ background: "var(--y-bg)" }}>
      {/* ── Panneau visuel ── */}
      <aside className="yl-sky relative overflow-hidden rounded-[28px] hidden lg:flex flex-col p-10 xl:p-12">
        <div className="yl-cloud" style={{ width: 420, height: 130, left: -80, bottom: 10, opacity: 0.8 }} />
        <div className="yl-cloud" style={{ width: 360, height: 120, right: -60, bottom: 50, opacity: 0.7 }} />

        <div className="relative z-10 flex items-center justify-between">
          <AuthLogo light />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] transition-colors hover:bg-[rgba(20,10,60,0.5)]"
            style={{ background: "rgba(20,10,60,0.32)", color: "#fff" }}
          >
            <ArrowLeft size={13} /> Accueil
          </Link>
        </div>

        <div className="relative z-10 mt-auto mb-auto pt-16 max-w-md">
          <h2 className="text-4xl xl:text-5xl leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "#fff" }}>
            {p.title}
            <br />
            <span style={{ color: "rgba(255,255,255,0.62)" }}>{p.muted}</span>
          </h2>
          <ul className="mt-8 flex flex-col gap-3">
            {p.points.map((pt) => (
              <li key={pt} className="flex items-start gap-3 text-[15px] leading-snug" style={{ color: "rgba(255,255,255,0.9)" }}>
                <span className="mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                  <Check size={11} strokeWidth={3} />
                </span>
                {pt}
              </li>
            ))}
          </ul>
        </div>

        {userType && (
          <div className="relative z-10 max-w-sm w-full">
            {userType === "candidat" ? <CandidatPreview /> : <RecruteurPreview />}
          </div>
        )}
        <p className="relative z-10 mt-6 text-[11px] font-mono uppercase tracking-[0.12em]" style={{ color: "var(--y-ink-2)" }}>
          {p.foot}
        </p>
      </aside>

      {/* ── Contenu ── */}
      <main className="flex flex-col min-h-[calc(100vh-1rem)] lg:min-h-0 px-3 sm:px-6 lg:px-10 py-4 lg:py-6">
        <div className="flex items-center justify-between gap-3">
          <div className="lg:invisible">
            <AuthLogo />
          </div>
          <div className="flex items-center gap-2">{topRight}</div>
        </div>

        <div className="flex-1 flex items-center justify-center py-10">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 pt-4 text-[12px]" style={{ borderTop: "1px solid var(--y-line)", color: "var(--y-ink-3)" }}>
          <span>© 2026 Ylsix · Abidjan</span>
          <Link href="/contact" className="hover:underline">Besoin d&apos;aide ?</Link>
        </footer>
      </main>
    </div>
  );
}

/* ── Éléments de formulaire partagés ── */

export const authInputCls =
  "w-full h-12 rounded-2xl px-4 text-[15px] outline-none transition-shadow placeholder:text-[var(--y-ink-4)]";

export function authInputStyle(error?: boolean) {
  return {
    background: "var(--y-bg-soft)",
    color: "var(--y-ink)",
    boxShadow: error ? "inset 0 0 0 1.5px #dc2626" : undefined,
  } as const;
}

export function AuthSubmit({ loading, label, loadingLabel, disabled }: { loading?: boolean; label: string; loadingLabel: string; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="w-full h-12 pl-6 pr-1.5 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium flex items-center justify-between gap-3 transition-[filter,transform] hover:brightness-95 hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 disabled:cursor-not-allowed"
      style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
    >
      {loading ? loadingLabel : label}
      <span className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "var(--y-lime-ink)", color: "#fff" }}>
        {loading ? (
          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M7 17 17 7" /><path d="M7 7h10v10" />
          </svg>
        )}
      </span>
    </button>
  );
}

export function AuthHeading({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: ReactNode }) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <p className="text-[11px] font-mono uppercase tracking-[0.18em] inline-flex items-center gap-2 mb-4" style={{ color: "var(--y-ink-2)" }}>
          <span className="w-1 h-1 rounded-full" style={{ background: "var(--y-ink)" }} />
          {eyebrow}
        </p>
      )}
      <h1 className="text-[2rem] md:text-[2.4rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
        {title}
      </h1>
      {text && <p className="mt-3 text-[15px] leading-relaxed" style={{ color: "var(--y-ink-2)" }}>{text}</p>}
    </div>
  );
}

/** Lien « pilule » discret pour la barre du haut. */
export function AuthTopLink({ href, hint, label }: { href: string; hint?: string; label: string }) {
  return (
    <>
      {hint && <span className="hidden sm:inline text-[13px]" style={{ color: "var(--y-ink-3)" }}>{hint}</span>}
      <Link
        href={href}
        className="h-9 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] flex items-center transition-colors hover:bg-[var(--y-bg-soft)]"
        style={{ color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
      >
        {label}
      </Link>
    </>
  );
}
