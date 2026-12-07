"use client";

import { useState } from "react";
import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { OffreCandidatCard } from "@/components/candidat/OffreCandidatCard";
import { useOffers } from "@/lib/hooks/use-offers";
import { useCandidat } from "@/lib/hooks/use-candidat";
import { useCandidatures } from "@/lib/hooks/use-candidatures";
import { IconSearch, IconChevronLeft, IconChevronRight, IconX } from "@tabler/icons-react";
import { toast } from "sonner";

/* eslint-disable @typescript-eslint/no-explicit-any */

const TYPES = ["CDI", "CDD", "Stage", "Freelance"];

export default function CandidatOffresPage() {
  const { candidat } = useCandidat();
  const { createCandidature, hasApplied } = useCandidatures(candidat?.id);
  const [searchQuery, setSearchQuery] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [type, setType] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading } = useOffers({
    page: currentPage,
    limit: 12,
    etat: "active",
    search: submittedSearch || undefined,
    types: type ? [type] : undefined,
  });

  const offres = data?.items ?? [];
  const pagination = data?.pagination;
  const total = pagination?.total ?? offres.length;

  const submit = () => {
    setSubmittedSearch(searchQuery.trim());
    setCurrentPage(1);
  };

  const handlePostuler = async (jobOfferId: string) => {
    if (!candidat?.id) { toast.error("Connectez-vous pour postuler"); return; }
    try {
      await createCandidature.mutateAsync({ jobOfferId });
      toast.success("Candidature envoyée !");
    } catch (e: any) {
      toast.error(e.message ?? "Erreur lors de la candidature");
    }
  };

  return (
    <>
      <CandidatHeader title="Parcourir les offres" />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          <h2 className="text-[1.9rem] md:text-[2.4rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
            Parcourir les offres
          </h2>
          <p className="mt-2 text-[15px]" style={{ color: "var(--y-ink-2)" }}>
            Postulez en un clic : votre profil et votre CV sont envoyés au recruteur.
          </p>

          {/* Recherche */}
          <form
            onSubmit={(e) => { e.preventDefault(); submit(); }}
            className="mt-6 flex items-center gap-2 p-1.5 pl-5 rounded-full max-w-2xl"
            style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
          >
            <IconSearch size={17} style={{ color: "var(--y-ink-3)" }} className="shrink-0" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Poste, compétence, entreprise…"
              aria-label="Rechercher une offre"
              className="flex-1 min-w-0 h-10 bg-transparent text-[15px] outline-none"
              style={{ color: "var(--y-ink)" }}
            />
            {searchQuery && (
              <button type="button" onClick={() => { setSearchQuery(""); setSubmittedSearch(""); setCurrentPage(1); }} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5" aria-label="Effacer" style={{ color: "var(--y-ink-3)" }}>
                <IconX size={15} />
              </button>
            )}
            <button type="submit" className="h-10 px-5 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] font-medium shrink-0" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
              Rechercher
            </button>
          </form>

          {/* Filtres contrat + compteur */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {[null, ...TYPES].map((t) => {
              const active = type === t;
              return (
                <button
                  key={t ?? "tous"}
                  onClick={() => { setType(t); setCurrentPage(1); }}
                  className="h-9 px-4 rounded-full text-[13px] transition-colors"
                  style={active ? { background: "var(--y-bg-ink)", color: "#fff" } : { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}
                >
                  {t ?? "Tous les contrats"}
                </button>
              );
            })}
            {!isLoading && (
              <span className="ml-auto text-[13px]" style={{ color: "var(--y-ink-3)" }}>
                {total} offre{total > 1 ? "s" : ""}
                {submittedSearch && <> pour « <b style={{ color: "var(--y-ink)" }}>{submittedSearch}</b> »</>}
              </span>
            )}
          </div>

          {/* Résultats */}
          <div className="mt-6">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {[...Array(6)].map((_, i) => <div key={i} className="yl-skel h-52" style={{ borderRadius: 24 }} />)}
              </div>
            ) : offres.length === 0 ? (
              <div className="rounded-[24px] py-14 px-6 text-center" style={{ background: "var(--y-bg-soft)" }}>
                <p className="text-[15px] font-medium" style={{ color: "var(--y-ink)" }}>Aucune offre ne correspond</p>
                <p className="mt-1 text-[13px]" style={{ color: "var(--y-ink-3)" }}>Essayez un autre mot-clé ou un autre type de contrat.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {offres.map((offre: any) => (
                  <OffreCandidatCard
                    key={offre.id}
                    offre={offre}
                    applied={hasApplied(offre.id)}
                    pending={createCandidature.isPending}
                    onApply={() => handlePostuler(offre.id)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                onClick={() => setCurrentPage((p) => p - 1)}
                disabled={currentPage === 1}
                className="w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-30"
                style={{ boxShadow: "inset 0 0 0 1px var(--y-line-2)", color: "var(--y-ink)" }}
                aria-label="Page précédente"
              >
                <IconChevronLeft size={16} />
              </button>
              <span className="text-[13px] font-mono" style={{ color: "var(--y-ink-2)" }}>
                {currentPage} / {pagination.totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentPage === pagination.totalPages}
                className="w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-30"
                style={{ boxShadow: "inset 0 0 0 1px var(--y-line-2)", color: "var(--y-ink)" }}
                aria-label="Page suivante"
              >
                <IconChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
