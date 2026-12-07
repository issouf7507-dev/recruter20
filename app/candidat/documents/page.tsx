"use client";

import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { DocumentsSection } from "@/components/public/candidat-sections/DocumentsSection";
import { useCandidat } from "@/lib/hooks/use-candidat";

export default function CandidatDocumentsPage() {
  const { candidat } = useCandidat();

  return (
    <>
      <CandidatHeader title="Mes documents" />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          <DocumentsSection candidatId={candidat?.id} />
        </div>
      </div>
    </>
  );
}
