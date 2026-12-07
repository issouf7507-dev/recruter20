"use client";

import Link from "next/link";
import { IconMapPin, IconCalendarEvent, IconArrowUpRight, IconCheck } from "@tabler/icons-react";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** « 450k – 600k FCFA » / « 1,2M FCFA » */
export function formatSalaire(min?: number | null, max?: number | null, currency?: string | null) {
  const cur = !currency || currency === "XOF" ? "FCFA" : currency;
  const k = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(".0", "").replace(".", ",")}M` : `${Math.round(n / 1000)}k`);
  if (min && max) return `${k(min)} – ${k(max)} ${cur}`;
  if (min || max) return `${k((min || max)!)} ${cur}`;
  return null;
}

export const CRITERES: Record<string, string> = {
  competences: "Compétences",
  localisation: "Localisation",
  experience: "Expérience",
  domaine: "Domaine",
  disponibilite: "Disponibilité",
  formations: "Formation",
};

function ScoreRing({ score, dark }: { score: number; dark?: boolean }) {
  const R = 20;
  const C = 2 * Math.PI * R;
  const color = score >= 80 ? "var(--y-lime-600)" : score >= 60 ? "var(--y-primary)" : dark ? "rgba(255,255,255,0.4)" : "var(--y-ink-4)";
  return (
    <div className="relative w-14 h-14 shrink-0" aria-label={`Correspondance ${score} %`}>
      <svg viewBox="0 0 48 48" className="w-full h-full -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r={R} fill="none" stroke={dark ? "rgba(255,255,255,0.12)" : "var(--y-bg-soft)"} strokeWidth="5" />
        <circle cx="24" cy="24" r={R} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - score / 100)} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[13px] font-semibold tabular-nums" style={{ color: dark ? "#fff" : "var(--y-ink)" }}>
        {score}%
      </span>
    </div>
  );
}

export function OffreCandidatCard({
  offre,
  applied,
  pending,
  onApply,
  score,
  forces = [],
  featured = false,
}: {
  offre: any;
  applied: boolean;
  pending?: boolean;
  onApply: () => void;
  score?: number;
  forces?: string[];
  featured?: boolean;
}) {
  const salaire = formatSalaire(offre.salaryMin, offre.salaryMax, offre.salaryCurrency);
  const dark = featured;
  const ink = dark ? "#fff" : "var(--y-ink)";
  const sub = dark ? "rgba(255,255,255,0.65)" : "var(--y-ink-3)";

  return (
    <article
      className="rounded-[24px] p-5 md:p-6 flex flex-col h-full"
      style={dark ? { background: "var(--y-bg-ink)" } : { background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
    >
      <div className="flex items-start gap-3">
        {offre.logo ? (
          <img src={offre.logo} alt="" className="w-11 h-11 rounded-2xl object-cover shrink-0" />
        ) : (
          <span
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-[15px] font-semibold shrink-0"
            style={dark ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}
          >
            {(offre.company ?? offre.title ?? "?").charAt(0).toUpperCase()}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <h3 className={`${featured ? "text-xl md:text-2xl" : "text-[17px]"} font-medium tracking-[-0.025em] leading-snug`} style={{ color: ink }}>
            {offre.title}
          </h3>
          {offre.company && <div className="mt-0.5 text-[13px] truncate" style={{ color: sub }}>{offre.company}</div>}
        </div>
        {typeof score === "number" && <ScoreRing score={score} dark={dark} />}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {offre.location && (
          <span className="inline-flex items-center gap-1 text-[12px] px-2.5 py-1 rounded-full" style={dark ? { background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.85)" } : { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}>
            <IconMapPin size={12} /> {offre.location}
          </span>
        )}
        {offre.type && (
          <span className="text-[12px] px-2.5 py-1 rounded-full" style={dark ? { background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.85)" } : { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}>
            {offre.type}
          </span>
        )}
        {salaire && (
          <span className="text-[12px] font-medium px-2.5 py-1 rounded-full" style={dark ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}>
            {salaire}
          </span>
        )}
      </div>

      {forces.length > 0 && (
        <div className="mt-4">
          <div className="text-[11px] font-mono uppercase tracking-[0.12em]" style={{ color: dark ? "var(--y-lime)" : "var(--y-ink-3)" }}>Points forts</div>
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
            {forces.map((f) => (
              <span key={f} className="inline-flex items-center gap-1 text-[13px]" style={{ color: dark ? "rgba(255,255,255,0.85)" : "var(--y-ink-2)" }}>
                <IconCheck size={13} style={{ color: dark ? "var(--y-lime)" : "var(--y-primary-700)" }} /> {CRITERES[f] ?? f}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto pt-5">
        {offre.duedate && (
          <div className="mb-3 inline-flex items-center gap-1 text-[12px]" style={{ color: sub }}>
            <IconCalendarEvent size={13} />
            Candidatures jusqu&apos;au {new Date(offre.duedate).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/offres/${offre.id}`}
            target="_blank"
            className="h-10 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] inline-flex items-center justify-center gap-1"
            style={dark ? { color: "#fff", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.3)" } : { color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
          >
            Voir l&apos;offre <IconArrowUpRight size={13} />
          </Link>
          <button
            onClick={onApply}
            disabled={applied || pending}
            className="h-10 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] font-medium inline-flex items-center justify-center gap-1.5 transition-[filter] hover:brightness-95 disabled:cursor-default"
            style={applied ? { background: dark ? "rgba(255,255,255,0.1)" : "var(--y-bg-soft)", color: dark ? "rgba(255,255,255,0.7)" : "var(--y-ink-3)" } : { background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
          >
            {applied ? <><IconCheck size={13} /> Postulé</> : "Postuler"}
          </button>
        </div>
      </div>
    </article>
  );
}
