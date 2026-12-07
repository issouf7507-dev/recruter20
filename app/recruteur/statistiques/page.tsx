"use client";
import { RequirePlan } from "@/components/shared/RequirePlan";

import { useMemo, useState } from "react";
import { useSession } from "@/lib/auth-client";
import {
  useRecruteurByUserId,
  useCollaborateurByUserId,
} from "@/lib/hooks/use-recruteurs";
import { useOffers } from "@/lib/hooks/use-offers";
import { useCandidatures } from "@/lib/hooks/use-candidatures";
import { SiteHeader } from "@/components/site-header";
import {
  IconTrendingUp,
  IconTrendingDown,
  IconUsers,
  IconBriefcase,
  IconMail,
  IconCalendar,
  IconDownload,
  IconMapPin,
  IconPrinter,
} from "@tabler/icons-react";

interface CandidatureStat {
  id: string;
  candidatId: string;
  status: string;
  favorite?: boolean | null;
  rating?: number | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  jobOffer?: { id: string; title: string } | null;
  candidat?: {
    ville?: string | null;
    candidatCompetences?: { competence: string }[];
    competencesList?: { nom: string }[];
  } | null;
}

interface OffreStat {
  id: string;
  etat?: string;
  duedate?: Date | string;
  createdAt: Date | string;
}

const PERIOD_OPTIONS: { value: string; label: string }[] = [
  { value: "30", label: "30 derniers jours" },
  { value: "90", label: "3 derniers mois" },
  { value: "365", label: "12 derniers mois" },
  { value: "all", label: "Toutes les données" },
];

const PERIOD_LABELS: Record<string, string> = Object.fromEntries(
  PERIOD_OPTIONS.map((o) => [o.value, o.label])
);

export default function StatistiquesRapportsPage() {
  const { data: session } = useSession();
  const { data: recruteur } = useRecruteurByUserId(session?.user?.id);
  const { data: collaborateur } = useCollaborateurByUserId(session?.user?.id);
  const recruteurId = recruteur?.id ?? collaborateur?.recruteurId;

  const { data: offersData, isLoading: isLoadingOffers } = useOffers(
    { recruteurId: recruteurId ?? undefined, limit: 500 },
    { enabled: !!recruteurId }
  );
  const { candidaturesRecruteur, isLoadingRecruteur: isLoadingCandidatures } =
    useCandidatures(recruteurId ?? undefined);

  const offers = (offersData?.items ?? []) as OffreStat[];
  const candidatures = (candidaturesRecruteur ?? []) as CandidatureStat[];
  const isLoading = isLoadingOffers || isLoadingCandidatures;

  const [periode, setPeriode] = useState("30");
  const [vue, setVue] = useState("global");

  const periodCutoff = useMemo(() => {
    if (periode === "all") return null;
    const d = new Date();
    d.setDate(d.getDate() - parseInt(periode, 10));
    return d;
  }, [periode]);

  const periodCandidatures = useMemo(() => {
    if (!periodCutoff) return candidatures;
    return candidatures.filter((c) => new Date(c.createdAt) >= periodCutoff);
  }, [candidatures, periodCutoff]);

  const offresStats = useMemo(() => {
    const now = new Date();
    const actives = offers.filter(
      (o) =>
        o.etat === "active" && (!o.duedate || new Date(o.duedate) >= now)
    ).length;
    const expirees = offers.filter(
      (o) =>
        o.etat === "expiree" ||
        (o.etat === "active" && o.duedate && new Date(o.duedate) < now)
    ).length;
    const brouillons = offers.filter((o) => o.etat === "brouillon").length;
    const nouvelles = periodCutoff
      ? offers.filter((o) => new Date(o.createdAt) >= periodCutoff).length
      : offers.length;
    return { total: offers.length, actives, expirees, brouillons, nouvelles };
  }, [offers, periodCutoff]);

  const candidaturesStats = useMemo(() => {
    const total = periodCandidatures.length;
    const enAttente = periodCandidatures.filter(
      (c) => c.status === "EN_ATTENTE"
    ).length;
    const enRevision = periodCandidatures.filter(
      (c) => c.status === "EN_REVISION"
    ).length;
    const acceptees = periodCandidatures.filter(
      (c) => c.status === "ACCEPTE"
    ).length;
    const refusees = periodCandidatures.filter(
      (c) => c.status === "REFUSE"
    ).length;
    return { total, enAttente, enRevision, acceptees, refusees };
  }, [periodCandidatures]);

  const candidatsStats = useMemo(() => {
    const allIds = new Set(candidatures.map((c) => c.candidatId));
    const periodIds = new Set(periodCandidatures.map((c) => c.candidatId));
    const favorisIds = new Set(
      candidatures.filter((c) => c.favorite).map((c) => c.candidatId)
    );
    const contactesIds = new Set(
      candidatures
        .filter((c) => c.status !== "EN_ATTENTE")
        .map((c) => c.candidatId)
    );
    return {
      total: allIds.size,
      surPeriode: periodIds.size,
      favoris: favorisIds.size,
      contactes: contactesIds.size,
    };
  }, [candidatures, periodCandidatures]);

  const performanceStats = useMemo(() => {
    const total = candidaturesStats.total;
    const tauxConversion =
      total > 0 ? (candidaturesStats.acceptees / total) * 100 : 0;
    const traitees = total - candidaturesStats.enAttente;
    const tauxReponse = total > 0 ? (traitees / total) * 100 : 0;

    const traiteesAvecDelai = periodCandidatures.filter(
      (c) => c.status !== "EN_ATTENTE"
    );
    const tempsMoyenTraitement =
      traiteesAvecDelai.length > 0
        ? traiteesAvecDelai.reduce(
            (sum, c) =>
              sum +
              (new Date(c.updatedAt).getTime() -
                new Date(c.createdAt).getTime()),
            0
          ) /
          traiteesAvecDelai.length /
          (1000 * 60 * 60 * 24)
        : 0;

    const noted = candidatures.filter((c) => !!c.rating && c.rating > 0);
    const noteMoyenne =
      noted.length > 0
        ? noted.reduce((sum, c) => sum + (c.rating ?? 0), 0) / noted.length
        : 0;

    return { tauxConversion, tauxReponse, tempsMoyenTraitement, noteMoyenne, noted: noted.length };
  }, [candidaturesStats, periodCandidatures, candidatures]);

  const evolution = useMemo(() => {
    const now = new Date();
    const months: { key: string; label: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleDateString("fr-FR", { month: "short" }),
      });
    }
    const countByMonth = (items: { createdAt: string | Date }[]) => {
      const counts: Record<string, number> = {};
      months.forEach((m) => (counts[m.key] = 0));
      items.forEach((item) => {
        const d = new Date(item.createdAt);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        if (key in counts) counts[key]++;
      });
      return months.map((m) => ({ mois: m.label, valeur: counts[m.key] }));
    };
    return {
      candidatures: countByMonth(candidatures),
      offres: countByMonth(offers),
    };
  }, [candidatures, offers]);

  const topCompetences = useMemo(() => {
    const candidatSkills = new Map<string, Set<string>>();
    periodCandidatures.forEach((c) => {
      if (!c.candidat) return;
      const skills = new Set<string>();
      (c.candidat.competencesList ?? []).forEach((s) => skills.add(s.nom));
      (c.candidat.candidatCompetences ?? []).forEach((s) =>
        skills.add(s.competence)
      );
      if (skills.size > 0) candidatSkills.set(c.candidatId, skills);
    });
    const total = candidatSkills.size;
    const counts: Record<string, number> = {};
    candidatSkills.forEach((skills) => {
      skills.forEach((skill) => {
        counts[skill] = (counts[skill] ?? 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([nom, count]) => ({
        nom,
        candidats: count,
        pourcentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
      }));
  }, [periodCandidatures]);

  const topOffres = useMemo(() => {
    const counts = new Map<string, { titre: string; count: number }>();
    periodCandidatures.forEach((c) => {
      const id = c.jobOffer?.id;
      if (!id) return;
      const entry = counts.get(id) ?? { titre: c.jobOffer?.title ?? "—", count: 0 };
      entry.count++;
      counts.set(id, entry);
    });
    const total = candidaturesStats.total || 1;
    return Array.from(counts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map((o) => ({
        titre: o.titre,
        candidatures: o.count,
        pourcentage: Math.round((o.count / total) * 1000) / 10,
      }));
  }, [periodCandidatures, candidaturesStats]);

  const lieux = useMemo(() => {
    const villesByCandidat = new Map<string, string>();
    periodCandidatures.forEach((c) => {
      if (c.candidat?.ville) villesByCandidat.set(c.candidatId, c.candidat.ville);
    });
    const counts: Record<string, number> = {};
    villesByCandidat.forEach((ville) => {
      counts[ville] = (counts[ville] ?? 0) + 1;
    });
    const total = villesByCandidat.size || 1;
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([lieu, count]) => ({
        lieu,
        candidats: count,
        pourcentage: Math.round((count / total) * 1000) / 10,
      }));
  }, [periodCandidatures]);

  const recommandations = useMemo(() => {
    const positifs: string[] = [];
    const ameliorations: string[] = [];

    if (candidaturesStats.acceptees > 0) {
      positifs.push(
        `${candidaturesStats.acceptees} candidature(s) acceptée(s) sur la période`
      );
    }
    if (offresStats.actives > 0) {
      positifs.push(`${offresStats.actives} offre(s) active(s) actuellement`);
    }
    if (topOffres.length > 0) {
      positifs.push(
        `"${topOffres[0].titre}" est l'offre la plus populaire (${topOffres[0].candidatures} candidature(s))`
      );
    }
    if (performanceStats.noted > 0) {
      positifs.push(
        `Note moyenne des candidats : ${performanceStats.noteMoyenne.toFixed(1)}/5`
      );
    }

    if (candidaturesStats.enAttente > 0) {
      ameliorations.push(
        `${candidaturesStats.enAttente} candidature(s) en attente de traitement`
      );
    }
    if (offresStats.expirees > 0) {
      ameliorations.push(
        `${offresStats.expirees} offre(s) expirée(s) à renouveler ou supprimer`
      );
    }
    if (performanceStats.tauxReponse < 50 && candidaturesStats.total > 0) {
      ameliorations.push(
        `Taux de réponse encore faible (${performanceStats.tauxReponse.toFixed(1)}%)`
      );
    }
    if (offresStats.brouillons > 0) {
      ameliorations.push(
        `${offresStats.brouillons} offre(s) en brouillon à publier`
      );
    }

    return { positifs, ameliorations };
  }, [candidaturesStats, offresStats, topOffres, performanceStats]);

  const generateRapport = () => {
    window.print();
  };

  const exportData = () => {
    const rows: (string | number)[][] = [];
    rows.push(["Statistiques et rapports"]);
    rows.push(["Période", PERIOD_LABELS[periode] ?? periode]);
    rows.push([]);
    rows.push(["Offres"]);
    rows.push(["Total", offresStats.total]);
    rows.push(["Actives", offresStats.actives]);
    rows.push(["Expirées", offresStats.expirees]);
    rows.push(["Brouillons", offresStats.brouillons]);
    rows.push(["Nouvelles (période)", offresStats.nouvelles]);
    rows.push([]);
    rows.push(["Candidatures (période)"]);
    rows.push(["Total", candidaturesStats.total]);
    rows.push(["En attente", candidaturesStats.enAttente]);
    rows.push(["En révision", candidaturesStats.enRevision]);
    rows.push(["Acceptées", candidaturesStats.acceptees]);
    rows.push(["Refusées", candidaturesStats.refusees]);
    rows.push([]);
    rows.push(["Candidats"]);
    rows.push(["Total", candidatsStats.total]);
    rows.push(["Sur la période", candidatsStats.surPeriode]);
    rows.push(["Favoris", candidatsStats.favoris]);
    rows.push(["Contactés", candidatsStats.contactes]);
    rows.push([]);
    rows.push(["Performance"]);
    rows.push(["Taux de conversion (%)", performanceStats.tauxConversion.toFixed(1)]);
    rows.push(["Taux de réponse (%)", performanceStats.tauxReponse.toFixed(1)]);
    rows.push([
      "Temps moyen de traitement (jours)",
      performanceStats.tempsMoyenTraitement.toFixed(1),
    ]);
    rows.push([]);
    rows.push(["Top compétences", "Candidats", "Pourcentage"]);
    topCompetences.forEach((c) =>
      rows.push([c.nom, c.candidats, `${c.pourcentage}%`])
    );
    rows.push([]);
    rows.push(["Top offres (candidatures)", "Candidatures", "Pourcentage"]);
    topOffres.forEach((o) =>
      rows.push([o.titre, o.candidatures, `${o.pourcentage}%`])
    );
    rows.push([]);
    rows.push(["Répartition géographique", "Candidats", "Pourcentage"]);
    lieux.forEach((l) => rows.push([l.lieu, l.candidats, `${l.pourcentage}%`]));

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `statistiques-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const maxCandidaturesEvolution = Math.max(
    ...evolution.candidatures.map((e) => e.valeur),
    1
  );
  const maxOffresEvolution = Math.max(
    ...evolution.offres.map((e) => e.valeur),
    1
  );

  const showOffres = vue === "global" || vue === "offres";
  const showCandidats = vue === "global" || vue === "candidats";
  const showPerformance = vue === "global" || vue === "performance";

  const VUES = [
    { value: "global", label: "Vue globale" },
    { value: "offres", label: "Offres" },
    { value: "candidats", label: "Candidats" },
    { value: "performance", label: "Performance" },
  ];
  const PERIODES_COURTES: Record<string, string> = { "30": "30 j", "90": "3 mois", "365": "12 mois", all: "Tout" };

  const card = "rounded-[28px] p-6 md:p-7";
  const cardStyle = { background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" };
  const titre = "text-lg font-medium tracking-[-0.025em]";
  const sousTitre = "text-[13px] mt-0.5";

  const repartition = [
    { label: "En attente", value: candidaturesStats.enAttente, color: "var(--y-ink-4)" },
    { label: "En révision", value: candidaturesStats.enRevision, color: "var(--y-primary)" },
    { label: "Acceptées", value: candidaturesStats.acceptees, color: "var(--y-lime-600)" },
    { label: "Refusées", value: candidaturesStats.refusees, color: "var(--y-ink)" },
  ];

  const Vide = ({ texte }: { texte: string }) => (
    <p className="mt-4 text-[13px]" style={{ color: "var(--y-ink-3)" }}>{texte}</p>
  );

  const Classement = ({ items, couleur }: { items: { nom: string; valeur: number; pct: number; detail?: string }[]; couleur: string }) => (
    <ol className="mt-5 flex flex-col gap-3.5">
      {items.map((it, i) => (
        <li key={it.nom}>
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <span className="flex items-baseline gap-2.5 min-w-0">
              <span className="text-[11px] font-mono tabular-nums" style={{ color: "var(--y-ink-4)" }}>{String(i + 1).padStart(2, "0")}</span>
              <span className="truncate" style={{ color: "var(--y-ink)" }}>{it.nom}</span>
            </span>
            <span className="shrink-0 tabular-nums font-medium" style={{ color: "var(--y-ink)" }}>
              {it.valeur}
              {it.detail && <span className="font-normal" style={{ color: "var(--y-ink-3)" }}> {it.detail}</span>}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--y-bg-soft)" }}>
            <div className="h-full rounded-full" style={{ width: `${Math.max(it.pct, 2)}%`, background: couleur }} />
          </div>
        </li>
      ))}
    </ol>
  );

  const Barres = ({ data, max, couleur, accent }: { data: { mois: string; valeur: number }[]; max: number; couleur: string; accent: string }) => (
    <div className="mt-6 grid grid-cols-6 gap-2 md:gap-3 items-end h-44">
      {data.map((d, i) => {
        const last = i === data.length - 1;
        return (
          <div key={d.mois} className="flex flex-col items-center justify-end h-full gap-2">
            <span className="text-[12px] font-medium tabular-nums" style={{ color: d.valeur ? "var(--y-ink)" : "var(--y-ink-4)" }}>{d.valeur}</span>
            <div
              className="w-full rounded-t-xl rounded-b-md transition-all duration-500"
              style={{ height: `${Math.max((d.valeur / max) * 100, 3)}%`, background: d.valeur ? (last ? accent : couleur) : "var(--y-bg-soft)" }}
            />
            <span className="text-[11px] font-mono uppercase tracking-[0.06em]" style={{ color: "var(--y-ink-3)" }}>{d.mois.replace(".", "")}</span>
          </div>
        );
      })}
    </div>
  );

  return (
    <RequirePlan minPlan="PME" featureName="Statistiques et rapports">
      <>
      <SiteHeader title="Statistiques" />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
        {/* ── En-tête ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] inline-flex items-center gap-2" style={{ color: "var(--y-ink-3)" }}>
              <span className="w-1 h-1 rounded-full" style={{ background: "var(--y-ink)" }} />
              Statistiques · {PERIOD_LABELS[periode]}
            </p>
            <h2 className="mt-3 text-[2rem] md:text-[2.6rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
              Vos recrutements,
              <br />
              <span style={{ color: "var(--y-ink-4)" }}>
                {candidaturesStats.total} candidature{candidaturesStats.total > 1 ? "s" : ""} reçue{candidaturesStats.total > 1 ? "s" : ""}.
              </span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              onClick={generateRapport}
              className="h-10 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] inline-flex items-center gap-2"
              style={{ color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
            >
              <IconPrinter size={15} /> Rapport PDF
            </button>
            <button
              onClick={exportData}
              className="h-10 pl-4 pr-1.5 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] font-medium inline-flex items-center gap-2"
              style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
            >
              Exporter en CSV
              <span className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "var(--y-lime-ink)", color: "var(--y-lime)" }}>
                <IconDownload size={14} />
              </span>
            </button>
          </div>
        </div>

        {/* ── Filtres ── */}
        <div className="mt-6 flex flex-wrap items-center gap-3 print:hidden">
          <div className="inline-flex p-1 rounded-full" style={{ background: "var(--y-bg-soft)" }} role="tablist" aria-label="Période">
            {PERIOD_OPTIONS.map((o) => (
              <button
                key={o.value}
                role="tab"
                aria-selected={periode === o.value}
                onClick={() => setPeriode(o.value)}
                className="h-9 px-4 rounded-full text-[13px]"
                style={periode === o.value ? { background: "var(--y-bg-ink)", color: "#fff" } : { color: "var(--y-ink-2)" }}
              >
                {PERIODES_COURTES[o.value]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Vue">
            {VUES.map((v) => (
              <button
                key={v.value}
                role="tab"
                aria-selected={vue === v.value}
                onClick={() => setVue(v.value)}
                className="h-9 px-4 rounded-full text-[13px]"
                style={vue === v.value ? { background: "var(--y-primary)", color: "#fff" } : { color: "var(--y-ink-2)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => <div key={i} className="yl-skel h-32" style={{ borderRadius: 24 }} />)}
          </div>
        ) : (
          <>
            {/* ── Chiffres clés ── */}
            <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "Offres actives", value: String(offresStats.actives), sub: `${offresStats.total} au total`, icon: IconBriefcase, tone: "violet" },
                { label: "Candidatures", value: String(candidaturesStats.total), sub: PERIOD_LABELS[periode].toLowerCase(), icon: IconMail, tone: "white" },
                { label: "Taux de conversion", value: `${performanceStats.tauxConversion.toFixed(0)} %`, sub: `${candidaturesStats.acceptees} acceptée${candidaturesStats.acceptees > 1 ? "s" : ""} sur ${candidaturesStats.total}`, icon: IconTrendingUp, tone: "lime" },
                {
                  label: "Délai de traitement",
                  value: performanceStats.tempsMoyenTraitement > 0 ? `${performanceStats.tempsMoyenTraitement.toFixed(1)} j` : "—",
                  sub: "du dépôt à la décision",
                  icon: IconCalendar,
                  tone: "ink",
                },
              ].map((k) => (
                <div
                  key={k.label}
                  className="rounded-[24px] p-5 flex flex-col min-h-[140px]"
                  style={
                    k.tone === "violet" ? { background: "var(--y-primary)" }
                      : k.tone === "lime" ? { background: "var(--y-lime)" }
                        : k.tone === "ink" ? { background: "var(--y-bg-ink)" }
                          : cardStyle
                  }
                >
                  {(() => {
                    const onDark = k.tone === "violet" || k.tone === "ink";
                    const ink = onDark ? "#fff" : k.tone === "lime" ? "var(--y-lime-ink)" : "var(--y-ink)";
                    const sub = k.tone === "violet" ? "rgba(255,255,255,0.9)" : onDark ? "rgba(255,255,255,0.65)" : k.tone === "lime" ? "rgba(19,17,28,0.7)" : "var(--y-ink-3)";
                    return (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[13px]" style={{ color: sub }}>{k.label}</span>
                          <k.icon size={17} style={{ color: ink }} />
                        </div>
                        <span className="mt-auto text-4xl font-medium tracking-[-0.045em]" style={{ color: ink }}>{k.value}</span>
                        <span className="text-[12px]" style={{ color: sub }}>{k.sub}</span>
                      </>
                    );
                  })()}
                </div>
              ))}
            </div>

            {/* ── Évolution ── */}
            {(showOffres || showCandidats) && (
              <div className={`mt-3 grid grid-cols-1 ${showOffres ? "lg:grid-cols-2" : ""} gap-3`}>
                <section className={card} style={cardStyle}>
                  <h3 className={titre} style={{ color: "var(--y-ink)" }}>Candidatures par mois</h3>
                  <p className={sousTitre} style={{ color: "var(--y-ink-3)" }}>Les 6 derniers mois</p>
                  <Barres data={evolution.candidatures} max={maxCandidaturesEvolution} couleur="var(--y-primary-100)" accent="var(--y-primary)" />
                </section>
                {showOffres && (
                  <section className={card} style={cardStyle}>
                    <h3 className={titre} style={{ color: "var(--y-ink)" }}>Offres publiées par mois</h3>
                    <p className={sousTitre} style={{ color: "var(--y-ink-3)" }}>Les 6 derniers mois</p>
                    <Barres data={evolution.offres} max={maxOffresEvolution} couleur="var(--y-bg-soft)" accent="var(--y-lime-600)" />
                  </section>
                )}
              </div>
            )}

            {/* ── Répartition par statut + offres les plus demandées ── */}
            {(showOffres || showPerformance) && (
              <div className={`mt-3 grid grid-cols-1 ${showOffres ? "lg:grid-cols-[1fr_1fr]" : ""} gap-3`}>
                <section className={card} style={cardStyle}>
                  <h3 className={titre} style={{ color: "var(--y-ink)" }}>Où en sont les candidatures</h3>
                  <p className={sousTitre} style={{ color: "var(--y-ink-3)" }}>Répartition par statut, {PERIOD_LABELS[periode].toLowerCase()}</p>
                  {candidaturesStats.total === 0 ? (
                    <Vide texte="Aucune candidature sur la période." />
                  ) : (
                    <>
                      <div className="mt-6 flex h-4 rounded-full overflow-hidden gap-0.5" style={{ background: "var(--y-bg-soft)" }}>
                        {repartition.filter((r) => r.value > 0).map((r) => (
                          <div key={r.label} style={{ width: `${(r.value / candidaturesStats.total) * 100}%`, background: r.color }} title={`${r.label} : ${r.value}`} />
                        ))}
                      </div>
                      <div className="mt-5 grid grid-cols-2 gap-3">
                        {repartition.map((r) => (
                          <div key={r.label} className="flex items-center justify-between gap-2 rounded-2xl px-4 py-3" style={{ background: "var(--y-bg-soft)" }}>
                            <span className="inline-flex items-center gap-2 text-[13px]" style={{ color: "var(--y-ink-2)" }}>
                              <span className="w-2.5 h-2.5 rounded-full" style={{ background: r.color }} />
                              {r.label}
                            </span>
                            <span className="text-lg font-medium tabular-nums" style={{ color: "var(--y-ink)" }}>{r.value}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </section>
                {showOffres && (
                  <section className={card} style={cardStyle}>
                    <h3 className={titre} style={{ color: "var(--y-ink)" }}>Offres les plus demandées</h3>
                    <p className={sousTitre} style={{ color: "var(--y-ink-3)" }}>Selon le nombre de candidatures reçues</p>
                    {topOffres.length === 0 ? (
                      <Vide texte="Aucune candidature sur la période." />
                    ) : (
                      <Classement items={topOffres.map((o) => ({ nom: o.titre, valeur: o.candidatures, pct: o.pourcentage }))} couleur="var(--y-primary)" />
                    )}
                  </section>
                )}
              </div>
            )}

            {/* ── Candidats ── */}
            {showCandidats && (
              <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-3">
                <section className={card} style={cardStyle}>
                  <div className="flex items-center gap-2"><IconUsers size={17} style={{ color: "var(--y-ink)" }} /><h3 className={titre} style={{ color: "var(--y-ink)" }}>Compétences les plus fréquentes</h3></div>
                  <p className={sousTitre} style={{ color: "var(--y-ink-3)" }}>Chez les candidats qui ont postulé</p>
                  {topCompetences.length === 0 ? (
                    <Vide texte="Pas encore de compétences renseignées par vos candidats." />
                  ) : (
                    <Classement items={topCompetences.map((c) => ({ nom: c.nom, valeur: c.candidats, pct: c.pourcentage, detail: `· ${c.pourcentage} %` }))} couleur="var(--y-lime-600)" />
                  )}
                </section>
                <section className={card} style={cardStyle}>
                  <div className="flex items-center gap-2"><IconMapPin size={17} style={{ color: "var(--y-ink)" }} /><h3 className={titre} style={{ color: "var(--y-ink)" }}>Origine géographique</h3></div>
                  <p className={sousTitre} style={{ color: "var(--y-ink-3)" }}>Ville des candidats</p>
                  {lieux.length === 0 ? (
                    <Vide texte="Vos candidats n'ont pas encore indiqué leur ville." />
                  ) : (
                    <Classement items={lieux.map((l) => ({ nom: l.lieu, valeur: l.candidats, pct: l.pourcentage, detail: `· ${l.pourcentage} %` }))} couleur="var(--y-primary)" />
                  )}
                </section>
              </div>
            )}

            {/* ── Performance ── */}
            {showPerformance && (
              <div className="mt-3 grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-3 items-start">
                <section className={card} style={cardStyle}>
                  <h3 className={titre} style={{ color: "var(--y-ink)" }}>Indicateurs</h3>
                  <dl className="mt-4 flex flex-col">
                    {[
                      { k: "Taux de réponse", v: `${performanceStats.tauxReponse.toFixed(0)} %`, accent: performanceStats.tauxReponse >= 50 },
                      { k: "Note moyenne des candidats", v: performanceStats.noted > 0 ? `${performanceStats.noteMoyenne.toFixed(1)} / 5` : "—" },
                      { k: "Candidats au total", v: String(candidatsStats.total) },
                      { k: "Candidats contactés", v: String(candidatsStats.contactes) },
                      { k: "Candidats favoris", v: String(candidatsStats.favoris) },
                    ].map((row, i) => (
                      <div key={row.k} className="flex items-center justify-between gap-3 py-3" style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}>
                        <dt className="text-[14px]" style={{ color: "var(--y-ink-2)" }}>{row.k}</dt>
                        <dd
                          className="text-[15px] font-medium tabular-nums px-2.5 py-0.5 rounded-full"
                          style={row.accent ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { color: "var(--y-ink)" }}
                        >
                          {row.v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section className={card} style={{ background: "var(--y-bg-ink)" }}>
                  <h3 className={titre} style={{ color: "#fff" }}>Résumé</h3>
                  <p className={sousTitre} style={{ color: "rgba(255,255,255,0.6)" }}>Ce qui marche, et ce qui peut s&apos;améliorer</p>
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-[0.14em]" style={{ color: "var(--y-lime)" }}>Points positifs</div>
                      {recommandations.positifs.length === 0 ? (
                        <p className="mt-3 text-[14px]" style={{ color: "rgba(255,255,255,0.6)" }}>Rien à signaler pour l&apos;instant.</p>
                      ) : (
                        <ul className="mt-3 flex flex-col gap-2.5">
                          {recommandations.positifs.map((t) => (
                            <li key={t} className="flex items-start gap-2.5 text-[14px] leading-snug" style={{ color: "#fff" }}>
                              <span className="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                                <IconTrendingUp size={10} />
                              </span>
                              {t}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-[0.14em]" style={{ color: "#c4b5ff" }}>À améliorer</div>
                      {recommandations.ameliorations.length === 0 ? (
                        <p className="mt-3 text-[14px]" style={{ color: "rgba(255,255,255,0.6)" }}>Aucun point bloquant — continuez comme ça.</p>
                      ) : (
                        <ul className="mt-3 flex flex-col gap-2.5">
                          {recommandations.ameliorations.map((t) => (
                            <li key={t} className="flex items-start gap-2.5 text-[14px] leading-snug" style={{ color: "#fff" }}>
                              <span className="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{ background: "#c4b5ff", color: "var(--y-lime-ink)" }}>
                                <IconTrendingDown size={10} />
                              </span>
                              {t}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </section>
              </div>
            )}
          </>
        )}
      </div>
      </>
    </RequirePlan>
  );
}
