"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  IconArrowUpRight,
  IconClock,
  IconCalendarDue,
  IconCalendarEvent,
  IconVideo,
  IconPhone,
  IconBuilding,
  IconPlus,
} from "@tabler/icons-react";
import { useSession } from "@/lib/auth-client";
import { useRecruteurByUserId, useCollaborateurByUserId } from "@/lib/hooks/use-recruteurs";
import { useOffers } from "@/lib/hooks/use-offers";
import { useCandidatures } from "@/lib/hooks/use-candidatures";
import { SiteHeader } from "@/components/site-header";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

/* eslint-disable @typescript-eslint/no-explicit-any */

const STATUTS: Record<string, { label: string; style: React.CSSProperties }> = {
  EN_ATTENTE: { label: "En attente", style: { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" } },
  EN_REVISION: { label: "En révision", style: { background: "var(--y-primary-50)", color: "var(--y-primary-700)" } },
  ACCEPTE: { label: "Accepté", style: { background: "var(--y-lime)", color: "var(--y-lime-ink)" } },
  REFUSE: { label: "Refusé", style: { background: "var(--y-bg-soft)", color: "var(--y-ink-4)" } },
};

const TYPE_ENTRETIEN: Record<string, typeof IconVideo> = { VISIO: IconVideo, TELEPHONE: IconPhone, PRESENTIEL: IconBuilding };

const chartConfig = {
  count: { label: "Candidatures", color: "#8c74ff" },
} satisfies ChartConfig;

const nomCandidat = (c?: { prenom?: string | null; nom?: string | null; email?: string }) =>
  c ? `${c.prenom ?? ""} ${c.nom ?? ""}`.trim() || c.email || "—" : "—";

const initiales = (nom: string) => nom.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";

function relativeDay(d: Date) {
  const a = new Date(); a.setHours(0, 0, 0, 0);
  const b = new Date(d); b.setHours(0, 0, 0, 0);
  const diff = Math.round((b.getTime() - a.getTime()) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Demain";
  if (diff < 7) return `Dans ${diff} jours`;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export default function RecruteurDashboardPage() {
  const { data: session } = useSession();
  const { data: recruteur } = useRecruteurByUserId(session?.user?.id);
  const { data: collaborateur } = useCollaborateurByUserId(session?.user?.id);
  const recruteurId = recruteur?.id ?? collaborateur?.recruteurId;

  const { data: offersData } = useOffers({ recruteurId: recruteurId ?? undefined, limit: 500 }, { enabled: !!recruteurId });
  const { candidaturesRecruteur, isLoadingRecruteur: isLoadingCandidatures } = useCandidatures(recruteurId ?? undefined);

  // Entretiens à venir (l'API répond pour le compte recruteur propriétaire)
  const { data: entretiens = [] } = useQuery({
    queryKey: ["dashboard-entretiens", recruteurId],
    queryFn: async () => {
      const res = await fetch("/api/entretiens");
      if (!res.ok) return [];
      const json = await res.json();
      return json.data ?? [];
    },
    enabled: !!recruteurId,
  });

  const offers = offersData?.items ?? [];
  const candidatures: any[] = candidaturesRecruteur ?? [];

  const stats = useMemo(() => {
    return {
      offresActives: offers.filter((o) => o.etat === "active").length,
      totalOffres: offers.length,
      totalCandidatures: candidatures.length,
      enAttente: candidatures.filter((c) => c.status === "EN_ATTENTE").length,
    };
  }, [offers, candidatures]);

  const prochains = useMemo(
    () =>
      (entretiens as any[])
        .filter((e) => e.statut === "PLANIFIE" && new Date(e.dateHeure).getTime() > Date.now())
        .slice(0, 4),
    [entretiens]
  );

  const chartData = useMemo(() => {
    const now = new Date();
    const dayCounts: Record<string, number> = {};
    for (let i = 89; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      dayCounts[d.toISOString().split("T")[0]] = 0;
    }
    candidatures.forEach((c) => {
      const key = new Date(c.createdAt).toISOString().split("T")[0];
      if (key in dayCounts) dayCounts[key]++;
    });
    return Object.entries(dayCounts).sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({ date, count }));
  }, [candidatures]);

  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("30d");
  const filteredChartData = useMemo(() => chartData.slice(-(timeRange === "7d" ? 7 : timeRange === "90d" ? 90 : 30)), [chartData, timeRange]);
  const totalPeriode = filteredChartData.reduce((n, d) => n + d.count, 0);

  const recentCandidatures = useMemo(
    () => [...candidatures].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6),
    [candidatures]
  );

  const funnelData = useMemo(() => {
    const total = candidatures.length || 1;
    const steps = [
      { label: "Reçues", status: null, color: "var(--y-ink)" },
      { label: "En attente", status: "EN_ATTENTE", color: "var(--y-ink-4)" },
      { label: "En révision", status: "EN_REVISION", color: "var(--y-primary)" },
      { label: "Acceptées", status: "ACCEPTE", color: "var(--y-lime-600)" },
    ];
    return steps.map((s) => {
      const count = s.status ? candidatures.filter((c) => c.status === s.status).length : candidatures.length;
      return { ...s, count, pct: Math.round((count / total) * 100) };
    });
  }, [candidatures]);

  const stagnantCandidatures = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 5);
    return candidatures.filter((c) => c.status === "EN_ATTENTE" && new Date(c.updatedAt) < cutoff).slice(0, 5);
  }, [candidatures]);

  const expiringOffers = useMemo(() => {
    const now = new Date();
    const in7days = new Date();
    in7days.setDate(now.getDate() + 7);
    return offers
      .filter((o: any) => o.etat === "active" && o.duedate && new Date(o.duedate) > now && new Date(o.duedate) <= in7days)
      .slice(0, 5);
  }, [offers]);

  const prenom = (recruteur as any)?.firstName ?? session?.user?.name?.split(" ")[0];
  const entreprise = (recruteur as any)?.companyName;
  const mois = new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const card = "rounded-[28px] p-6 md:p-7";
  const cardStyle = { background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" };

  return (
    <>
      <SiteHeader title="Tableau de bord" />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
        {/* ── Accueil ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] inline-flex items-center gap-2" style={{ color: "var(--y-ink-3)" }}>
              <span className="w-1 h-1 rounded-full" style={{ background: "var(--y-ink)" }} />
              {entreprise ? `${entreprise} · ` : ""}{mois}
            </p>
            <h2 className="mt-3 text-[2rem] md:text-[2.6rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
              Bonjour{prenom ? ` ${prenom}` : ""},
              <br />
              <span style={{ color: "var(--y-ink-4)" }}>
                {stats.enAttente > 0
                  ? `${stats.enAttente} candidature${stats.enAttente > 1 ? "s" : ""} à traiter.`
                  : prochains.length > 0
                    ? `${prochains.length} entretien${prochains.length > 1 ? "s" : ""} à venir.`
                    : "tout est à jour."}
              </span>
            </h2>
          </div>
          <Link
            href="/recruteur/candidatures"
            className="group self-start md:self-auto inline-flex items-center gap-3 h-11 pl-5 pr-1.5 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium"
            style={{ background: "var(--y-bg-ink)", color: "#fff" }}
          >
            Traiter les candidatures
            <span className="w-8 h-8 rounded-full flex items-center justify-center transition-transform group-hover:rotate-45" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
              <IconArrowUpRight size={14} />
            </span>
          </Link>
        </div>

        {/* ── Chiffres ── */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Offres actives", value: stats.offresActives, sub: `sur ${stats.totalOffres} publiée${stats.totalOffres > 1 ? "s" : ""}`, href: "/recruteur/offres", tone: "violet" },
            { label: "Candidatures reçues", value: stats.totalCandidatures, sub: "au total", href: "/recruteur/candidatures", tone: "white" },
            { label: "À traiter", value: stats.enAttente, sub: "en attente de réponse", href: "/recruteur/candidatures", tone: stats.enAttente > 0 ? "lime" : "white" },
            { label: "Entretiens à venir", value: prochains.length, sub: "planifiés", href: "/recruteur/entretiens", tone: "white" },
          ].map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="group rounded-[24px] p-5 flex flex-col min-h-[132px] transition-transform hover:-translate-y-0.5"
              style={
                s.tone === "violet"
                  ? { background: "var(--y-primary)" }
                  : s.tone === "lime"
                    ? { background: "var(--y-lime)" }
                    : cardStyle
              }
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[13px]" style={{ color: s.tone === "violet" ? "rgba(255,255,255,0.85)" : s.tone === "lime" ? "var(--y-lime-ink)" : "var(--y-ink-3)" }}>{s.label}</span>
                <IconArrowUpRight size={15} className="transition-transform group-hover:rotate-45" style={{ color: s.tone === "violet" ? "#fff" : s.tone === "lime" ? "var(--y-lime-ink)" : "var(--y-ink-3)" }} />
              </div>
              <span className="mt-auto text-4xl font-medium tracking-[-0.045em]" style={{ color: s.tone === "violet" ? "#fff" : s.tone === "lime" ? "var(--y-lime-ink)" : "var(--y-ink)" }}>{s.value}</span>
              <span className="text-[12px]" style={{ color: s.tone === "violet" ? "rgba(255,255,255,0.9)" : s.tone === "lime" ? "rgba(19,17,28,0.7)" : "var(--y-ink-3)" }}>{s.sub}</span>
            </Link>
          ))}
        </div>

        {/* ── Courbe + entretiens ── */}
        <div className="mt-3 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-3">
          <section className={card} style={cardStyle}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-medium tracking-[-0.025em]" style={{ color: "var(--y-ink)" }}>Candidatures reçues</h3>
                <p className="text-[13px] mt-0.5" style={{ color: "var(--y-ink-3)" }}>
                  {totalPeriode} sur les {timeRange === "7d" ? "7" : timeRange === "90d" ? "90" : "30"} derniers jours
                </p>
              </div>
              <div className="inline-grid grid-cols-3 p-1 rounded-full" style={{ background: "var(--y-bg-soft)" }}>
                {(["7d", "30d", "90d"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setTimeRange(r)}
                    className="h-8 px-3 rounded-full text-[12px]"
                    style={timeRange === r ? { background: "var(--y-bg-ink)", color: "#fff" } : { color: "var(--y-ink-2)" }}
                  >
                    {r === "7d" ? "7 j" : r === "30d" ? "30 j" : "90 j"}
                  </button>
                ))}
              </div>
            </div>
            <ChartContainer config={chartConfig} className="mt-4 aspect-auto h-[220px] w-full">
              <AreaChart data={filteredChartData}>
                <defs>
                  <linearGradient id="fillCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-count)" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="var(--color-count)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={24}
                  tickFormatter={(value) => new Date(value).toLocaleDateString("fr-FR", { month: "short", day: "numeric" })}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => new Date(value).toLocaleDateString("fr-FR", { weekday: "short", month: "short", day: "numeric" })}
                      formatter={(value) => [`${value} candidature${Number(value) > 1 ? "s" : ""}`, "Reçues"]}
                    />
                  }
                />
                <Area dataKey="count" type="monotone" fill="url(#fillCount)" stroke="var(--color-count)" strokeWidth={2} isAnimationActive={false} />
              </AreaChart>
            </ChartContainer>
          </section>

          <section className={`${card} flex flex-col`} style={{ background: "var(--y-bg-ink)" }}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium tracking-[-0.025em]" style={{ color: "#fff" }}>Prochains entretiens</h3>
              <Link href="/recruteur/entretiens" className="text-[11px] font-mono uppercase tracking-[0.1em] hover:underline" style={{ color: "var(--y-lime)" }}>
                Agenda
              </Link>
            </div>
            {prochains.length === 0 ? (
              <div className="mt-auto pt-8">
                <IconCalendarEvent size={22} style={{ color: "rgba(255,255,255,0.4)" }} />
                <p className="mt-3 text-[14px]" style={{ color: "rgba(255,255,255,0.65)" }}>
                  Aucun entretien planifié. Proposez-en un depuis la fiche d&apos;un candidat.
                </p>
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-2">
                {prochains.map((e: any) => {
                  const d = new Date(e.dateHeure);
                  const Icon = TYPE_ENTRETIEN[e.type] ?? IconCalendarEvent;
                  return (
                    <li key={e.id} className="flex items-center gap-3 rounded-2xl p-3" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <span className="w-12 shrink-0 rounded-xl py-1.5 text-center" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                        <span className="block text-[9.5px] font-mono uppercase">{d.toLocaleDateString("fr-FR", { month: "short" })}</span>
                        <span className="block text-lg font-medium leading-none">{d.getDate()}</span>
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-[14px] font-medium truncate" style={{ color: "#fff" }}>{nomCandidat(e.application?.candidat)}</span>
                        <span className="block text-[12px] truncate" style={{ color: "rgba(255,255,255,0.6)" }}>{e.application?.jobOffer?.title}</span>
                      </span>
                      <span className="text-right shrink-0">
                        <span className="block text-[12px]" style={{ color: "#fff" }}>{relativeDay(d)}</span>
                        <span className="inline-flex items-center gap-1 text-[11.5px]" style={{ color: "rgba(255,255,255,0.6)" }}>
                          <Icon size={12} /> {d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* ── Dernières candidatures + entonnoir ── */}
        <div className="mt-3 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-3 items-start">
          <section className={card} style={cardStyle}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-medium tracking-[-0.025em]" style={{ color: "var(--y-ink)" }}>Dernières candidatures</h3>
              <Link href="/recruteur/candidatures" className="text-[11.5px] font-mono uppercase tracking-[0.08em] hover:underline" style={{ color: "var(--y-ink-2)" }}>
                Tout voir
              </Link>
            </div>
            {isLoadingCandidatures ? (
              <div className="yl-skel h-32 mt-3" style={{ borderRadius: 20 }} />
            ) : recentCandidatures.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[15px] font-medium" style={{ color: "var(--y-ink)" }}>Aucune candidature pour le moment</p>
                <p className="mt-1 text-[13px]" style={{ color: "var(--y-ink-3)" }}>Publiez une offre pour commencer à recevoir des profils.</p>
                <Link href="/recruteur/offres/creer" className="mt-5 inline-flex items-center gap-2 h-10 px-5 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em]" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                  <IconPlus size={14} /> Publier une offre
                </Link>
              </div>
            ) : (
              <ul className="flex flex-col">
                {recentCandidatures.map((c, i) => {
                  const nom = nomCandidat(c.candidat);
                  const st = STATUTS[c.status] ?? STATUTS.EN_ATTENTE;
                  return (
                    <li key={c.id} style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}>
                      <Link href={`/recruteur/candidatures?applicationId=${c.id}`} className="group flex items-center gap-3 py-3.5">
                        <span className="w-10 h-10 rounded-full flex items-center justify-center text-[12px] font-semibold shrink-0" style={{ background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}>
                          {initiales(nom)}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-[14.5px] font-medium truncate group-hover:underline" style={{ color: "var(--y-ink)" }}>{nom}</span>
                          <span className="block text-[12.5px] truncate" style={{ color: "var(--y-ink-3)" }}>
                            {c.jobOffer?.title ?? "—"} · {new Date(c.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                          </span>
                        </span>
                        <span className="text-[11.5px] font-medium px-2.5 py-1 rounded-full shrink-0" style={st.style}>{st.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="flex flex-col gap-3">
            <section className={card} style={cardStyle}>
              <h3 className="text-lg font-medium tracking-[-0.025em]" style={{ color: "var(--y-ink)" }}>Entonnoir</h3>
              <p className="text-[13px] mt-0.5" style={{ color: "var(--y-ink-3)" }}>Candidatures par étape</p>
              <div className="mt-5 flex flex-col gap-3">
                {funnelData.map((step) => (
                  <div key={step.label}>
                    <div className="flex items-center justify-between text-[13px] mb-1.5">
                      <span style={{ color: "var(--y-ink-2)" }}>{step.label}</span>
                      <span className="font-medium tabular-nums" style={{ color: "var(--y-ink)" }}>{step.count}</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--y-bg-soft)" }}>
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${step.pct}%`, background: step.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Alertes */}
            <section className={card} style={cardStyle}>
              <div className="flex items-center gap-2">
                <IconClock size={17} style={{ color: "var(--y-ink)" }} />
                <h3 className="text-[15px] font-medium" style={{ color: "var(--y-ink)" }}>Sans réponse depuis 5 jours</h3>
              </div>
              {stagnantCandidatures.length === 0 ? (
                <p className="mt-2 text-[13px]" style={{ color: "var(--y-ink-3)" }}>Aucune — bravo, vous répondez vite.</p>
              ) : (
                <ul className="mt-3 flex flex-col gap-1.5">
                  {stagnantCandidatures.map((c) => (
                    <li key={c.id}>
                      <Link href={`/recruteur/candidatures?applicationId=${c.id}`} className="flex items-center justify-between gap-2 text-[13px] hover:underline">
                        <span className="truncate" style={{ color: "var(--y-ink)" }}>{nomCandidat(c.candidat)} <span style={{ color: "var(--y-ink-3)" }}>· {c.jobOffer?.title}</span></span>
                        <IconArrowUpRight size={13} className="shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 pt-5 flex items-center gap-2" style={{ borderTop: "1px solid var(--y-line)" }}>
                <IconCalendarDue size={17} style={{ color: "var(--y-ink)" }} />
                <h3 className="text-[15px] font-medium" style={{ color: "var(--y-ink)" }}>Offres qui expirent sous 7 jours</h3>
              </div>
              {expiringOffers.length === 0 ? (
                <p className="mt-2 text-[13px]" style={{ color: "var(--y-ink-3)" }}>Aucune offre n&apos;expire prochainement.</p>
              ) : (
                <ul className="mt-3 flex flex-col gap-1.5">
                  {expiringOffers.map((o: any) => (
                    <li key={o.id} className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="truncate" style={{ color: "var(--y-ink)" }}>{o.title}</span>
                      <span className="shrink-0 px-2 py-0.5 rounded-full text-[11.5px]" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                        {new Date(o.duedate).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
