"use client";

import { useState } from "react";
import { IconSparkles, IconCheck } from "@tabler/icons-react";
import { useAbonnement } from "@/lib/hooks/use-abonnement";
import { PlanSelectionModal } from "@/components/shared/PlanSelectionModal";
import { PLANS } from "@/lib/plans";

interface Props {
  recruteurId?: string;
}

export function SidebarUpgradeBanner({ recruteurId }: Props) {
  const { data: abonnement, isLoading } = useAbonnement(recruteurId);
  const [modalOpen, setModalOpen] = useState(false);

  if (isLoading || !recruteurId) return null;

  // Abonnement actif → badge discret "Pro"
  if (abonnement?.statut === "ACTIF") {
    return (
      <div className="mx-2 mb-2 rounded-2xl px-3 py-2.5 flex items-center gap-2.5" style={{ background: "rgba(255,255,255,0.06)" }}>
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
          <IconCheck className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold" style={{ color: "#fff" }}>
            Plan {PLANS[abonnement.plan.toLowerCase() as keyof typeof PLANS]?.name ?? abonnement.plan}
          </p>
          {abonnement.dateFin && (
            <p className="text-[10.5px] truncate" style={{ color: "rgba(255,255,255,0.5)" }}>
              Expire le{" "}
              {new Date(abonnement.dateFin).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Pas d'abonnement ou expiré → bannière upgrade
  return (
    <>
      <div className="mx-2 mb-2 rounded-[20px] p-3.5 text-white" style={{ background: "linear-gradient(160deg, #6a4fe3 0%, #4a2ec2 100%)" }}>
        <div className="flex items-center gap-2 mb-2">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20">
            <IconSparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <p className="text-xs font-bold">Passer à un plan supérieur</p>
        </div>
        <p className="text-[10px] leading-relaxed opacity-90 mb-3">
          Offres illimitées, CVthèque avancée, multi-utilisateurs et reporting avancé.
        </p>
        <button
          onClick={() => setModalOpen(true)}
          className="w-full rounded-full text-[11px] font-mono uppercase tracking-[0.08em] font-medium py-2 transition-[filter] hover:brightness-95"
          style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
        >
          Voir les plans
        </button>
      </div>

      <PlanSelectionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
