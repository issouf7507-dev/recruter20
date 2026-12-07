"use client";

import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { ObjectifsSection } from "@/components/public/candidat-sections/ObjectifsSection";
import { useCandidat } from "@/lib/hooks/use-candidat";

export default function CandidatObjectifsPage() {
  const { candidat } = useCandidat();

  return (
    <>
      <CandidatHeader title="Mes objectifs" />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          <ObjectifsSection candidatId={candidat?.id} />
        </div>
      </div>
    </>
  );
}
