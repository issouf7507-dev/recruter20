"use client";

import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { MessagesSection } from "@/components/public/candidat-sections/MessagesSection";
import { useCandidat } from "@/lib/hooks/use-candidat";

export default function CandidatMessagesPage() {
  const { candidat } = useCandidat();

  return (
    <>
      <CandidatHeader title="Messages" />
      <div className="flex-1 overflow-hidden px-3 lg:px-6 py-4 lg:py-5">
        <MessagesSection candidatId={candidat?.id} />
      </div>
    </>
  );
}
