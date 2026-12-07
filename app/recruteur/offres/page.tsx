"use client";

import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SiteHeader } from "@/components/site-header";
import { RecPageIntro, RecTabs, RecSearch, RecSelect, RecAvatar, RecEmpty, RecSkeletonList, recBtn, recBtnStyle, recCard, recCardStyle } from "@/components/recruteur/ui";
import dynamic from "next/dynamic";
const RichTextEditorWrapper = dynamic(
  () => import("@/components/rich-text-editor-wrapper").then((m) => m.RichTextEditorWrapper),
  { ssr: false, loading: () => <div className="h-40 bg-gray-100 rounded animate-pulse" /> }
);
import { useSession } from "@/lib/auth-client";
import { useOffreQuota } from "@/lib/hooks/use-offre-quota";
import { PlanSelectionModal } from "@/components/shared/PlanSelectionModal";
import {
  useOffers,
  useDeleteOffer,
  useBulkDeleteOffers,
  useUpdateOffer,
  useUpdateOfferStatus,
} from "@/lib/hooks/use-offers";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useCollaborateurByUserId,
  useRecruteurByUserId,
} from "@/lib/hooks/use-recruteurs";
import { useEdgeStore } from "@/lib/edgestore";
import type { JobOffer } from "@/lib/api/offres/types";
import { toast } from "sonner";
import {
  IconBriefcase,
  IconCalendar,
  IconEye,
  IconEdit,
  IconTrash,
  IconMapPin,
  IconUsers,
  IconLoader,
  IconChevronLeft,
  IconChevronRight,
  IconPhoto,
  IconX,
  IconMail,
  IconPhone,
  IconFileText,
  IconClock,
  IconArchive,
  IconPlayerPlay,
  IconPlus,
} from "@tabler/icons-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ChevronDownIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

// Type for application with candidat info
interface ApplicationWithCandidat {
  id: string;
  candidatId: string;
  jobOfferId: string;
  status: "EN_ATTENTE" | "EN_REVISION" | "ACCEPTE" | "REFUSE";
  rating?: number | null;
  message?: string | null;
  cv?: string | null;
  favorite?: boolean | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  candidat: {
    id: string;
    userId: string;
    nom?: string | null;
    prenom?: string | null;
    telephone?: string | null;
    cv?: string | null;
    image?: string | null;
    ville?: string | null;
    user?: {
      email?: string;
      name?: string;
    };
  };
}

// Extended JobOffer type with applications
interface JobOfferWithApplications extends JobOffer {
  applications?: ApplicationWithCandidat[];
}

export default function MesOffresPage() {
  const { data: session, isPending: isSessionLoading } = useSession();
  const { edgestore } = useEdgeStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatut, setFilterStatut] = useState("all");
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [viewingOfferId, setViewingOfferId] = useState<string | null>(null);
  const [editTypeContrat, setEditTypeContrat] = useState("cdi");
  const [editDescription, setEditDescription] = useState("");
  const [editDuedate, setEditDuedate] = useState<Date | undefined>(undefined);
  const [editLogo, setEditLogo] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [publishConfirmId, setPublishConfirmId] = useState<string | null>(null);
  const [draftConfirmId, setDraftConfirmId] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false);

  // Debounce : attend 350ms après la dernière frappe avant de lancer la requête
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch recruteur from session
  const { data: recruteur } = useRecruteurByUserId(session?.user?.id);
  const { data: collaborateur } = useCollaborateurByUserId(session?.user?.id);

  const recruteurId = recruteur ? recruteur?.id : collaborateur?.recruteurId;

  const { data, isLoading, error } = useOffers(
    {
      page: currentPage,
      limit: itemsPerPage,
      recruteurId: recruteurId || undefined,
      search: debouncedSearch || undefined,
      etat: filterStatut !== "all" ? filterStatut : undefined,
    },
    {
      enabled: !!recruteurId,
    }
  );

  const deleteOffer = useDeleteOffer();
  const bulkDeleteOffers = useBulkDeleteOffers();
  const updateOffer = useUpdateOffer();
  const updateOfferStatus = useUpdateOfferStatus();

  const offres = data?.items || [];
  const pagination = data?.pagination;
  const { used: quotaUsed, max: quotaMax, isAtLimit: quotaAtLimit } = useOffreQuota();
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const totalAll = data?.totalAll || [];

  // console.log(
  //   "totalAll",
  //   totalAll.reduce((sum, o) => sum + (o.applications?.length || 0), 0)
  // );
  // console.log("pagination", data);
  // const totalApplications =

  // Reset to page 1 when filter or debounced search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatut, debouncedSearch]);

  // Réinitialise la sélection quand la liste affichée change
  useEffect(() => {
    setSelectedIds(new Set());
  }, [currentPage, filterStatut, debouncedSearch]);

  // Vérifie si une offre est expirée en fonction de la date limite
  const isOfferExpired = (duedate?: Date | string | null) => {
    if (!duedate) return false;
    const dueDateObj = new Date(duedate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDateObj < today;
  };

  const getStatutBadge = (statut: string, duedate?: Date | string | null) => {
    // Si la date limite est dépassée, afficher "Expirée" même si le statut est "active"
    if (isOfferExpired(duedate) && statut === "active") {
      return <Badge className="bg-red-100 text-red-800">Expirée</Badge>;
    }

    switch (statut) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case "expiree":
        return <Badge className="bg-red-100 text-red-800">Expirée</Badge>;
      case "brouillon":
        return <Badge className="bg-gray-100 text-gray-800">Brouillon</Badge>;
      default:
        return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  // Note: Avec pagination côté serveur, le filtrage côté client ne s'applique qu'aux
  // résultats actuels. Pour un filtrage complet, il faudrait envoyer les filtres au serveur.
  // Pour l'instant, on affiche simplement les offres paginées.
  const displayedOffres = offres;

  const handleDeleteOffre = (id: string) => {
    setDeleteConfirmId(id);
  };

  const toggleSelectOffre = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const toggleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(displayedOffres.map((o) => o.id)) : new Set());
  };

  const confirmBulkDelete = async () => {
    try {
      await bulkDeleteOffers.mutateAsync(Array.from(selectedIds));
      setSelectedIds(new Set());
    } catch (error) {
      console.error("Error bulk deleting offers:", error);
    } finally {
      setBulkDeleteConfirm(false);
    }
  };

  const confirmDeleteOffre = async () => {
    if (!deleteConfirmId) return;
    try {
      await deleteOffer.mutateAsync(deleteConfirmId);
    } catch (error) {
      console.error("Error deleting offer:", error);
    } finally {
      setDeleteConfirmId(null);
    }
  };

  // Publier une offre (brouillon → active)
  const handlePublishOffre = (id: string) => {
    const offre = offres.find((o) => o.id === id);
    if (!offre) return;
    if (!offre.title || !offre.company || !offre.location) {
      toast.error(
        "Impossible de publier : le titre, l'entreprise et le lieu sont obligatoires"
      );
      return;
    }
    setPublishConfirmId(id);
  };

  const confirmPublishOffre = async () => {
    if (!publishConfirmId) return;
    try {
      await updateOfferStatus.mutateAsync({ id: publishConfirmId, etat: "active" });
    } catch (error) {
      console.error("Error publishing offer:", error);
    } finally {
      setPublishConfirmId(null);
    }
  };

  // Mettre en brouillon (active → brouillon)
  const handleDraftOffre = (id: string) => {
    setDraftConfirmId(id);
  };

  const confirmDraftOffre = async () => {
    if (!draftConfirmId) return;
    try {
      await updateOfferStatus.mutateAsync({ id: draftConfirmId, etat: "brouillon" });
    } catch (error) {
      console.error("Error drafting offer:", error);
    } finally {
      setDraftConfirmId(null);
    }
  };

  const handleEditOffre = (id: string) => {
    setEditingOfferId(id);
    const offre = offres.find((o) => o.id === id);
    if (offre) {
      setEditTypeContrat(offre.type || "cdi");
      setEditDescription(offre.description || "");
      setEditLogo(offre.logo || "");
      setEditDuedate(offre.duedate ? new Date(offre.duedate) : undefined);
    }
  };

  const handleCloseEditModal = () => {
    setEditingOfferId(null);
    setEditLogo("");
    setUploadingLogo(false);
    setUploadProgress(0);
  };

  const handleEditLogoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Veuillez sélectionner une image (JPG, PNG, GIF, etc.)");
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("L'image est trop volumineuse (max 5MB)");
      return;
    }

    setUploadingLogo(true);
    setUploadProgress(0);

    try {
      const res = await edgestore.publicFiles.upload({
        file,
        onProgressChange: (progress) => {
          setUploadProgress(progress);
        },
      });

      setEditLogo(res.url);
      toast.success("Logo uploadé avec succès");
    } catch (error) {
      console.error("Error uploading logo:", error);
      toast.error("Erreur lors de l'upload du logo");
    } finally {
      setUploadingLogo(false);
      setUploadProgress(0);
    }
  };

  const handleRemoveEditLogo = async () => {
    if (!editLogo) return;

    try {
      await edgestore.publicFiles.delete({
        url: editLogo,
      });
    } catch (error) {
      console.error("Error deleting logo from EdgeStore:", error);
    }

    setEditLogo("");
  };

  const handleSubmitEdit = async (
    e: React.FormEvent,
    id: string,
    offre: JobOffer
  ) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);

    try {
      await updateOffer.mutateAsync({
        id,
        data: {
          titre: (formData.get("titre") as string) || offre.title,
          entreprise: (formData.get("entreprise") as string) || offre.company,
          typeContrat: (formData.get("typeContrat") as string) || offre.type,
          lieu: (formData.get("lieu") as string) || offre.location,
          salaireMin: formData.get("salaireMin") as string,
          salaireMax: formData.get("salaireMax") as string,
          description: editDescription || offre.description,
          duedate: editDuedate ? new Date(editDuedate) : undefined,
          logo: editLogo || undefined,
        },
      });
      handleCloseEditModal();
    } catch (error) {
      console.error("Error updating offer:", error);
    }
  };

  const editingOffer = offres.find((o) => o.id === editingOfferId);
  const viewingOffer = offres.find((o) => o.id === viewingOfferId) as
    | JobOfferWithApplications
    | undefined;

  const getApplicationStatusBadge = (status: string) => {
    switch (status) {
      case "EN_ATTENTE":
        return <Badge className="bg-blue-100 text-blue-800">En attente</Badge>;
      case "EN_REVISION":
        return (
          <Badge className="bg-yellow-100 text-yellow-800">En révision</Badge>
        );
      case "ACCEPTE":
        return <Badge className="bg-green-100 text-green-800">Accepté</Badge>;
      case "REFUSE":
        return <Badge className="bg-red-100 text-red-800">Refusé</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getInitials = (nom?: string | null, prenom?: string | null) => {
    const n = nom?.charAt(0) || "";
    const p = prenom?.charAt(0) || "";
    return (n + p).toUpperCase() || "?";
  };

  const handleViewOffre = (id: string) => {
    setViewingOfferId(id);
  };

  const handleCloseViewModal = () => {
    setViewingOfferId(null);
  };

  if (isSessionLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          {/* <IconLoader className="h-12 w-12 animate-spin mx-auto mb-4" />
           */}
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  const nbActives = totalAll.filter((o) => o.etat === "active" && !isOfferExpired(o.duedate)).length;
  const nbBrouillons = totalAll.filter((o) => o.etat === "brouillon").length;
  const nbExpirees = totalAll.filter((o) => isOfferExpired(o.duedate) || o.etat === "expiree").length;
  const nbCandidatures = totalAll.reduce((sum, o) => sum + (o.applications?.length || 0), 0);
  const nbVues = totalAll.reduce((sum, o) => sum + (o.views || 0), 0);

  const etatOffre = (o: { etat?: string | null; duedate?: Date | string | null }) =>
    isOfferExpired(o.duedate) || o.etat === "expiree" ? "expiree" : o.etat === "brouillon" ? "brouillon" : "active";
  const ETATS: Record<string, { label: string; bg: string; fg: string; dot: string }> = {
    active: { label: "En ligne", bg: "var(--y-lime)", fg: "var(--y-lime-ink)", dot: "var(--y-lime-ink)" },
    brouillon: { label: "Brouillon", bg: "var(--y-bg-soft)", fg: "var(--y-ink-2)", dot: "var(--y-ink-4)" },
    expiree: { label: "Expirée", bg: "rgba(229,72,77,0.12)", fg: "#e5484d", dot: "#e5484d" },
  };
  const fmtFcfa = (n?: number | null) => (n ? new Intl.NumberFormat("fr-FR").format(n) : "");
  const salaire = (o: { salaryMin?: number | null; salaryMax?: number | null; salaryCurrency?: string | null }) => {
    if (!o.salaryMin && !o.salaryMax) return null;
    const dev = !o.salaryCurrency || o.salaryCurrency === "XOF" ? "FCFA" : o.salaryCurrency;
    if (o.salaryMin && o.salaryMax) return `${fmtFcfa(o.salaryMin)} – ${fmtFcfa(o.salaryMax)} ${dev}`;
    return `${o.salaryMin ? "dès " + fmtFcfa(o.salaryMin) : "jusqu'à " + fmtFcfa(o.salaryMax)} ${dev}`;
  };
  const joursRestants = (d?: Date | string | null) => (d ? Math.ceil((new Date(d).getTime() - Date.now()) / 86400000) : null);
  const iconBtn = "w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors hover:bg-[var(--y-bg-soft)]";

  return (
    <>
      <SiteHeader title="Mes offres" />
      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
        <RecPageIntro
          eyebrow={`Mes offres · ${totalAll.length} au total`}
          title={`${nbActives} offre${nbActives > 1 ? "s" : ""} en ligne,`}
          muted={`${nbCandidatures} candidature${nbCandidatures > 1 ? "s" : ""} reçue${nbCandidatures > 1 ? "s" : ""}.`}
        >
          {quotaAtLimit ? (
            <button onClick={() => setUpgradeModalOpen(true)} className={recBtn("lime")} style={recBtnStyle("lime")}>
              <IconPlus size={15} /> Passer à un plan supérieur
            </button>
          ) : (
            <a href="/recruteur/offres/creer" className={recBtn("lime")} style={recBtnStyle("lime")}>
              <IconPlus size={15} /> Publier une offre
            </a>
          )}
        </RecPageIntro>

        {/* Quota (plans limités) */}
        {quotaMax !== null && (
          <div className="mt-6 rounded-[22px] px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3" style={quotaAtLimit ? { background: "rgba(229,72,77,0.1)" } : { background: "var(--y-primary-50)" }}>
            <div className="flex-1 min-w-0">
              <div className="text-[14px]" style={{ color: "var(--y-ink)" }}>
                <span className="font-medium tabular-nums">{quotaUsed} / {quotaMax}</span> offres actives utilisées
                {quotaAtLimit && <span style={{ color: "#e5484d" }}> — quota atteint, vous ne pouvez plus publier.</span>}
              </div>
              <div className="mt-2 h-1.5 rounded-full overflow-hidden max-w-md" style={{ background: "var(--y-bg-pure)" }}>
                <div className="h-full rounded-full" style={{ width: `${Math.min(100, (quotaUsed / Math.max(1, quotaMax)) * 100)}%`, background: quotaAtLimit ? "#e5484d" : "var(--y-primary)" }} />
              </div>
            </div>
            {!quotaAtLimit && (
              <button onClick={() => setUpgradeModalOpen(true)} className={recBtn("outline", "sm")} style={recBtnStyle("outline")}>Augmenter mon quota</button>
            )}
          </div>
        )}

        {/* Chiffres */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Candidatures reçues", value: nbCandidatures, tone: "violet" },
            { label: "Vues des offres", value: nbVues, tone: "white" },
            { label: "Brouillons", value: nbBrouillons, tone: "white", onClick: () => setFilterStatut("brouillon") },
            { label: "Expirées", value: nbExpirees, tone: nbExpirees ? "alert" : "white", onClick: () => setFilterStatut("expiree") },
          ].map((k) => {
            const Tag = k.onClick ? "button" : "div";
            return (
              <Tag
                key={k.label}
                onClick={k.onClick}
                className="rounded-[22px] p-5 flex flex-col gap-3 text-left min-h-[112px] transition-transform hover:-translate-y-0.5"
                style={k.tone === "violet" ? { background: "var(--y-primary)" } : recCardStyle}
              >
                <span className="text-[13px]" style={{ color: k.tone === "violet" ? "rgba(255,255,255,0.9)" : "var(--y-ink-3)" }}>{k.label}</span>
                <span className="mt-auto text-3xl font-medium tracking-[-0.045em] tabular-nums" style={{ color: k.tone === "violet" ? "#fff" : k.tone === "alert" ? "#e5484d" : "var(--y-ink)" }}>{k.value}</span>
              </Tag>
            );
          })}
        </div>

        {/* Filtres */}
        <div className="mt-7 flex flex-col gap-3">
          <RecTabs
            label="Statut"
            value={filterStatut}
            onChange={setFilterStatut}
            items={[
              { value: "all", label: "Toutes", count: totalAll.length },
              { value: "active", label: "En ligne", count: nbActives },
              { value: "brouillon", label: "Brouillons", count: nbBrouillons },
              { value: "expiree", label: "Expirées", count: nbExpirees },
            ]}
          />
          <RecSearch value={searchTerm} onChange={setSearchTerm} placeholder="Rechercher une offre par titre…" />
        </div>

        {/* Sélection */}
        {displayedOffres.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-1">
            <label className="inline-flex items-center gap-2.5 text-[13px] cursor-pointer" style={{ color: "var(--y-ink-2)" }}>
              <Checkbox
                checked={selectedIds.size > 0 && displayedOffres.every((o) => selectedIds.has(o.id))}
                onCheckedChange={(checked) => toggleSelectAll(!!checked)}
              />
              {selectedIds.size > 0 ? `${selectedIds.size} offre${selectedIds.size > 1 ? "s" : ""} sélectionnée${selectedIds.size > 1 ? "s" : ""}` : "Tout sélectionner"}
            </label>
            {selectedIds.size > 0 && (
              <button onClick={() => setBulkDeleteConfirm(true)} disabled={bulkDeleteOffers.isPending} className={recBtn("danger", "sm")} style={recBtnStyle("danger")}>
                <IconTrash size={14} /> Supprimer la sélection
              </button>
            )}
          </div>
        )}

        {/* Liste */}
        <div className="mt-3">
          {isLoading || !recruteurId ? (
            <RecSkeletonList rows={3} height={150} />
          ) : error ? (
            <RecEmpty icon={<IconBriefcase size={22} />} title="Chargement impossible" text={error.message || "Réessayez dans un instant."} />
          ) : displayedOffres.length === 0 ? (
            <RecEmpty
              icon={<IconBriefcase size={22} />}
              title={searchTerm || filterStatut !== "all" ? "Aucune offre trouvée" : "Pas encore d'offre"}
              text={searchTerm || filterStatut !== "all" ? "Aucune offre ne correspond à ces filtres." : "Publiez votre première offre : elle sera visible des candidats immédiatement."}
            >
              {searchTerm || filterStatut !== "all" ? (
                <button onClick={() => { setSearchTerm(""); setFilterStatut("all"); }} className={recBtn("outline")} style={recBtnStyle("outline")}>Effacer les filtres</button>
              ) : (
                <a href="/recruteur/offres/creer" className={recBtn("lime")} style={recBtnStyle("lime")}><IconPlus size={15} /> Publier une offre</a>
              )}
            </RecEmpty>
          ) : (
            <ul className="flex flex-col gap-3">
              {displayedOffres.map((offre) => {
                const etat = etatOffre(offre);
                const e = ETATS[etat];
                const sal = salaire(offre);
                const jr = joursRestants(offre.duedate);
                const nbCand = offre.applications?.length || 0;
                return (
                  <li
                    key={offre.id}
                    className={`${recCard} p-5 md:p-6 cursor-pointer transition-shadow hover:shadow-[var(--y-shadow-md)]`}
                    style={{ ...recCardStyle, ...(selectedIds.has(offre.id) ? { boxShadow: "inset 0 0 0 1.5px var(--y-primary)" } : {}) }}
                    onClick={() => handleViewOffre(offre.id)}
                  >
                    <div className="flex items-start gap-4">
                      <div onClick={(ev) => ev.stopPropagation()} className="pt-1">
                        <Checkbox checked={selectedIds.has(offre.id)} onCheckedChange={(checked) => toggleSelectOffre(offre.id, !!checked)} aria-label={`Sélectionner ${offre.title}`} />
                      </div>
                      {offre.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={offre.logo} alt={offre.company || "entreprise"} className="w-12 h-12 rounded-2xl object-cover shrink-0" />
                      ) : (
                        <RecAvatar name={offre.title} size={48} neutral />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[17px] font-medium tracking-[-0.02em]" style={{ color: "var(--y-ink)" }}>{offre.title}</h3>
                          <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[12px] font-medium" style={{ background: e.bg, color: e.fg }}>
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: e.dot }} /> {e.label}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px]" style={{ color: "var(--y-ink-3)" }}>
                          {offre.type && <span className="uppercase font-mono text-[11.5px] tracking-[0.06em]" style={{ color: "var(--y-ink-2)" }}>{offre.type}</span>}
                          {offre.location && <span className="inline-flex items-center gap-1"><IconMapPin size={13} /> {offre.location}</span>}
                          {sal && <span>{sal}</span>}
                        </div>
                      </div>
                      {/* Actions rapides */}
                      <div className="hidden sm:flex items-center gap-1 shrink-0" onClick={(ev) => ev.stopPropagation()}>
                        {offre.etat === "brouillon" && (
                          <button onClick={() => handlePublishOffre(offre.id)} className={recBtn("lime", "sm")} style={recBtnStyle("lime")}>Publier</button>
                        )}
                        {offre.etat === "active" && !isOfferExpired(offre.duedate) && (
                          <button onClick={() => handleDraftOffre(offre.id)} className={iconBtn} style={{ color: "var(--y-ink-2)" }} title="Repasser en brouillon" aria-label="Repasser en brouillon"><IconArchive size={16} /></button>
                        )}
                        <button onClick={() => handleEditOffre(offre.id)} className={iconBtn} style={{ color: "var(--y-ink-2)" }} title="Modifier" aria-label="Modifier"><IconEdit size={16} /></button>
                        <button onClick={() => handleDeleteOffre(offre.id)} className={iconBtn} style={{ color: "#e5484d" }} title="Supprimer" aria-label="Supprimer"><IconTrash size={16} /></button>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 grid grid-cols-3 gap-3 sm:pl-[92px]" style={{ borderTop: "1px solid var(--y-line)" }}>
                      <div>
                        <div className="text-[11px] font-mono uppercase tracking-[0.1em]" style={{ color: "var(--y-ink-4)" }}>Candidatures</div>
                        <div className="mt-0.5 text-[15px] font-medium tabular-nums" style={{ color: nbCand ? "var(--y-ink)" : "var(--y-ink-3)" }}>{nbCand}</div>
                      </div>
                      <div>
                        <div className="text-[11px] font-mono uppercase tracking-[0.1em]" style={{ color: "var(--y-ink-4)" }}>Vues</div>
                        <div className="mt-0.5 text-[15px] font-medium tabular-nums" style={{ color: "var(--y-ink)" }}>{offre.views || 0}</div>
                      </div>
                      <div>
                        <div className="text-[11px] font-mono uppercase tracking-[0.1em]" style={{ color: "var(--y-ink-4)" }}>Date limite</div>
                        <div className="mt-0.5 text-[14px]" style={{ color: etat === "expiree" ? "#e5484d" : "var(--y-ink)" }}>
                          {offre.duedate ? new Date(offre.duedate).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                          {jr !== null && jr >= 0 && jr <= 7 && etat === "active" && (
                            <span className="ml-1.5 text-[12px]" style={{ color: "var(--y-ink-3)" }}>· {jr === 0 ? "aujourd'hui" : `J-${jr}`}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions mobiles */}
                    <div className="sm:hidden mt-4 flex flex-wrap gap-2" onClick={(ev) => ev.stopPropagation()}>
                      {offre.etat === "brouillon" && <button onClick={() => handlePublishOffre(offre.id)} className={recBtn("lime", "sm")} style={recBtnStyle("lime")}>Publier</button>}
                      <button onClick={() => handleEditOffre(offre.id)} className={recBtn("outline", "sm")} style={recBtnStyle("outline")}><IconEdit size={14} /> Modifier</button>
                      <button onClick={() => handleDeleteOffre(offre.id)} className={recBtn("danger", "sm")} style={recBtnStyle("danger")}><IconTrash size={14} /> Supprimer</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[13px]" style={{ color: "var(--y-ink-3)" }}>
              Afficher
              <RecSelect
                label="Offres par page"
                value={String(itemsPerPage)}
                onChange={(v) => { setItemsPerPage(parseInt(v)); setCurrentPage(1); }}
                options={["5", "10", "20", "50"].map((v) => ({ value: v, label: v }))}
              />
              par page
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1} className={recBtn("outline", "sm")} style={recBtnStyle("outline")}>
                <IconChevronLeft size={14} /> Précédente
              </button>
              <span className="px-3 text-[13px] tabular-nums" style={{ color: "var(--y-ink-2)" }}>{pagination.page} / {pagination.totalPages}</span>
              <button onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === pagination.totalPages} className={recBtn("outline", "sm")} style={recBtnStyle("outline")}>
                Suivante <IconChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Detail Dialog */}
      <Dialog open={!!viewingOfferId} onOpenChange={(open) => !open && handleCloseViewModal()}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden flex flex-col">
          {viewingOffer && (
            <>
              <DialogHeader className="shrink-0 border-b px-6 py-4">
                <div className="flex items-start gap-4">
                  {viewingOffer.logo ? (
                    <div className="w-16 h-16 rounded-lg overflow-hidden border bg-muted shrink-0">
                      <img
                        src={viewingOffer.logo}
                        alt={`Logo ${viewingOffer.company || "entreprise"}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-lg border bg-muted flex items-center justify-center shrink-0">
                      <IconBriefcase className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <DialogTitle className="text-xl">
                        {viewingOffer.title}
                      </DialogTitle>
                      {getStatutBadge(viewingOffer.etat || "active", viewingOffer.duedate)}
                    </div>
                    <DialogDescription className="flex items-center gap-4 mt-1 flex-wrap">
                      {viewingOffer.company && (
                        <span className="flex items-center gap-1">
                          <IconBriefcase className="h-4 w-4" />
                          {viewingOffer.company}
                        </span>
                      )}
                      {viewingOffer.location && (
                        <span className="flex items-center gap-1">
                          <IconMapPin className="h-4 w-4" />
                          {viewingOffer.location}
                        </span>
                      )}
                      {viewingOffer.type && (
                        <Badge variant="outline" className="uppercase">
                          {viewingOffer.type}
                        </Badge>
                      )}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="flex-1 overflow-hidden">
                <Tabs defaultValue="details" className="h-full flex flex-col">
                  <TabsList className="w-full justify-start rounded-none border-b bg-transparent px-4 pt-2 shrink-0">
                    <TabsTrigger value="details" className="data-[state=active]:bg-background">
                      Détails de l'offre
                    </TabsTrigger>
                    <TabsTrigger value="candidatures" className="data-[state=active]:bg-background">
                      Candidatures ({viewingOffer.applications?.length || 0})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="details" className="flex-1 overflow-auto m-0">
                    <div className="p-6 space-y-6">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Type de contrat</p>
                          <p className="font-medium uppercase">{viewingOffer.type || "N/A"}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Salaire</p>
                          <p className="font-medium">
                            {viewingOffer.salaryMin || viewingOffer.salaryMax
                              ? `${viewingOffer.salaryMin || ""}${viewingOffer.salaryMin && viewingOffer.salaryMax ? " - " : ""}${viewingOffer.salaryMax || ""} ${viewingOffer.salaryCurrency || ""}`
                              : "Non spécifié"}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Date limite</p>
                          <p className={`font-medium flex items-center gap-1 ${isOfferExpired(viewingOffer.duedate) ? "text-red-600" : ""}`}>
                            <IconCalendar className={`h-4 w-4 ${isOfferExpired(viewingOffer.duedate) ? "text-red-500" : ""}`} />
                            {viewingOffer.duedate ? new Date(viewingOffer.duedate).toLocaleDateString("fr-FR") : "Non définie"}
                            {isOfferExpired(viewingOffer.duedate) && (
                              <Badge className="bg-red-100 text-red-800 ml-2 text-xs">Expirée</Badge>
                            )}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Vues</p>
                          <p className="font-medium flex items-center gap-1">
                            <IconEye className="h-4 w-4" />
                            {(viewingOffer as any).views || 0}
                          </p>
                        </div>
                      </div>

                      <Separator />

                      {viewingOffer.description && (
                        <div className="space-y-2">
                          <h3 className="font-semibold text-lg">Description du poste</h3>
                          <div className="prose prose-sm max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: viewingOffer.description }} />
                        </div>
                      )}

                      {viewingOffer.requirements && (
                        <>
                          <Separator />
                          <div className="space-y-2">
                            <h3 className="font-semibold text-lg">Profil recherché</h3>
                            <div className="prose prose-sm max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: viewingOffer.requirements }} />
                          </div>
                        </>
                      )}

                      {viewingOffer.benefits && (
                        <>
                          <Separator />
                          <div className="space-y-2">
                            <h3 className="font-semibold text-lg">Avantages</h3>
                            <div className="prose prose-sm max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: viewingOffer.benefits }} />
                          </div>
                        </>
                      )}

                      {viewingOffer.skills && (
                        <>
                          <Separator />
                          <div className="space-y-2">
                            <h3 className="font-semibold text-lg">Compétences requises</h3>
                            <div className="flex flex-wrap gap-2">
                              {viewingOffer.skills.split(",").map((skill, index) => (
                                <Badge key={index} variant="secondary">{skill.trim()}</Badge>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="candidatures" className="flex-1 overflow-auto m-0">
                    <div className="p-6 space-y-4">
                      {!viewingOffer.applications || viewingOffer.applications.length === 0 ? (
                        <div className="text-center py-12">
                          <IconUsers className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">Aucune candidature</h3>
                          <p className="text-muted-foreground">Cette offre n'a pas encore reçu de candidatures.</p>
                        </div>
                      ) : (
                        viewingOffer.applications.map((application) => (
                          <Card key={application.id} className="hover:shadow-sm transition-shadow">
                            <CardContent className="p-4">
                              <div className="flex items-start gap-4">
                                <Avatar className="h-12 w-12 shrink-0">
                                  <AvatarImage src={application.candidat?.image || ""} />
                                  <AvatarFallback>{getInitials(application.candidat?.nom, application.candidat?.prenom)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2 mb-1">
                                    <h4 className="font-semibold">
                                      {application.candidat?.nom || "Nom inconnu"}{" "}{application.candidat?.prenom || ""}
                                    </h4>
                                    {getApplicationStatusBadge(application.status)}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-2">
                                    {application.candidat?.user?.email && (
                                      <span className="flex items-center gap-1">
                                        <IconMail className="h-4 w-4" />
                                        {application.candidat.user.email}
                                      </span>
                                    )}
                                    {application.candidat?.telephone && (
                                      <span className="flex items-center gap-1">
                                        <IconPhone className="h-4 w-4" />
                                        {application.candidat.telephone}
                                      </span>
                                    )}
                                    {application.candidat?.ville && (
                                      <span className="flex items-center gap-1">
                                        <IconMapPin className="h-4 w-4" />
                                        {application.candidat.ville}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <IconClock className="h-4 w-4" />
                                    Candidature reçue le{" "}
                                    {new Date(application.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                                  </div>
                                  {application.message && (
                                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">"{application.message}"</p>
                                  )}
                                </div>
                                <div className="flex gap-2 shrink-0">
                                  {application.candidat?.cv && (
                                    <Button variant="outline" size="sm" onClick={() => window.open(application.candidat?.cv || "", "_blank")}>
                                      <IconFileText className="h-4 w-4 mr-1" />
                                      CV
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>

              <DialogFooter className="shrink-0 border-t px-6 py-4 bg-muted/30 flex flex-row items-center justify-between sm:justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <IconUsers className="h-4 w-4" />
                  {viewingOffer.applications?.length || 0} candidature(s)
                  <span className="mx-2">•</span>
                  <IconEye className="h-4 w-4" />
                  {(viewingOffer as any).views || 0} vue(s)
                </div>
                <div className="flex gap-2">
                  {viewingOffer.etat === "brouillon" && (
                    <Button
                      variant="outline"
                      onClick={() => handlePublishOffre(viewingOfferId!)}
                      className="text-green-600 hover:text-green-700 hover:bg-green-50"
                      disabled={updateOfferStatus.isPending}
                    >
                      {updateOfferStatus.isPending ? <IconLoader className="h-4 w-4 mr-2 animate-spin" /> : <IconPlayerPlay className="h-4 w-4 mr-2" />}
                      Publier
                    </Button>
                  )}
                  {viewingOffer.etat === "active" && !isOfferExpired(viewingOffer.duedate) && (
                    <Button
                      variant="outline"
                      onClick={() => handleDraftOffre(viewingOfferId!)}
                      className="text-gray-600 hover:text-gray-700 hover:bg-gray-50"
                      disabled={updateOfferStatus.isPending}
                    >
                      {updateOfferStatus.isPending ? <IconLoader className="h-4 w-4 mr-2 animate-spin" /> : <IconArchive className="h-4 w-4 mr-2" />}
                      Brouillon
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => { handleCloseViewModal(); handleEditOffre(viewingOfferId!); }}>
                    <IconEdit className="h-4 w-4 mr-2" />
                    Modifier
                  </Button>
                  <Button onClick={handleCloseViewModal}>Fermer</Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingOfferId} onOpenChange={(open) => !open && handleCloseEditModal()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {editingOffer && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <IconEdit className="h-5 w-5" />
                  Modifier l'offre
                </DialogTitle>
                <DialogDescription>
                  Modifiez les informations de votre offre d'emploi
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={(e) => handleSubmitEdit(e, editingOfferId!, editingOffer)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Logo de l'entreprise</Label>
                    <div className="flex flex-col items-center gap-3">
                      {editLogo ? (
                        <div className="relative group">
                          <div className="w-20 h-20 rounded-lg overflow-hidden border-2 border-border bg-muted">
                            <img src={editLogo} alt="Logo entreprise" className="w-full h-full object-cover" />
                          </div>
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={handleRemoveEditLogo}
                          >
                            <IconX className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <label className="cursor-pointer">
                          <Input type="file" accept="image/*" className="hidden" onChange={handleEditLogoUpload} disabled={uploadingLogo} />
                          <div className={`w-20 h-20 rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/50 transition-colors flex flex-col items-center justify-center gap-1 ${uploadingLogo ? "opacity-50 cursor-not-allowed" : ""}`}>
                            {uploadingLogo ? (
                              <>
                                <IconLoader className="h-5 w-5 animate-spin text-primary" />
                                <span className="text-xs text-muted-foreground">{uploadProgress}%</span>
                              </>
                            ) : (
                              <>
                                <IconPhoto className="h-5 w-5 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground text-center px-1">Ajouter</span>
                              </>
                            )}
                          </div>
                        </label>
                      )}
                      <p className="text-xs text-muted-foreground text-center">Max 5MB</p>
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-titre">Titre du poste *</Label>
                        <Input id="edit-titre" name="titre" placeholder="Ex: Développeur React Senior" defaultValue={editingOffer.title} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-entreprise">Entreprise *</Label>
                        <Input id="edit-entreprise" name="entreprise" placeholder="Ex: TechCorp" defaultValue={editingOffer.company || ""} required />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-typeContrat">Type de contrat *</Label>
                    <Select value={editTypeContrat} onValueChange={setEditTypeContrat}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cdi">CDI</SelectItem>
                        <SelectItem value="cdd">CDD</SelectItem>
                        <SelectItem value="stage">Stage</SelectItem>
                        <SelectItem value="freelance">Freelance</SelectItem>
                        <SelectItem value="temps-partiel">Temps partiel</SelectItem>
                      </SelectContent>
                    </Select>
                    <input type="hidden" name="typeContrat" value={editTypeContrat} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-lieu">Lieu de travail *</Label>
                    <Input id="edit-lieu" name="lieu" placeholder="Ex: Paris, France" defaultValue={editingOffer.location || ""} required />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombrePostes">Nombre de postes</Label>
                    <div className="relative">
                      <IconUsers className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id="nombrePostes" placeholder="1" className="pl-10" type="number" min="1" value={editingOffer.numberOfPosts || ""} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex flex-col gap-3">
                      <Label htmlFor="date" className="px-1">Date Limite</Label>
                      <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" id="date" className="w-full justify-between font-normal">
                            {editDuedate ? editDuedate.toLocaleDateString() : editingOffer.duedate ? new Date(editingOffer.duedate).toLocaleDateString() : "Sélectionner une date"}
                            <ChevronDownIcon />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full overflow-hidden p-0" align="start">
                          <Calendar
                            className="w-full"
                            mode="single"
                            selected={editDuedate ?? (editingOffer?.duedate ? new Date(editingOffer.duedate) : undefined)}
                            captionLayout="dropdown"
                            onSelect={(date: Date | undefined) => { if (date) { setEditDuedate(date); setOpen(false); } }}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-salaireMin">Salaire minimum</Label>
                    <Input id="edit-salaireMin" name="salaireMin" type="number" placeholder="Ex: 45000" defaultValue={editingOffer.salaryMin || ""} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-salaireMax">Salaire maximum</Label>
                    <Input id="edit-salaireMax" name="salaireMax" type="number" placeholder="Ex: 65000" defaultValue={editingOffer.salaryMax || ""} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-description">Description *</Label>
                  <RichTextEditorWrapper
                    value={editDescription}
                    onChange={setEditDescription}
                    placeholder="Décrivez les missions principales, les responsabilités et les objectifs du poste..."
                    className="min-h-50"
                  />
                </div>

                <DialogFooter className="flex-row justify-between sm:justify-between pt-2">
                  <div>
                    {editingOffer.etat === "brouillon" ? (
                      <Button type="button" variant="outline" onClick={() => { handlePublishOffre(editingOfferId!); handleCloseEditModal(); }} className="text-green-600 hover:text-green-700 hover:bg-green-50" disabled={updateOfferStatus.isPending}>
                        <IconPlayerPlay className="h-4 w-4 mr-2" />
                        Publier l'offre
                      </Button>
                    ) : (
                      editingOffer.etat === "active" && !isOfferExpired(editingOffer.duedate) && (
                        <Button type="button" variant="outline" onClick={() => { handleDraftOffre(editingOfferId!); handleCloseEditModal(); }} className="text-gray-600 hover:text-gray-700 hover:bg-gray-50" disabled={updateOfferStatus.isPending}>
                          <IconArchive className="h-4 w-4 mr-2" />
                          Mettre en brouillon
                        </Button>
                      )
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={handleCloseEditModal} disabled={updateOffer.isPending}>Annuler</Button>
                    <Button type="submit" disabled={updateOffer.isPending}>
                      {updateOffer.isPending ? "Enregistrement..." : "Enregistrer"}
                    </Button>
                  </div>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* AlertDialog — Supprimer */}
      <AlertDialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette offre ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. L'offre et toutes ses candidatures associées seront définitivement supprimées.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteOffre} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteOffer.isPending ? <IconLoader className="h-4 w-4 mr-2 animate-spin" /> : null}
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* AlertDialog — Supprimer la sélection */}
      <AlertDialog open={bulkDeleteConfirm} onOpenChange={(open) => !open && setBulkDeleteConfirm(false)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer {selectedIds.size} offre(s) ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Les offres sélectionnées et toutes leurs candidatures associées seront définitivement supprimées.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmBulkDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {bulkDeleteOffers.isPending ? <IconLoader className="h-4 w-4 mr-2 animate-spin" /> : null}
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* AlertDialog — Publier */}
      <AlertDialog open={!!publishConfirmId} onOpenChange={(open) => !open && setPublishConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Publier cette offre ?</AlertDialogTitle>
            <AlertDialogDescription>
              L'offre sera visible par tous les candidats sur la plateforme.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmPublishOffre} className="bg-green-600 text-white hover:bg-green-700">
              {updateOfferStatus.isPending ? <IconLoader className="h-4 w-4 mr-2 animate-spin" /> : null}
              Publier
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* AlertDialog — Brouillon */}
      <AlertDialog open={!!draftConfirmId} onOpenChange={(open) => !open && setDraftConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mettre en brouillon ?</AlertDialogTitle>
            <AlertDialogDescription>
              L'offre ne sera plus visible par les candidats sur la plateforme.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDraftOffre}>
              {updateOfferStatus.isPending ? <IconLoader className="h-4 w-4 mr-2 animate-spin" /> : null}
              Confirmer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <PlanSelectionModal open={upgradeModalOpen} onClose={() => setUpgradeModalOpen(false)} />
    </>
  );
}
