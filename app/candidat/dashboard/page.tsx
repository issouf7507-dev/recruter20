"use client";

import Link from "next/link";
import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { useCandidat } from "@/lib/hooks/use-candidat";
import { useCandidatures } from "@/lib/hooks/use-candidatures";
import { useAlertes } from "@/lib/hooks/use-alertes";
import { ProfilCompletion } from "@/components/candidat/ProfilCompletion";
import {
  IconArrowUpRight,
  IconCalendarEvent,
  IconMapPin,
  IconSparkles,
  IconBell,
  IconFileText,
  IconVideo,
  IconPhone,
  IconBuilding,
} from "@tabler/icons-react";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Étapes d'une candidature, dans l'ordre du statut côté recruteur.
const STATUTS: Record<string, { label: string; step: number; tone: "soft" | "violet" | "lime" | "muted" }> = {
  EN_ATTENTE: { label: "En attente", step: 1, tone: "soft" },
  EN_REVISION: { label: "En révision", step: 2, tone: "violet" },
  ACCEPTE: { label: "Acceptée", step: 3, tone: "lime" },
  REFUSE: { label: "Non retenue", step: 3, tone: "muted" },
};

const TONES = {
  soft: { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" },
  violet: { background: "var(--y-primary-50)", color: "var(--y-primary-700)" },
  lime: { background: "var(--y-lime)", color: "var(--y-lime-ink)" },
  muted: { background: "var(--y-bg-soft)", color: "var(--y-ink-4)" },
};

const TYPE_ENTRETIEN: Record<string, { label: string; icon: typeof IconVideo }> = {
  VISIO: { label: "Visio", icon: IconVideo },
  TELEPHONE: { label: "Téléphone", icon: IconPhone },
  PRESENTIEL: { label: "Présentiel", icon: IconBuilding },
};

function relativeDay(d: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = new Date(d);
  day.setHours(0, 0, 0, 0);
  const diff = Math.round((day.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Demain";
  if (diff > 1 && diff < 7) return `Dans ${diff} jours`;
  return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

export default function CandidatDashboardPage() {
  const { candidat } = useCandidat();
  const { candidatures = [] } = useCandidatures(candidat?.id);
  const { data: alertes = [] } = useAlertes(candidat?.id);

  const list = candidatures as any[];
  const total = list.length;
  const enRevision = list.filter((c) => c.status === "EN_REVISION").length;
  const acceptees = list.filter((c) => c.status === "ACCEPTE").length;
  const alertesAct = (alertes as any[]).filter((a) => a.active).length;
  const dernieres = list.slice(0, 5);

  // Prochain entretien planifié, toutes candidatures confondues
  const now = Date.now();
  const prochains = list
    .flatMap((c) => (c.entretiens ?? []).map((e: any) => ({ ...e, offre: c.jobOffer })))
    .filter((e) => e.statut === "PLANIFIE" && new Date(e.dateHeure).getTime() > now)
    .sort((a, b) => new Date(a.dateHeure).getTime() - new Date(b.dateHeure).getTime());
  const prochain = prochains[0];

  const mois = new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const resume =
    prochains.length > 0
      ? `${prochains.length} entretien${prochains.length > 1 ? "s" : ""} à venir`
      : total > 0
        ? `${total} candidature${total > 1 ? "s" : ""} en cours`
        : "Prêt·e à postuler ?";

  const STATS = [
    { label: "Candidatures", value: total, tone: "ink" as const },
    { label: "En révision", value: enRevision, tone: "soft" as const },
    { label: "Acceptées", value: acceptees, tone: "soft" as const },
    { label: "Alertes actives", value: alertesAct, tone: "soft" as const },
  ];

  return (
    <>
      <CandidatHeader title="Tableau de bord" />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          {/* ── Accueil ── */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] inline-flex items-center gap-2" style={{ color: "var(--y-ink-3)" }}>
                <span className="w-1 h-1 rounded-full" style={{ background: "var(--y-ink)" }} />
                Espace candidat · {mois}
              </p>
              <h2 className="mt-3 text-[2rem] md:text-[2.6rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
                Bonjour{candidat?.prenom ? ` ${candidat.prenom}` : ""},
                <br />
                <span style={{ color: "var(--y-ink-4)" }}>{resume.toLowerCase()}.</span>
              </h2>
            </div>
            <Link
              href="/candidat/matching"
              className="group self-start md:self-auto inline-flex items-center gap-3 h-11 pl-5 pr-1.5 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium transition-[filter] hover:brightness-95"
              style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
            >
              Offres pour moi
              <span className="w-8 h-8 rounded-full flex items-center justify-center transition-transform group-hover:rotate-45" style={{ background: "var(--y-lime-ink)", color: "#fff" }}>
                <IconArrowUpRight size={14} />
              </span>
            </Link>
          </div>

          {/* ── Prochain entretien + chiffres ── */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-3">
            {prochain ? (
              <Link
                href="/candidat/entretiens"
                className="group rounded-[28px] p-6 md:p-7 flex flex-col min-h-[220px] transition-transform hover:-translate-y-0.5"
                style={{ background: "var(--y-bg-ink)" }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em]" style={{ color: "var(--y-lime)" }}>
                    <span className="relative flex w-2 h-2">
                      <span className="absolute inset-0 rounded-full animate-ping" style={{ background: "var(--y-lime)", opacity: 0.6 }} />
                      <span className="relative w-2 h-2 rounded-full" style={{ background: "var(--y-lime)" }} />
                    </span>
                    Prochain entretien
                  </span>
                  <span className="w-9 h-9 rounded-full flex items-center justify-center transition-transform group-hover:rotate-45" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                    <IconArrowUpRight size={15} />
                  </span>
                </div>
                <div className="mt-auto pt-8 flex items-end gap-5">
                  <div className="rounded-2xl px-4 py-3 text-center shrink-0" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                    <div className="text-[11px] font-mono uppercase">
                      {new Date(prochain.dateHeure).toLocaleDateString("fr-FR", { month: "short" })}
                    </div>
                    <div className="text-3xl font-medium leading-none tracking-[-0.04em]">{new Date(prochain.dateHeure).getDate()}</div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px]" style={{ color: "rgba(255,255,255,0.6)" }}>
                      {relativeDay(new Date(prochain.dateHeure))} ·{" "}
                      {new Date(prochain.dateHeure).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                    <div className="mt-1 text-2xl font-medium tracking-[-0.035em] truncate" style={{ color: "#fff" }}>
                      {prochain.offre?.title ?? prochain.titre}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]" style={{ color: "rgba(255,255,255,0.7)" }}>
                      {prochain.offre?.company && <span>{prochain.offre.company}</span>}
                      {TYPE_ENTRETIEN[prochain.type] && (
                        <span className="inline-flex items-center gap-1.5">
                          {(() => {
                            const T = TYPE_ENTRETIEN[prochain.type].icon;
                            return <T size={14} />;
                          })()}
                          {TYPE_ENTRETIEN[prochain.type].label}
                        </span>
                      )}
                      {prochain.lieu && <span className="truncate">{prochain.lieu}</span>}
                    </div>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="rounded-[28px] p-6 md:p-7 flex flex-col min-h-[220px]" style={{ background: "var(--y-bg-soft)" }}>
                <span className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: "var(--y-bg-pure)", color: "var(--y-ink)" }}>
                  <IconCalendarEvent size={19} />
                </span>
                <div className="mt-auto pt-8">
                  <div className="text-xl font-medium tracking-[-0.03em]" style={{ color: "var(--y-ink)" }}>Aucun entretien prévu</div>
                  <p className="mt-1 text-[14px]" style={{ color: "var(--y-ink-3)" }}>
                    Dès qu&apos;un recruteur vous propose un entretien, il apparaît ici avec sa date et son lieu.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="rounded-[24px] p-5 flex flex-col min-h-[104px]"
                  style={{ background: s.tone === "ink" ? "var(--y-primary)" : "var(--y-bg-pure)", boxShadow: s.tone === "ink" ? undefined : "inset 0 0 0 1px var(--y-line)" }}
                >
                  <span className="text-[13px]" style={{ color: s.tone === "ink" ? "rgba(255,255,255,0.8)" : "var(--y-ink-3)" }}>{s.label}</span>
                  <span className="mt-auto text-4xl font-medium tracking-[-0.045em]" style={{ color: s.tone === "ink" ? "#fff" : "var(--y-ink)" }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Candidatures + à faire ── */}
          <div className="mt-3 grid grid-cols-1 lg:grid-cols-[1.4fr_0.6fr] gap-3 items-start">
            <section className="rounded-[28px] p-6 md:p-7" style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-medium tracking-[-0.025em]" style={{ color: "var(--y-ink)" }}>Mes candidatures</h3>
                <Link href="/candidat/candidatures" className="text-[11.5px] font-mono uppercase tracking-[0.08em] hover:underline" style={{ color: "var(--y-ink-2)" }}>
                  Tout voir
                </Link>
              </div>

              {dernieres.length === 0 ? (
                <div className="py-10 text-center">
                  <span className="w-12 h-12 mx-auto rounded-full flex items-center justify-center" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-3)" }}>
                    <IconFileText size={20} />
                  </span>
                  <p className="mt-4 text-[15px] font-medium" style={{ color: "var(--y-ink)" }}>Pas encore de candidature</p>
                  <p className="mt-1 text-[13px]" style={{ color: "var(--y-ink-3)" }}>Trouvez une offre qui vous plaît et postulez en un clic.</p>
                  <Link href="/candidat/offres" className="mt-5 inline-flex h-10 px-5 rounded-full items-center text-[11.5px] font-mono uppercase tracking-[0.08em]" style={{ background: "var(--y-bg-ink)", color: "#fff" }}>
                    Parcourir les offres
                  </Link>
                </div>
              ) : (
                <ul className="flex flex-col">
                  {dernieres.map((c, i) => {
                    const st = STATUTS[c.status] ?? STATUTS.EN_ATTENTE;
                    const refused = c.status === "REFUSE";
                    return (
                      <li key={c.id} className="py-4" style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[15px] font-medium tracking-[-0.015em] truncate" style={{ color: refused ? "var(--y-ink-3)" : "var(--y-ink)" }}>
                              {c.jobOffer?.title ?? "Offre"}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[12.5px]" style={{ color: "var(--y-ink-3)" }}>
                              {c.jobOffer?.company && <span>{c.jobOffer.company}</span>}
                              {c.jobOffer?.location && (
                                <span className="inline-flex items-center gap-1"><IconMapPin size={12} />{c.jobOffer.location}</span>
                              )}
                            </div>
                          </div>
                          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full shrink-0" style={TONES[st.tone]}>{st.label}</span>
                        </div>
                        {/* Progression : envoyée → en révision → réponse */}
                        <div className="mt-3 grid grid-cols-3 gap-1.5">
                          {["Envoyée", "En révision", "Réponse"].map((label, k) => {
                            const reached = k === 0 || st.step > k;
                            const color = refused && k === 2 ? "var(--y-ink-4)" : reached ? (k === 2 ? "var(--y-lime-600)" : "var(--y-primary)") : "var(--y-bg-soft)";
                            return (
                              <div key={label}>
                                <div className="h-1.5 rounded-full" style={{ background: color }} />
                                <div className="mt-1.5 text-[11px]" style={{ color: reached ? "var(--y-ink-2)" : "var(--y-ink-4)" }}>{label}</div>
                              </div>
                            );
                          })}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <aside className="flex flex-col gap-3">
              {[
                { href: "/candidat/matching", icon: IconSparkles, t: "Offres recommandées", d: "Les postes qui correspondent à votre profil.", dark: true },
                { href: "/candidat/notifications", icon: IconBell, t: "Notifications", d: "Réponses des recruteurs et nouvelles offres." },
                { href: "/candidat/documents", icon: IconFileText, t: "Mes documents", d: "CV et lettres de motivation." },
              ].map((a) => (
                <Link
                  key={a.t}
                  href={a.href}
                  className="group rounded-[24px] p-5 flex items-start gap-3 transition-transform hover:-translate-y-0.5"
                  style={{ background: a.dark ? "var(--y-bg-ink)" : "var(--y-bg-pure)", boxShadow: a.dark ? undefined : "inset 0 0 0 1px var(--y-line)" }}
                >
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={a.dark ? { background: "rgba(217,255,91,0.14)", color: "var(--y-lime)" } : { background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}
                  >
                    <a.icon size={17} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-medium tracking-[-0.015em]" style={{ color: a.dark ? "#fff" : "var(--y-ink)" }}>{a.t}</span>
                    <span className="block mt-0.5 text-[13px]" style={{ color: a.dark ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>{a.d}</span>
                  </span>
                  <IconArrowUpRight size={16} className="shrink-0 transition-transform group-hover:rotate-45" style={{ color: a.dark ? "var(--y-lime)" : "var(--y-ink-3)" }} />
                </Link>
              ))}
            </aside>
          </div>

          {/* ── Profil ── */}
          <div className="mt-3">
            <ProfilCompletion candidat={candidat} />
          </div>
        </div>
      </div>
    </>
  );
}
