"use client";

import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { CandidaturesSection } from "@/components/public/candidat-sections/CandidaturesSection";
import { useCandidat } from "@/lib/hooks/use-candidat";

export default function CandidatCandidaturesPage() {
  const { candidat } = useCandidat();

  return (
    <>
      <CandidatHeader title="Candidatures" />
      <div className="flex-1 overflow-y-auto">
        <div className="w-full px-4 lg:px-8 py-8 lg:py-10">
          <CandidaturesSection candidatId={candidat?.id} />
        </div>
      </div>
    </>
  );
}
