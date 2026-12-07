"use client";

import { useMemo, useState } from "react";
import { IconEye, IconMapPin, IconMessage, IconStarFilled, IconStar, IconFileText } from "@tabler/icons-react";
import { useSession } from "@/lib/auth-client";
import { useRecruteurByUserId, useCollaborateurByUserId } from "@/lib/hooks/use-recruteurs";
import { useCandidatures } from "@/lib/hooks/use-candidatures";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { CandidatProfilDialog } from "@/components/recruteur/CandidatProfilDialog";
import {
  RecPageIntro, RecTabs, RecSearch, RecStatus, RecAvatar, RecEmpty, RecSkeletonList,
  recBtn, recBtnStyle, recCard, recCardStyle, depuis,
} from "@/components/recruteur/ui";

interface CandidatureRecruteur {
  id: string;
  candidatId: string;
  jobOfferId: string;
  status: "EN_ATTENTE" | "ACCEPTE" | "REFUSE" | string; // selon ton enum
  rating: number | null;
  message: string | null;
  cv: string | null;
  favorite: boolean;
  duedate: string | null; // ou Date si tu convertis tes dates
  createdAt: string; // ou Date
  updatedAt: string; // ou Date
  deletedAt: string | null;

  jobOffer: {
    id: string;
    title: string;
    description: string;
    company: string;
    location: string;
    type: string;
    etat: "active" | "inactive" | string;
    experience: string | null;
    salaryMin: number | null;
    salaryMax: number | null;
    salaryCurrency: string | null;
    salaryPeriod: string | null;
    benefits: string | null;
    requirements: string | null;
    responsibilities: string | null;
    duedate: string | null; // ou Date
    skills: string | null;
    favorite: boolean;
    templateId: string | null;
    views: number;
    recruteurId: string;
    createdAt: string; // ou Date
    updatedAt: string; // ou Date
    deletedAt: string | null;
  };

  candidat: {
    id: string;
    userId: string;
    nom: string;
    prenom: string;
    telephone: string | null;
    cv: string | null;
    letterm: string | null;
    bio: string | null;
    adresse: string | null;
    ville: string | null;
    statut: string | null;
    pays: string | null;
    dateNaissance: string | null; // ou Date
    nationalite: string | null;
    situationFamiliale: string | null;
    permisConduire: string | null;
    image: string | null;
    user: {
      email: string;
    };
    candidatCompetences: {
      id: string;
      candidatId: string;
      competence: string;
      createdAt: string;
    }[];
  };
}
type Filtre = "all" | "EN_ATTENTE" | "EN_REVISION" | "ACCEPTE" | "REFUSE";

export default function CandidatsFavorisPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatut, setFilterStatut] = useState<Filtre>("all");
  const [profilId, setProfilId] = useState<string | null>(null);

  const { data: session } = useSession();
  const { data: recruteur } = useRecruteurByUserId(session?.user?.id);
  const { data: collaborateur } = useCollaborateurByUserId(session?.user?.id);
  const recruteurId = recruteur?.id ?? collaborateur?.recruteurId;

  const { candidaturesFavorites, updateFavoriteCandidature, isLoading, createConversation } = useCandidatures(recruteurId);
  const favoris = useMemo(() => (candidaturesFavorites ?? []) as CandidatureRecruteur[], [candidaturesFavorites]);

  const handleContactCandidat = (candidatId: string, jobOfferId: string) => {
    if (!recruteurId) {
      toast.error("Erreur : recruteur introuvable");
      return;
    }
    createConversation.mutate({ candidatId, jobOfferId, recruteurId });
  };

  const retirer = (c: CandidatureRecruteur) =>
    updateFavoriteCandidature.mutate(
      { id: c.id, favorite: false },
      { onSuccess: () => toast.success(`${c.candidat.prenom} ${c.candidat.nom} retiré·e des favoris`) }
    );

  const base = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return favoris.filter(
      (c) => !q || `${c.candidat.prenom} ${c.candidat.nom}`.toLowerCase().includes(q) || c.jobOffer.title.toLowerCase().includes(q)
    );
  }, [favoris, searchTerm]);
  const count = (st: string) => base.filter((c) => c.status === st).length;
  const filtered = filterStatut === "all" ? base : base.filter((c) => c.status === filterStatut);

  return (
    <>
      <SiteHeader title="Candidats favoris" />
      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
        <RecPageIntro
          eyebrow="Candidats favoris"
          title={favoris.length === 0 ? "Aucun favori" : `${favoris.length} candidat${favoris.length > 1 ? "s" : ""} mis de côté,`}
          muted={favoris.length === 0 ? "pour l'instant." : "à garder sous la main."}
        />

        {favoris.length > 0 && (
          <div className="mt-7 flex flex-col gap-3">
            <RecTabs<Filtre>
              label="Statut"
              value={filterStatut}
              onChange={setFilterStatut}
              items={[
                { value: "all", label: "Tous", count: base.length },
                { value: "EN_ATTENTE", label: "En attente", count: count("EN_ATTENTE") },
                { value: "EN_REVISION", label: "En révision", count: count("EN_REVISION") },
                { value: "ACCEPTE", label: "Acceptés", count: count("ACCEPTE") },
                { value: "REFUSE", label: "Refusés", count: count("REFUSE") },
              ]}
            />
            <div className="flex"><RecSearch value={searchTerm} onChange={setSearchTerm} placeholder="Rechercher un candidat ou une offre…" /></div>
          </div>
        )}

        <div className="mt-6">
          {isLoading || !recruteurId ? (
            <RecSkeletonList rows={2} height={180} />
          ) : filtered.length === 0 ? (
            <RecEmpty
              icon={<IconStar size={22} />}
              title={favoris.length === 0 ? "Pas encore de favori" : "Aucun résultat"}
              text={
                favoris.length === 0
                  ? "Sur la page Candidatures, cliquez sur « Mettre en favori » pour retrouver un candidat ici."
                  : "Aucun favori ne correspond à ces filtres."
              }
            >
              {favoris.length === 0 ? (
                <a href="/recruteur/candidatures" className={recBtn("lime")} style={recBtnStyle("lime")}>Voir les candidatures</a>
              ) : (
                <button onClick={() => { setSearchTerm(""); setFilterStatut("all"); }} className={recBtn("outline")} style={recBtnStyle("outline")}>Effacer les filtres</button>
              )}
            </RecEmpty>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filtered.map((c) => {
                const nom = `${c.candidat.prenom} ${c.candidat.nom}`.trim();
                const comps = c.candidat.candidatCompetences ?? [];
                const cv = c.cv || c.candidat.cv;
                return (
                  <li key={c.id} className={`${recCard} p-5 flex flex-col`} style={recCardStyle}>
                    <div className="flex items-start gap-3">
                      <RecAvatar name={nom} image={c.candidat.image} size={52} />
                      <div className="flex-1 min-w-0">
                        <button onClick={() => setProfilId(c.candidatId)} className="text-[16px] font-medium tracking-[-0.02em] hover:underline underline-offset-4 text-left truncate max-w-full" style={{ color: "var(--y-ink)" }}>
                          {nom}
                        </button>
                        <p className="text-[13px] truncate" style={{ color: "var(--y-ink-2)" }}>{c.jobOffer.title}</p>
                        <p className="mt-0.5 text-[12px] flex flex-wrap gap-x-2" style={{ color: "var(--y-ink-3)" }}>
                          {c.candidat.ville && <span className="inline-flex items-center gap-0.5"><IconMapPin size={12} /> {c.candidat.ville}</span>}
                          <span>postulé {depuis(c.createdAt)}</span>
                        </p>
                      </div>
                      <button
                        onClick={() => retirer(c)}
                        disabled={updateFavoriteCandidature.isPending}
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 transition-colors hover:bg-[var(--y-bg-soft)]"
                        style={{ color: "var(--y-primary)" }}
                        title="Retirer des favoris"
                        aria-label="Retirer des favoris"
                      >
                        <IconStarFilled size={18} />
                      </button>
                    </div>

                    <div className="mt-3"><RecStatus status={c.status} /></div>

                    {comps.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {comps.slice(0, 4).map((k) => (
                          <span key={k.id} className="h-7 px-2.5 rounded-full text-[12px] inline-flex items-center" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}>{k.competence}</span>
                        ))}
                        {comps.length > 4 && <span className="h-7 px-1.5 text-[12px] inline-flex items-center" style={{ color: "var(--y-ink-3)" }}>+{comps.length - 4}</span>}
                      </div>
                    )}

                    <div className="mt-auto pt-4 flex flex-wrap gap-2">
                      <button onClick={() => setProfilId(c.candidatId)} className={recBtn("ink", "sm")} style={recBtnStyle("ink")}><IconEye size={14} /> Profil</button>
                      <button onClick={() => handleContactCandidat(c.candidatId, c.jobOfferId)} disabled={createConversation.isPending} className={recBtn("outline", "sm")} style={recBtnStyle("outline")}>
                        <IconMessage size={14} /> Écrire
                      </button>
                      {cv && <a href={cv} target="_blank" rel="noopener noreferrer" className={recBtn("outline", "sm")} style={recBtnStyle("outline")}><IconFileText size={14} /> CV</a>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {profilId && (
        <CandidatProfilDialog open={!!profilId} onOpenChange={(o) => !o && setProfilId(null)} candidatId={profilId} />
      )}
    </>
  );
}
