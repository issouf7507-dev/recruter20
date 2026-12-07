"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { OffreCandidatCard, CRITERES } from "@/components/candidat/OffreCandidatCard";
import { useCandidat } from "@/lib/hooks/use-candidat";
import { useCandidatures } from "@/lib/hooks/use-candidatures";
import { IconSparkles, IconRefresh, IconArrowUpRight } from "@tabler/icons-react";
import { toast } from "sonner";

/* eslint-disable @typescript-eslint/no-explicit-any */

type Result = { offre: any; score: number; niveau: string; forces: string[] };

export default function CandidatMatchingPage() {
  const { candidat } = useCandidat();
  const { createCandidature, hasApplied } = useCandidatures(candidat?.id);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [ran, setRan] = useState(false);

  const handleMatch = useCallback(async () => {
    if (!candidat?.id) return;
    setLoading(true);
    try {
      const res = await fetch("/api/candidat-matching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidatId: candidat.id }),
      });
      const json = await res.json();
      if (json.success) {
        setResults(json.data);
        setRan(true);
      } else {
        toast.error("Erreur lors du matching");
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setLoading(false);
    }
  }, [candidat?.id]);

  // L'analyse est rapide : on la lance dès l'arrivée sur la page.
  useEffect(() => {
    if (candidat?.id && !ran) handleMatch();
  }, [candidat?.id, ran, handleMatch]);

  const handlePostuler = async (jobOfferId: string) => {
    if (!candidat?.id) return;
    try {
      await createCandidature.mutateAsync({ jobOfferId });
      toast.success("Candidature envoyée !");
    } catch (e: any) {
      toast.error(e.message ?? "Erreur lors de la candidature");
    }
  };

  const top = results.filter((r) => r.score >= 60);
  const rest = results.filter((r) => r.score < 60);
  const [best, ...others] = top;

  return (
    <>
      <CandidatHeader title="Matching IA" />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          {/* En-tête */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] inline-flex items-center gap-2" style={{ color: "var(--y-ink-3)" }}>
                <IconSparkles size={13} style={{ color: "var(--y-primary-700)" }} /> Matching IA
              </p>
              <h2 className="mt-3 text-[1.9rem] md:text-[2.4rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
                {loading && !ran
                  ? "Analyse de votre profil…"
                  : top.length > 0
                    ? <>{top.length} offre{top.length > 1 ? "s" : ""} faite{top.length > 1 ? "s" : ""} pour vous</>
                    : "Les offres les plus proches de votre profil"}
              </h2>
              <p className="mt-2 text-[15px] max-w-xl" style={{ color: "var(--y-ink-2)" }}>
                Chaque offre active est comparée à votre profil sur six critères :{" "}
                {Object.values(CRITERES).join(", ").toLowerCase()}.
              </p>
            </div>
            <button
              onClick={handleMatch}
              disabled={loading}
              className="self-start md:self-auto inline-flex items-center gap-2 h-10 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] disabled:opacity-50"
              style={{ color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
            >
              <IconRefresh size={14} className={loading ? "animate-spin" : ""} /> Relancer l&apos;analyse
            </button>
          </div>

          {/* Chargement */}
          {loading && !ran && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {[...Array(6)].map((_, i) => <div key={i} className="yl-skel h-56" style={{ borderRadius: 24 }} />)}
            </div>
          )}

          {ran && (
            <>
              {/* Conseil : un profil incomplet donne des scores bas */}
              {top.length === 0 && results.length > 0 && (
                <div className="mt-8 rounded-[24px] p-5 md:p-6 flex flex-col sm:flex-row sm:items-center gap-4" style={{ background: "var(--y-lime)" }}>
                  <div className="flex-1">
                    <div className="text-[16px] font-medium tracking-[-0.02em]" style={{ color: "var(--y-lime-ink)" }}>
                      Aucune offre ne dépasse encore 60 % de correspondance.
                    </div>
                    <p className="mt-1 text-[14px]" style={{ color: "rgba(19,17,28,0.75)" }}>
                      Ajoutez vos compétences, vos expériences et votre ville : le matching s&apos;appuie dessus.
                    </p>
                  </div>
                  <Link href="/candidat/profil" className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] shrink-0" style={{ background: "var(--y-lime-ink)", color: "#fff" }}>
                    Compléter mon profil <IconArrowUpRight size={14} />
                  </Link>
                </div>
              )}

              {/* Meilleures correspondances */}
              {top.length > 0 && (
                <section className="mt-8">
                  <h3 className="text-[11px] font-mono uppercase tracking-[0.16em] mb-3" style={{ color: "var(--y-ink-3)" }}>
                    Meilleures correspondances · {top.length}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {best && (
                      <div className="md:col-span-2 lg:col-span-1 lg:row-span-2">
                        <OffreCandidatCard
                          offre={best.offre}
                          score={best.score}
                          forces={best.forces}
                          featured
                          applied={hasApplied(best.offre.id)}
                          pending={createCandidature.isPending}
                          onApply={() => handlePostuler(best.offre.id)}
                        />
                      </div>
                    )}
                    {others.map((r) => (
                      <OffreCandidatCard
                        key={r.offre.id}
                        offre={r.offre}
                        score={r.score}
                        forces={r.forces}
                        applied={hasApplied(r.offre.id)}
                        pending={createCandidature.isPending}
                        onApply={() => handlePostuler(r.offre.id)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Autres offres */}
              {rest.length > 0 && (
                <section className="mt-10">
                  <h3 className="text-[11px] font-mono uppercase tracking-[0.16em] mb-3" style={{ color: "var(--y-ink-3)" }}>
                    Autres offres · {rest.length}
                  </h3>
                  <div className="rounded-[24px] overflow-hidden" style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}>
                    {rest.map((r, i) => {
                      const applied = hasApplied(r.offre.id);
                      return (
                        <div key={r.offre.id} className="flex items-center gap-4 px-5 py-4" style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}>
                          <span className="w-12 text-[15px] font-medium tabular-nums" style={{ color: "var(--y-ink-3)" }}>{r.score}%</span>
                          <div className="flex-1 min-w-0">
                            <Link href={`/offres/${r.offre.id}`} target="_blank" className="block text-[15px] font-medium truncate hover:underline" style={{ color: "var(--y-ink)" }}>
                              {r.offre.title}
                            </Link>
                            <div className="text-[12.5px] truncate" style={{ color: "var(--y-ink-3)" }}>
                              {[r.offre.company, r.offre.location, r.offre.type].filter(Boolean).join(" · ")}
                            </div>
                          </div>
                          <button
                            onClick={() => handlePostuler(r.offre.id)}
                            disabled={applied || createCandidature.isPending}
                            className="h-9 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] shrink-0"
                            style={applied ? { background: "var(--y-bg-soft)", color: "var(--y-ink-3)" } : { color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line-2)" }}
                          >
                            {applied ? "Postulé" : "Postuler"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {results.length === 0 && (
                <div className="mt-8 rounded-[24px] py-14 px-6 text-center" style={{ background: "var(--y-bg-soft)" }}>
                  <p className="text-[15px] font-medium" style={{ color: "var(--y-ink)" }}>Aucune offre active pour le moment</p>
                  <p className="mt-1 text-[13px]" style={{ color: "var(--y-ink-3)" }}>Revenez bientôt, ou parcourez toutes les offres.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
