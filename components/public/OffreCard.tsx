"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Briefcase, Wallet, BarChart2, Clock, ArrowUpRight } from "lucide-react";

const GRADIENTS = [
  "linear-gradient(135deg, #a590ff 0%, #7c5cbf 100%)",
  "linear-gradient(135deg, #3A3748 0%, #13111C 100%)",
  "linear-gradient(135deg, #8c74ff 0%, #4a2ec2 100%)",
];

const initials = (s: string) =>
  s.split(/\s|-|·/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export interface Offre {
  id: string;
  title: string;
  company?: string | null;
  location?: string | null;
  type?: string | null;
  etat?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryCurrency?: string | null;
  anneesexperience?: string | null;
  createdAt?: string | Date;
  views?: number | null;
  gradIdx?: number;
  isNew?: boolean;
  logo?: string | null;
}

interface Props {
  offre: Offre;
  index?: number;
  /** Si fourni, un clic normal ouvre un aperçu au lieu de naviguer (le lien reste pour SEO / clic-milieu). */
  onPreview?: (offre: Offre) => void;
}

export function OffreCard({ offre, index = 0, onPreview }: Props) {
  const [hovered, setHovered] = useState(false);
  const grad = GRADIENTS[index % GRADIENTS.length];

  const isNew = offre.isNew ?? (
    offre.createdAt
      ? Date.now() - new Date(offre.createdAt).getTime() < 48 * 60 * 60 * 1000
      : false
  );

  const cur = !offre.salaryCurrency || offre.salaryCurrency === "XOF" ? "FCFA" : offre.salaryCurrency;
  const k = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(".0", "").replace(".", ",")}M` : `${Math.round(n / 1000)}k`);
  const salaryStr = offre.salaryMin && offre.salaryMax
    ? `${k(offre.salaryMin)} – ${k(offre.salaryMax)} ${cur}`
    : offre.salaryMin
      ? `Dès ${k(offre.salaryMin)} ${cur}`
      : null;

  const postedStr = offre.createdAt
    ? (() => {
      const diff = Math.floor((Date.now() - new Date(offre.createdAt).getTime()) / 3600000);
      if (diff < 24) return `il y a ${diff}h`;
      const days = Math.floor(diff / 24);
      if (days < 7) return `il y a ${days}j`;
      return `il y a ${Math.floor(days / 7)} sem`;
    })()
    : null;

  return (
    <Link
      href={`/offres/${offre.id}`}
      className="block h-full"
      onClick={(e) => {
        if (onPreview) {
          e.preventDefault();
          onPreview(offre);
        }
      }}
    >
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="@container rounded-3xl p-6 transition-all duration-200 cursor-pointer h-full flex flex-col"
        style={{
          background: "var(--y-bg-pure)",
          boxShadow: hovered
            ? "var(--y-shadow-lg), inset 0 0 0 1.5px var(--y-ink)"
            : "inset 0 0 0 1px var(--y-line)",
          transform: hovered ? "translateY(-2px)" : "none",
        }}
      >
        {/* Header */}
        <div className="flex gap-3.5 items-start">
          {/* Avatar */}
          {offre.logo ? (
            <img src={offre.logo} alt="" className="w-12 h-12 rounded-2xl object-cover shrink-0" />
          ) : (
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-semibold text-[15px] shrink-0"
              style={{ background: grad }}
              aria-hidden="true"
            >
              {initials(offre.company ?? offre.title ?? "?")}
            </span>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium" style={{ color: "var(--y-ink-2)" }}>
                {offre.company}
              </span>
              {offre.location && (
                <>
                  <span className="w-1 h-1 rounded-full" style={{ background: "var(--y-ink-4)" }} />
                  <span className="text-[13px] flex items-center gap-1" style={{ color: "var(--y-ink-3)" }}>
                    <MapPin size={11} /> {offre.location}
                  </span>
                </>
              )}
            </div>
            <h3 className="mt-1.5 text-lg font-medium" style={{ color: "var(--y-ink)", letterSpacing: "-0.025em" }}>
              {offre.title}
            </h3>
          </div>

        </div>

        {/* Tags */}
        <div className="flex gap-2 mt-4 flex-wrap">
          {(
            [
              offre.type ? { icon: Briefcase, label: offre.type } : null,
              salaryStr ? { icon: Wallet, label: salaryStr } : null,
              offre.anneesexperience ? { icon: BarChart2, label: offre.anneesexperience } : null,
            ] as ({ icon: React.ElementType; label: string } | null)[]
          )
            .filter((t): t is { icon: React.ElementType; label: string } => t !== null)
            .map((tag, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full"
                style={{ background: "transparent", color: "var(--y-ink-2)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
              >
                <tag.icon size={11} /> {tag.label}
              </span>
            ))}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between mt-auto pt-3.5"
          style={{ borderTop: "1px dashed var(--y-line-2)" }}
        >
          <div className="flex items-center gap-2 text-xs whitespace-nowrap" style={{ color: "var(--y-ink-3)" }}>
            {postedStr && <><Clock size={11} className="shrink-0" /> {postedStr}</>}
            {isNew && (
              <span
                className="ml-1 text-[10px] font-medium px-2 py-0.5 rounded-full inline-flex items-center gap-1"
                style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--y-lime-ink)" }} />
                Nouveau
              </span>
            )}
          </div>
          <span
            className="text-[11.5px] font-mono uppercase tracking-[0.08em] font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
            style={{ color: "var(--y-ink)" }}
            aria-label="Voir l'offre"
          >
            <span className="hidden @[320px]:inline">Voir l&apos;offre</span>
            <span
              className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
              style={{ background: hovered ? "var(--y-lime)" : "var(--y-ink)", color: hovered ? "var(--y-lime-ink)" : "#fff" }}
            >
              <ArrowUpRight size={13} />
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
