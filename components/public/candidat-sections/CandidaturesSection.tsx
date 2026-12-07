"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Calendar, ArrowUpRight, FileText, Video, Phone, Building2 } from "lucide-react";
import { useCandidatures } from "@/lib/hooks/use-candidatures";

interface CandidaturesSectionProps {
  candidatId?: string;
}

interface Entretien {
  id: string;
  dateHeure: string;
  type?: string;
  lieu?: string | null;
  statut: string;
}

interface Candidature {
  id: string;
  jobOffer: {
    id: string;
    title: string;
    company?: string;
    location?: string;
    type?: string;
  };
  createdAt: string;
  status: string;
  message?: string;
  entretiens?: Entretien[];
}

const STATUTS: Record<string, { label: string; step: number; style: React.CSSProperties }> = {
  EN_ATTENTE: { label: "En attente", step: 1, style: { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" } },
  EN_REVISION: { label: "En révision", step: 2, style: { background: "var(--y-primary-50)", color: "var(--y-primary-700)" } },
  ACCEPTE: { label: "Acceptée", step: 3, style: { background: "var(--y-lime)", color: "var(--y-lime-ink)" } },
  REFUSE: { label: "Non retenue", step: 3, style: { background: "var(--y-bg-soft)", color: "var(--y-ink-4)" } },
};

const FILTRES = [
  { id: "toutes", label: "Toutes", match: () => true },
  { id: "EN_ATTENTE", label: "En attente", match: (c: Candidature) => c.status === "EN_ATTENTE" },
  { id: "EN_REVISION", label: "En révision", match: (c: Candidature) => c.status === "EN_REVISION" },
  { id: "ACCEPTE", label: "Acceptées", match: (c: Candidature) => c.status === "ACCEPTE" },
  { id: "REFUSE", label: "Non retenues", match: (c: Candidature) => c.status === "REFUSE" },
];

const ENTRETIEN_ICON: Record<string, typeof Video> = { VISIO: Video, TELEPHONE: Phone, PRESENTIEL: Building2 };

function CandidatureRow({ c }: { c: Candidature }) {
  const st = STATUTS[c.status] ?? STATUTS.EN_ATTENTE;
  const refused = c.status === "REFUSE";
  const entretien = (c.entretiens ?? []).find((e) => e.statut === "PLANIFIE" && new Date(e.dateHeure).getTime() > Date.now());
  const EIcon = entretien?.type ? ENTRETIEN_ICON[entretien.type] ?? Calendar : Calendar;

  return (
    <article className="rounded-[24px] p-5 md:p-6" style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/offres/${c.jobOffer.id}`}
            className="group inline-flex items-center gap-1.5 text-lg font-medium tracking-[-0.025em] hover:underline"
            style={{ color: refused ? "var(--y-ink-3)" : "var(--y-ink)" }}
          >
            <span className="truncate">{c.jobOffer.title}</span>
            <ArrowUpRight size={15} className="shrink-0 opacity-50 transition-transform group-hover:rotate-45" />
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]" style={{ color: "var(--y-ink-3)" }}>
            {c.jobOffer.company && <span>{c.jobOffer.company}</span>}
            {c.jobOffer.location && (
              <span className="inline-flex items-center gap-1"><MapPin size={12} />{c.jobOffer.location}</span>
            )}
            {c.jobOffer.type && <span>{c.jobOffer.type}</span>}
            <span>
              Envoyée le {new Date(c.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
            </span>
          </div>
        </div>
        <span className="text-[11.5px] font-medium px-2.5 py-1 rounded-full shrink-0" style={st.style}>{st.label}</span>
      </div>

      {/* Progression */}
      <div className="mt-5 grid grid-cols-3 gap-1.5">
        {["Envoyée", "En révision", refused ? "Non retenue" : "Réponse"].map((label, k) => {
          const reached = k === 0 || st.step > k;
          const color = refused && k === 2 ? "var(--y-ink-4)" : reached ? (k === 2 ? "var(--y-lime-600)" : "var(--y-primary)") : "var(--y-bg-soft)";
          return (
            <div key={label}>
              <div className="h-1.5 rounded-full" style={{ background: color }} />
              <div className="mt-1.5 text-[11.5px]" style={{ color: reached ? "var(--y-ink-2)" : "var(--y-ink-4)" }}>{label}</div>
            </div>
          );
        })}
      </div>

      {entretien && (
        <Link
          href="/candidat/entretiens"
          className="mt-4 flex items-center gap-3 rounded-2xl p-3 pr-4 transition-colors hover:brightness-95"
          style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
        >
          <span className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--y-lime-ink)", color: "var(--y-lime)" }}>
            <EIcon size={15} />
          </span>
          <span className="flex-1 min-w-0 text-[13px] leading-snug">
            <b>Entretien le {new Date(entretien.dateHeure).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</b>
            {" à "}
            {new Date(entretien.dateHeure).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
            {entretien.lieu ? ` · ${entretien.lieu}` : ""}
          </span>
          <ArrowUpRight size={15} className="shrink-0" />
        </Link>
      )}
    </article>
  );
}

export function CandidaturesSection({ candidatId }: CandidaturesSectionProps) {
  const { candidatures = [], isLoading } = useCandidatures(candidatId);
  const [filtre, setFiltre] = useState("toutes");
  const list = (candidatures ?? []) as Candidature[];
  const actif = FILTRES.find((f) => f.id === filtre) ?? FILTRES[0];
  const visibles = list.filter(actif.match);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {[0, 1].map((i) => (
          <div key={i} className="yl-skel h-36" style={{ borderRadius: 24 }} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-[1.9rem] md:text-[2.2rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
            Mes candidatures
          </h2>
          <p className="mt-2 text-[15px]" style={{ color: "var(--y-ink-2)" }}>
            Le statut change dès que le recruteur avance sur votre dossier.
          </p>
        </div>
        <Link
          href="/candidat/offres"
          className="self-start sm:self-auto inline-flex items-center gap-2 h-10 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em]"
          style={{ background: "var(--y-bg-ink)", color: "#fff" }}
        >
          Postuler à une offre <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* Filtres */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="tablist" aria-label="Filtrer par statut">
        {FILTRES.map((f) => {
          const n = list.filter(f.match).length;
          const active = f.id === filtre;
          return (
            <button
              key={f.id}
              role="tab"
              aria-selected={active}
              onClick={() => setFiltre(f.id)}
              className="shrink-0 h-9 pl-4 pr-1.5 rounded-full text-[13px] flex items-center gap-2 transition-colors"
              style={active ? { background: "var(--y-bg-ink)", color: "#fff" } : { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}
            >
              {f.label}
              <span
                className="min-w-[24px] h-6 px-1.5 rounded-full text-[11.5px] font-medium flex items-center justify-center"
                style={active ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-bg-pure)", color: "var(--y-ink-3)" }}
              >
                {n}
              </span>
            </button>
          );
        })}
      </div>

      {visibles.length === 0 ? (
        <div className="rounded-[24px] py-14 px-6 text-center" style={{ background: "var(--y-bg-soft)" }}>
          <span className="w-12 h-12 mx-auto rounded-full flex items-center justify-center" style={{ background: "var(--y-bg-pure)", color: "var(--y-ink-3)" }}>
            <FileText size={20} />
          </span>
          <p className="mt-4 text-[15px] font-medium" style={{ color: "var(--y-ink)" }}>
            {list.length === 0 ? "Vous n'avez pas encore postulé" : `Aucune candidature « ${actif.label.toLowerCase()} »`}
          </p>
          <p className="mt-1 text-[13px]" style={{ color: "var(--y-ink-3)" }}>
            {list.length === 0 ? "Trouvez une offre qui vous plaît et postulez en un clic." : "Essayez un autre filtre."}
          </p>
          {list.length === 0 && (
            <Link href="/candidat/offres" className="mt-5 inline-flex h-10 px-5 rounded-full items-center text-[11.5px] font-mono uppercase tracking-[0.08em]" style={{ background: "var(--y-bg-ink)", color: "#fff" }}>
              Parcourir les offres
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {visibles.map((c) => (
            <CandidatureRow key={c.id} c={c} />
          ))}
        </div>
      )}
    </div>
  );
}
