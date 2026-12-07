"use client";

import { useMemo, useState } from "react";
import {
  IconCalendar,
  IconEye,
  IconCheck,
  IconX,
  IconMapPin,
  IconFileText,
  IconMail,
  IconPhone,
  IconClock,
  IconMessage,
  IconDownload,
  IconStar,
  IconStarFilled,
  IconInbox,
  IconRotate,
} from "@tabler/icons-react";
import { exportToCSV } from "@/lib/utils/export-csv";
import { useSession } from "@/lib/auth-client";
import {
  useCollaborateurByUserId,
  useRecruteurByUserId,
} from "@/lib/hooks/use-recruteurs";
import { useCandidatures } from "@/lib/hooks/use-candidatures";
import { toast } from "sonner";
import { ApplicationStatus } from "@/lib/api/candidatures";
import { CandidatProfilDialog } from "@/components/recruteur/CandidatProfilDialog";
import { SiteHeader } from "@/components/site-header";
import {
  RecPageIntro, RecTabs, RecSearch, RecSelect, RecStatus, RecAvatar, RecEmpty, RecSkeletonList,
  recBtn, recBtnStyle, recCard, recCardStyle, STATUTS_CANDIDATURE, dateFr, depuis,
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

const TOASTS: Record<string, string> = {
  EN_ATTENTE: "Candidature remise en attente",
  EN_REVISION: "Candidature passée en révision",
  ACCEPTE: "Candidature acceptée",
  REFUSE: "Candidature refusée",
};

export default function CandidaturesRecuesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatut, setFilterStatut] = useState<Filtre>("all");
  const [filterOffre, setFilterOffre] = useState("all");
  const [selectedCandidatId, setSelectedCandidatId] = useState<string | null>(null);
  const [isProfilDialogOpen, setIsProfilDialogOpen] = useState(false);

  const { data: session } = useSession();
  const { data: recruteur } = useRecruteurByUserId(session?.user?.id);
  const { data: collaborateur } = useCollaborateurByUserId(session?.user?.id);
  const recruteurId = recruteur ? recruteur?.id : collaborateur?.recruteurId;

  const {
    candidaturesRecruteur,
    isLoadingRecruteur,
    errorRecruteur,
    updateStatusCandidature,
    updateFavoriteCandidature,
    createConversation,
  } = useCandidatures(recruteurId);

  const toutes = useMemo(() => (candidaturesRecruteur ?? []) as CandidatureRecruteur[], [candidaturesRecruteur]);

  const handleContactCandidat = (candidatId: string, jobOfferId: string) => {
    if (!recruteurId) {
      toast.error("Erreur : recruteur introuvable");
      return;
    }
    createConversation.mutate({ candidatId, jobOfferId, recruteurId });
  };

  const changerStatut = (id: string, status: ApplicationStatus) => {
    updateStatusCandidature.mutate(
      { id, status },
      {
        onSuccess: () => toast.success(TOASTS[status] ?? "Statut mis à jour"),
        onError: (e: Error) => toast.error(e.message || "Impossible de modifier le statut"),
      }
    );
  };

  // Offres présentes dans les candidatures (id → titre)
  const offres = useMemo(() => {
    const m = new Map<string, string>();
    toutes.forEach((c) => m.set(c.jobOffer.id, c.jobOffer.title));
    return Array.from(m, ([value, label]) => ({ value, label }));
  }, [toutes]);

  // Recherche + offre, avant le filtre de statut (pour que les compteurs suivent)
  const base = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return toutes.filter((c) => {
      const matchesSearch =
        !q ||
        `${c.candidat.prenom} ${c.candidat.nom}`.toLowerCase().includes(q) ||
        c.jobOffer.title.toLowerCase().includes(q);
      const matchesOffre = filterOffre === "all" || c.jobOffer.id === filterOffre;
      return matchesSearch && matchesOffre;
    });
  }, [toutes, searchTerm, filterOffre]);

  const count = (st: string) => base.filter((c) => c.status === st).length;
  const filteredCandidatures = filterStatut === "all" ? base : base.filter((c) => c.status === filterStatut);
  const aTraiter = toutes.filter((c) => c.status === "EN_ATTENTE").length;

  const exporter = () => {
    const rows = filteredCandidatures.map((c) => ({
      Prénom: c.candidat.prenom,
      Nom: c.candidat.nom,
      Email: c.candidat.user?.email ?? "",
      Téléphone: c.candidat.telephone ?? "",
      Offre: c.jobOffer.title,
      Statut: STATUTS_CANDIDATURE[c.status]?.label ?? c.status,
      Date: new Date(c.createdAt).toLocaleDateString("fr-FR"),
    }));
    exportToCSV(rows, "candidatures.csv");
  };

  const filtresActifs = !!searchTerm || filterStatut !== "all" || filterOffre !== "all";

  return (
    <>
      <SiteHeader title="Candidatures" />
      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
        <RecPageIntro
          eyebrow={`Candidatures · ${toutes.length} au total`}
          title="Candidatures reçues,"
          muted={aTraiter === 0 ? "tout est traité." : `${aTraiter} à traiter.`}
        >
          <button onClick={exporter} disabled={!filteredCandidatures.length} className={recBtn("outline")} style={recBtnStyle("outline")}>
            <IconDownload size={15} /> Exporter en CSV
          </button>
        </RecPageIntro>

        {/* Filtres */}
        <div className="mt-7 flex flex-col gap-3">
          <RecTabs<Filtre>
            label="Statut"
            value={filterStatut}
            onChange={setFilterStatut}
            items={[
              { value: "all", label: "Toutes", count: base.length },
              { value: "EN_ATTENTE", label: "En attente", count: count("EN_ATTENTE") },
              { value: "EN_REVISION", label: "En révision", count: count("EN_REVISION") },
              { value: "ACCEPTE", label: "Acceptées", count: count("ACCEPTE") },
              { value: "REFUSE", label: "Refusées", count: count("REFUSE") },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <RecSearch value={searchTerm} onChange={setSearchTerm} placeholder="Rechercher un candidat ou une offre…" />
            {offres.length > 1 && (
              <RecSelect label="Offre" value={filterOffre} onChange={setFilterOffre} options={[{ value: "all", label: "Toutes les offres" }, ...offres]} />
            )}
          </div>
        </div>

        {/* Liste */}
        <div className="mt-6">
          {isLoadingRecruteur ? (
            <RecSkeletonList rows={3} height={170} />
          ) : errorRecruteur ? (
            <RecEmpty icon={<IconX size={22} />} title="Chargement impossible" text={errorRecruteur.message || "Réessayez dans un instant."} />
          ) : filteredCandidatures.length === 0 ? (
            <RecEmpty
              icon={<IconInbox size={22} />}
              title={filtresActifs ? "Aucun résultat" : "Pas encore de candidature"}
              text={filtresActifs ? "Aucune candidature ne correspond à ces filtres." : "Les candidatures à vos offres apparaîtront ici."}
            >
              {filtresActifs ? (
                <button onClick={() => { setSearchTerm(""); setFilterStatut("all"); setFilterOffre("all"); }} className={recBtn("outline")} style={recBtnStyle("outline")}>
                  Effacer les filtres
                </button>
              ) : (
                <a href="/recruteur/offres/creer" className={recBtn("lime")} style={recBtnStyle("lime")}>Publier une offre</a>
              )}
            </RecEmpty>
          ) : (
            <ul className="flex flex-col gap-3">
              {filteredCandidatures.map((c) => {
                const nom = `${c.candidat.prenom} ${c.candidat.nom}`.trim();
                const comps = c.candidat.candidatCompetences ?? [];
                const enCours = updateStatusCandidature.isPending && updateStatusCandidature.variables?.id === c.id;
                return (
                  <li key={c.id} className={`${recCard} p-5 md:p-6`} style={recCardStyle}>
                    <div className="flex flex-col md:flex-row md:items-start gap-4">
                      <RecAvatar name={nom} image={c.candidat.image} size={48} />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => { setSelectedCandidatId(c.candidatId); setIsProfilDialogOpen(true); }}
                            className="text-[17px] font-medium tracking-[-0.02em] hover:underline underline-offset-4 text-left"
                            style={{ color: "var(--y-ink)" }}
                          >
                            {nom}
                          </button>
                          <RecStatus status={c.status} />
                          {c.favorite && <IconStarFilled size={14} style={{ color: "var(--y-primary)" }} aria-label="Favori" />}
                        </div>
                        <p className="mt-1 text-[14px]" style={{ color: "var(--y-ink-2)" }}>
                          a postulé à <span className="font-medium" style={{ color: "var(--y-ink)" }}>{c.jobOffer.title}</span>
                        </p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px]" style={{ color: "var(--y-ink-3)" }}>
                          <span className="inline-flex items-center gap-1" title={dateFr(c.createdAt, { day: "numeric", month: "long", year: "numeric" })}>
                            <IconCalendar size={13} /> {depuis(c.createdAt)}
                          </span>
                          {c.candidat.ville && <span className="inline-flex items-center gap-1"><IconMapPin size={13} /> {c.candidat.ville}</span>}
                          {c.candidat.user?.email && (
                            <a href={`mailto:${c.candidat.user.email}`} className="inline-flex items-center gap-1 hover:underline"><IconMail size={13} /> {c.candidat.user.email}</a>
                          )}
                          {c.candidat.telephone && (
                            <a href={`tel:${c.candidat.telephone}`} className="inline-flex items-center gap-1 hover:underline"><IconPhone size={13} /> {c.candidat.telephone}</a>
                          )}
                        </div>
                        {comps.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {comps.slice(0, 6).map((k) => (
                              <span key={k.id} className="h-7 px-2.5 rounded-full text-[12px] inline-flex items-center" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}>
                                {k.competence}
                              </span>
                            ))}
                            {comps.length > 6 && (
                              <span className="h-7 px-2.5 rounded-full text-[12px] inline-flex items-center" style={{ color: "var(--y-ink-3)" }}>+{comps.length - 6}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 pt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3" style={{ borderTop: "1px solid var(--y-line)" }}>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => { setSelectedCandidatId(c.candidatId); setIsProfilDialogOpen(true); }}
                          className={recBtn("ink", "sm")}
                          style={recBtnStyle("ink")}
                        >
                          <IconEye size={14} /> Voir le profil
                        </button>
                        {(c.cv || c.candidat.cv) && (
                          <a href={(c.cv || c.candidat.cv) ?? undefined} target="_blank" rel="noopener noreferrer" className={recBtn("outline", "sm")} style={recBtnStyle("outline")}>
                            <IconFileText size={14} /> CV
                          </a>
                        )}
                        <button
                          onClick={() => handleContactCandidat(c.candidatId, c.jobOfferId)}
                          disabled={createConversation.isPending}
                          className={recBtn("outline", "sm")}
                          style={recBtnStyle("outline")}
                        >
                          <IconMessage size={14} /> Écrire
                        </button>
                        <button
                          onClick={() => updateFavoriteCandidature.mutate({ id: c.id, favorite: !c.favorite })}
                          disabled={updateFavoriteCandidature.isPending}
                          className={recBtn("outline", "sm")}
                          style={recBtnStyle("outline")}
                          aria-pressed={c.favorite}
                        >
                          {c.favorite ? <IconStarFilled size={14} style={{ color: "var(--y-primary)" }} /> : <IconStar size={14} />}
                          {c.favorite ? "Favori" : "Mettre en favori"}
                        </button>
                      </div>

                      {/* Décision */}
                      <div className="flex flex-wrap gap-2" aria-busy={enCours}>
                        {c.status === "ACCEPTE" || c.status === "REFUSE" ? (
                          <button onClick={() => changerStatut(c.id, "EN_REVISION" as ApplicationStatus)} disabled={enCours} className={recBtn("ghost", "sm")} style={recBtnStyle("ghost")}>
                            <IconRotate size={14} /> Revenir en révision
                          </button>
                        ) : (
                          <>
                            {c.status === "EN_ATTENTE" && (
                              <button onClick={() => changerStatut(c.id, "EN_REVISION" as ApplicationStatus)} disabled={enCours} className={recBtn("outline", "sm")} style={recBtnStyle("outline")}>
                                <IconClock size={14} /> En révision
                              </button>
                            )}
                            <button onClick={() => changerStatut(c.id, "REFUSE" as ApplicationStatus)} disabled={enCours} className={recBtn("danger", "sm")} style={recBtnStyle("danger")}>
                              <IconX size={14} /> Refuser
                            </button>
                            <button onClick={() => changerStatut(c.id, "ACCEPTE" as ApplicationStatus)} disabled={enCours} className={recBtn("lime", "sm")} style={recBtnStyle("lime")}>
                              <IconCheck size={14} /> Accepter
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {selectedCandidatId && (
        <CandidatProfilDialog open={isProfilDialogOpen} onOpenChange={setIsProfilDialogOpen} candidatId={selectedCandidatId} />
      )}
    </>
  );
}
