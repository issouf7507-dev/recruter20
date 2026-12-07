"use client";

import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { ExperiencesFormationsSection } from "@/components/public/candidat-sections/ExperiencesFormationsSection";
import { useCandidat } from "@/lib/hooks/use-candidat";

export default function CandidatExperiencesPage() {
  const { candidat } = useCandidat();

  return (
    <>
      <CandidatHeader title="Expériences & formations" />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          <h2 className="text-[1.9rem] md:text-[2.4rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
            Expériences & formations
          </h2>
          <p className="mt-2 mb-8 text-[15px] max-w-xl" style={{ color: "var(--y-ink-2)" }}>
            Votre parcours tel que les recruteurs le verront. Plus il est précis, meilleur est le matching.
          </p>
          <ExperiencesFormationsSection candidatId={candidat?.id} />
        </div>
      </div>
    </>
  );
}
