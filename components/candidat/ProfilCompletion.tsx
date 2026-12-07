"use client";

import Link from "next/link";
import { IconArrowUpRight, IconCheck } from "@tabler/icons-react";

interface ProfilCompletionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  candidat: any;
}

interface Step {
  label: string;
  done: boolean;
  url: string;
}

/** Étapes de complétion du profil (source unique pour le tableau de bord et la page profil). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function profilSteps(candidat: any): Step[] {
  return [
    { label: "Photo de profil", done: !!candidat.image, url: "/candidat/profil" },
    { label: "Biographie", done: !!candidat.bio && candidat.bio.length > 20, url: "/candidat/profil" },
    { label: "Compétences (3 minimum)", done: (candidat.candidatCompetences?.length ?? 0) >= 3, url: "/candidat/profil" },
    { label: "CV", done: !!candidat.cv, url: "/candidat/documents" },
    { label: "Expérience professionnelle", done: (candidat.experiences?.length ?? 0) > 0, url: "/candidat/experiences" },
    { label: "Formation", done: (candidat.formations?.length ?? 0) > 0, url: "/candidat/experiences" },
    { label: "Statut de disponibilité", done: !!candidat.statut, url: "/candidat/profil" },
    { label: "Localisation", done: !!candidat.ville || !!candidat.pays, url: "/candidat/profil" },
  ];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function profilPct(candidat: any) {
  const steps = profilSteps(candidat);
  return Math.round((steps.filter((s) => s.done).length / steps.length) * 100);
}

/** Complétion du profil candidat : anneau de progression + étapes manquantes cliquables. */
export function ProfilCompletion({ candidat }: ProfilCompletionProps) {
  if (!candidat) return null;

  const steps = profilSteps(candidat);

  const done = steps.filter((s) => s.done).length;
  const pct = Math.round((done / steps.length) * 100);
  const missing = steps.filter((s) => !s.done);
  const R = 34;
  const C = 2 * Math.PI * R;

  return (
    <div className="rounded-[28px] p-6 flex flex-col sm:flex-row gap-6" style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}>
      <div className="flex sm:flex-col items-center sm:items-start gap-4 sm:w-44 shrink-0">
        <div className="relative w-[84px] h-[84px] shrink-0">
          <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90" aria-hidden="true">
            <circle cx="42" cy="42" r={R} fill="none" stroke="var(--y-bg-soft)" strokeWidth="8" />
            <circle
              cx="42" cy="42" r={R} fill="none"
              stroke={pct === 100 ? "var(--y-lime-600)" : "var(--y-primary)"}
              strokeWidth="8" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)}
              style={{ transition: "stroke-dashoffset 600ms ease" }}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xl font-medium tracking-[-0.04em]" style={{ color: "var(--y-ink)" }}>
            {pct}%
          </span>
        </div>
        <div>
          <div className="text-[15px] font-medium tracking-[-0.02em]" style={{ color: "var(--y-ink)" }}>Votre profil</div>
          <div className="text-[13px] mt-0.5" style={{ color: "var(--y-ink-3)" }}>
            {pct === 100 ? "Complet, bravo !" : `${done} étape${done > 1 ? "s" : ""} sur ${steps.length}`}
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        {pct === 100 ? (
          <p className="text-[14px] leading-relaxed" style={{ color: "var(--y-ink-2)" }}>
            Votre profil est complet : les recruteurs voient toutes vos informations et le matching fonctionne au mieux.
          </p>
        ) : (
          <>
            <p className="text-[13px] mb-3" style={{ color: "var(--y-ink-2)" }}>
              Un profil complet remonte mieux dans le matching. Il vous manque :
            </p>
            <div className="flex flex-wrap gap-2">
              {missing.map((s) => (
                <Link
                  key={s.label}
                  href={s.url}
                  className="group inline-flex items-center gap-1.5 h-8 pl-3 pr-2 rounded-full text-[13px] transition-colors hover:bg-[var(--y-bg-ink)] hover:text-white"
                  style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}
                >
                  {s.label}
                  <IconArrowUpRight size={13} className="opacity-60" />
                </Link>
              ))}
            </div>
            {done > 0 && (
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                {steps.filter((s) => s.done).map((s) => (
                  <span key={s.label} className="inline-flex items-center gap-1 text-[12px]" style={{ color: "var(--y-ink-3)" }}>
                    <IconCheck size={12} style={{ color: "var(--y-ink)" }} /> {s.label}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
