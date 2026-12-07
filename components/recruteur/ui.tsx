"use client";

/*
 * Briques visuelles de l'espace recruteur.
 * Tout passe par les variables --y-* : elles ont une version claire et une version sombre
 * (voir app/recruteur/layout.tsx), donc ces composants restent lisibles dans les deux thèmes.
 */

import type { CSSProperties, ReactNode } from "react";
import { IconSearch } from "@tabler/icons-react";

export const recCard = "rounded-[28px]";
export const recCardStyle: CSSProperties = { background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" };

/** Bouton pilule. `tone` : lime (action principale), ink, outline, ghost, danger. */
export function recBtn(tone: "lime" | "ink" | "outline" | "ghost" | "danger" = "outline", size: "sm" | "md" = "md") {
  const base = `inline-flex items-center justify-center gap-1.5 rounded-full transition-[filter,background,color] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap ${
    size === "sm" ? "h-8 px-3 text-[12.5px]" : "h-10 px-4 text-[13px]"
  }`;
  const tones: Record<string, string> = {
    lime: "font-medium hover:brightness-95",
    ink: "font-medium hover:brightness-110",
    outline: "hover:bg-[var(--y-bg-soft)]",
    ghost: "hover:bg-[var(--y-bg-soft)]",
    danger: "hover:bg-[rgba(220,38,38,0.08)]",
  };
  return `${base} ${tones[tone]}`;
}
export function recBtnStyle(tone: "lime" | "ink" | "outline" | "ghost" | "danger" = "outline"): CSSProperties {
  switch (tone) {
    case "lime": return { background: "var(--y-lime)", color: "var(--y-lime-ink)" };
    case "ink": return { background: "var(--y-ink)", color: "var(--y-bg-pure)" };
    case "danger": return { color: "#e5484d", boxShadow: "inset 0 0 0 1px rgba(229,72,77,0.35)" };
    case "ghost": return { color: "var(--y-ink-2)" };
    default: return { color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" };
  }
}

/** En-tête de page : petite ligne mono, grand titre sur deux tons, actions à droite. */
export function RecPageIntro({ eyebrow, title, muted, children }: { eyebrow: string; title: ReactNode; muted?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
      <div className="min-w-0">
        <p className="text-[11px] font-mono uppercase tracking-[0.18em] inline-flex items-center gap-2" style={{ color: "var(--y-ink-3)" }}>
          <span className="w-1 h-1 rounded-full" style={{ background: "var(--y-ink)" }} />
          {eyebrow}
        </p>
        <h2 className="mt-3 text-[2rem] md:text-[2.6rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
          {title}
          {muted !== undefined && (
            <>
              <br />
              <span style={{ color: "var(--y-ink-4)" }}>{muted}</span>
            </>
          )}
        </h2>
      </div>
      {children && <div className="flex flex-wrap gap-2 shrink-0">{children}</div>}
    </div>
  );
}

/** Filtres en pilules avec compteur. */
export function RecTabs<T extends string>({ value, onChange, items, label }: {
  value: T;
  onChange: (v: T) => void;
  items: { value: T; label: string; count?: number }[];
  label: string;
}) {
  return (
    <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1" role="tablist" aria-label={label}>
      {items.map((it) => {
        const on = it.value === value;
        return (
          <button
            key={it.value}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(it.value)}
            className="h-9 pl-4 pr-3 rounded-full text-[13px] inline-flex items-center gap-2 shrink-0 transition-colors"
            style={on ? { background: "var(--y-ink)", color: "var(--y-bg-pure)" } : { color: "var(--y-ink-2)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
          >
            {it.label}
            {it.count !== undefined && (
              <span
                className="min-w-5 h-5 px-1.5 rounded-full text-[11px] tabular-nums inline-flex items-center justify-center"
                style={on ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-bg-soft)", color: "var(--y-ink-3)" }}
              >
                {it.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function RecSearch({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="relative flex-1 min-w-[220px]">
      <IconSearch size={16} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--y-ink-3)" }} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-11 pl-11 pr-4 rounded-full text-[14px] outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--y-ink)] placeholder:text-[var(--y-ink-4)]"
        style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}
      />
    </label>
  );
}

/** Liste déroulante native, habillée comme le champ de recherche. */
export function RecSelect({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; label: string }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 pl-4 pr-9 rounded-full text-[14px] outline-none appearance-none cursor-pointer max-w-[240px] truncate"
      style={{
        background: "var(--y-bg-soft) url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%23888' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\") no-repeat right 14px center",
        color: "var(--y-ink)",
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

/** Statuts de candidature : libellé et couleurs, communs à toutes les pages. */
export const STATUTS_CANDIDATURE: Record<string, { label: string; bg: string; fg: string; dot: string }> = {
  EN_ATTENTE: { label: "En attente", bg: "var(--y-bg-soft)", fg: "var(--y-ink-2)", dot: "var(--y-ink-4)" },
  EN_REVISION: { label: "En révision", bg: "var(--y-primary-50)", fg: "var(--y-primary-700)", dot: "var(--y-primary)" },
  ACCEPTE: { label: "Acceptée", bg: "var(--y-lime)", fg: "var(--y-lime-ink)", dot: "var(--y-lime-ink)" },
  REFUSE: { label: "Refusée", bg: "rgba(229,72,77,0.12)", fg: "#e5484d", dot: "#e5484d" },
};

export function RecStatus({ status, label }: { status: string; label?: string }) {
  const s = STATUTS_CANDIDATURE[status] ?? { label: status, bg: "var(--y-bg-soft)", fg: "var(--y-ink-2)", dot: "var(--y-ink-4)" };
  return (
    <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[12px] font-medium whitespace-nowrap" style={{ background: s.bg, color: s.fg }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
      {label ?? s.label}
    </span>
  );
}

const AVATAR_TONES = [
  { bg: "var(--y-primary-100)", fg: "var(--y-primary-700)" },
  { bg: "var(--y-lime)", fg: "var(--y-lime-ink)" },
  { bg: "var(--y-bg-soft)", fg: "var(--y-ink)" },
];

export function RecAvatar({ name, image, size = 44, neutral }: { name: string; image?: string | null; size?: number; neutral?: boolean }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";
  const tone = neutral ? AVATAR_TONES[2] : AVATAR_TONES[(name.charCodeAt(0) || 0) % AVATAR_TONES.length];
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt="" className="rounded-full object-cover shrink-0" style={{ width: size, height: size }} />;
  }
  return (
    <span className="rounded-full flex items-center justify-center font-medium shrink-0" style={{ width: size, height: size, fontSize: size * 0.34, background: tone.bg, color: tone.fg }}>
      {initials}
    </span>
  );
}

export function RecEmpty({ icon, title, text, children }: { icon: ReactNode; title: string; text: string; children?: ReactNode }) {
  return (
    <div className={`${recCard} px-6 py-14 flex flex-col items-center text-center`} style={recCardStyle}>
      <span className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}>{icon}</span>
      <h3 className="mt-4 text-lg font-medium tracking-[-0.02em]" style={{ color: "var(--y-ink)" }}>{title}</h3>
      <p className="mt-1 max-w-sm text-[14px]" style={{ color: "var(--y-ink-3)" }}>{text}</p>
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

export function RecSkeletonList({ rows = 3, height = 120 }: { rows?: number; height?: number }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="yl-skel" style={{ height, borderRadius: 28 }} />
      ))}
    </div>
  );
}

export const dateFr = (d: string | Date, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  new Date(d).toLocaleDateString("fr-FR", opts);

/** "il y a 3 j", "aujourd'hui"… */
export function depuis(d: string | Date) {
  const jours = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
  if (jours <= 0) return "aujourd'hui";
  if (jours === 1) return "hier";
  if (jours < 30) return `il y a ${jours} j`;
  return dateFr(d, { day: "numeric", month: "short", year: "numeric" });
}
