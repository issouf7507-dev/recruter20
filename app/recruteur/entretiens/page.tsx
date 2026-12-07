"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/lib/auth-client";
import {
  useRecruteurByUserId,
  useCollaborateurByUserId,
} from "@/lib/hooks/use-recruteurs";
import { useCandidatures } from "@/lib/hooks/use-candidatures";
import { SiteHeader } from "@/components/site-header";
import { RecPageIntro, RecTabs, RecEmpty, RecSkeletonList, recBtn, recBtnStyle, recCard, recCardStyle } from "@/components/recruteur/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  IconCalendar,
  IconPlus,
  IconEdit,
  IconTrash,
  IconCheck,
  IconX,
  IconVideo,
  IconPhone,
  IconBuilding,
  IconStar,
  IconExternalLink,
  IconClock,
  IconMapPin,
  IconStarFilled,
} from "@tabler/icons-react";
import { toast } from "sonner";

interface Entretien {
  id: string;
  applicationId: string;
  titre: string;
  dateHeure: string;
  type: "PRESENTIEL" | "VISIO" | "TELEPHONE";
  lieu: string | null;
  notes: string | null;
  feedback: string | null;
  evaluation: number | null;
  statut: "PLANIFIE" | "REALISE" | "ANNULE";
  createdAt: string;
  application: {
    candidat: { nom: string; prenom: string; image: string | null };
    jobOffer: { title: string };
  };
}

const TYPE_ICONS = {
  VISIO: <IconVideo size={13} />,
  TELEPHONE: <IconPhone size={13} />,
  PRESENTIEL: <IconBuilding size={13} />,
};

const TYPE_LABELS = {
  VISIO: "Visio",
  TELEPHONE: "Téléphone",
  PRESENTIEL: "Présentiel",
};
const STATUT_LABELS = {
  PLANIFIE: "Planifié",
  REALISE: "Réalisé",
  ANNULE: "Annulé",
};

type EntretienFormType = {
  applicationId: string;
  titre: string;
  dateHeure: string;
  type: "VISIO" | "TELEPHONE" | "PRESENTIEL";
  lieu: string;
  notes: string;
};

const EMPTY_FORM: EntretienFormType = {
  applicationId: "",
  titre: "",
  dateHeure: "",
  type: "VISIO",
  lieu: "",
  notes: "",
};

export default function EntretiensPage() {
  const { data: session } = useSession();
  const { data: recruteur } = useRecruteurByUserId(session?.user?.id);
  const { data: collaborateur } = useCollaborateurByUserId(session?.user?.id);
  const recruteurId = recruteur?.id ?? collaborateur?.recruteurId;

  const queryClient = useQueryClient();

  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<Entretien | null>(null);
  const [feedbackTarget, setFeedbackTarget] = useState<Entretien | null>(null);
  const [form, setForm] = useState<EntretienFormType>(EMPTY_FORM);
  const [offerId, setOfferId] = useState("");
  const [feedback, setFeedback] = useState("");
  const [evaluation, setEvaluation] = useState(0);
  const [filterStatut, setFilterStatut] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["entretiens", recruteurId],
    queryFn: async () => {
      const res = await fetch(`/api/entretiens?recruteurId=${recruteurId}`);
      const json = await res.json();
      return json.data as Entretien[];
    },
    enabled: !!recruteurId,
  });

  const { candidaturesRecruteur } = useCandidatures(recruteurId ?? undefined);

  // Offres uniques issues des candidatures, pour le sélecteur "Offre" du formulaire
  const offers = Array.from(
    new Map(
      (candidaturesRecruteur ?? [])
        .filter(
          (c: { jobOffer?: { id: string; title: string } }) => c.jobOffer?.id,
        )
        .map((c: { jobOffer: { id: string; title: string } }) => [
          c.jobOffer.id,
          c.jobOffer,
        ]),
    ).values(),
  ) as { id: string; title: string }[];

  // Candidatures de l'offre sélectionnée, pour le sélecteur "Candidat"
  const candidaturesForOffer = (candidaturesRecruteur ?? []).filter(
    (c: { jobOffer?: { id: string } }) => c.jobOffer?.id === offerId,
  );

  const createMutation = useMutation({
    mutationFn: async (payload: typeof EMPTY_FORM) => {
      const res = await fetch("/api/entretiens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Erreur création");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entretiens", recruteurId] });
      setShowCreate(false);
      setForm(EMPTY_FORM);
      setOfferId("");
      toast.success("Entretien planifié");
    },
    onError: () => toast.error("Impossible de créer l'entretien"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      ...data
    }: {
      id: string;
      [k: string]: unknown;
    }) => {
      const res = await fetch(`/api/entretiens/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Erreur mise à jour");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entretiens", recruteurId] });
      setEditTarget(null);
      setFeedbackTarget(null);
      toast.success("Entretien mis à jour");
    },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/entretiens/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur suppression");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entretiens", recruteurId] });
      toast.success("Entretien supprimé");
    },
    onError: () => toast.error("Impossible de supprimer l'entretien"),
  });

  const entretiens = data ?? [];
  const maintenant = new Date();
  const filtered = (filterStatut === "all" ? entretiens : entretiens.filter((e) => e.statut === filterStatut))
    .slice()
    .sort((x, y) => new Date(x.dateHeure).getTime() - new Date(y.dateHeure).getTime());

  const aVenir = filtered.filter((e) => e.statut === "PLANIFIE" && new Date(e.dateHeure) >= maintenant);
  const aCloturer = filtered.filter((e) => e.statut === "PLANIFIE" && new Date(e.dateHeure) < maintenant);
  const passes = filtered.filter((e) => e.statut !== "PLANIFIE").reverse();

  const upcoming = entretiens.filter((e) => e.statut === "PLANIFIE" && new Date(e.dateHeure) >= maintenant).length;
  const prochain = entretiens
    .filter((e) => e.statut === "PLANIFIE" && new Date(e.dateHeure) >= maintenant)
    .sort((x, y) => new Date(x.dateHeure).getTime() - new Date(y.dateHeure).getTime())[0];

  const STATUT_STYLES: Record<string, { bg: string; fg: string }> = {
    PLANIFIE: { bg: "var(--y-primary-50)", fg: "var(--y-primary-700)" },
    REALISE: { bg: "var(--y-lime)", fg: "var(--y-lime-ink)" },
    ANNULE: { bg: "rgba(229,72,77,0.12)", fg: "#e5484d" },
  };

  const dansCombien = (d: string) => {
    const j = Math.round((new Date(new Date(d).toDateString()).getTime() - new Date(maintenant.toDateString()).getTime()) / 86400000);
    if (j === 0) return "Aujourd'hui";
    if (j === 1) return "Demain";
    if (j > 1) return `Dans ${j} jours`;
    return j === -1 ? "Hier" : `Il y a ${-j} jours`;
  };

  const supprimer = (e: Entretien) => {
    if (!confirm(`Supprimer l'entretien avec ${e.application.candidat.prenom} ${e.application.candidat.nom} ?`)) return;
    deleteMutation.mutate(e.id);
  };

  const iconBtn = "w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors hover:bg-[var(--y-bg-soft)]";

  const Ligne = ({ e }: { e: Entretien }) => {
    const d = new Date(e.dateHeure);
    const nom = `${e.application.candidat.prenom} ${e.application.candidat.nom}`.trim();
    const st = STATUT_STYLES[e.statut];
    const planifie = e.statut === "PLANIFIE";
    return (
      <li className={`${recCard} p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4`} style={{ ...recCardStyle, ...(e.statut === "ANNULE" ? { opacity: 0.7 } : {}) }}>
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div
            className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center shrink-0"
            style={planifie ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-bg-soft)", color: "var(--y-ink)" }}
          >
            <span className="text-[10px] font-mono uppercase tracking-[0.1em]">{d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "")}</span>
            <span className="text-2xl font-medium leading-none tracking-[-0.04em]">{d.getDate()}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[16px] font-medium tracking-[-0.02em]" style={{ color: "var(--y-ink)" }}>{nom}</span>
              <span className="h-6 px-2.5 rounded-full text-[12px] font-medium inline-flex items-center" style={{ background: st.bg, color: st.fg }}>{STATUT_LABELS[e.statut]}</span>
            </div>
            <p className="mt-0.5 text-[13.5px] truncate" style={{ color: "var(--y-ink-2)" }}>
              {e.titre}{e.application.jobOffer.title && !e.titre.includes(e.application.jobOffer.title) ? ` · ${e.application.jobOffer.title}` : ""}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]" style={{ color: "var(--y-ink-3)" }}>
              <span className="inline-flex items-center gap-1"><IconClock size={13} /> {d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} · {dansCombien(e.dateHeure)}</span>
              <span className="inline-flex items-center gap-1">{TYPE_ICONS[e.type]} {TYPE_LABELS[e.type]}</span>
              {e.lieu && !e.lieu.startsWith("http") && <span className="inline-flex items-center gap-1"><IconMapPin size={13} /> {e.lieu}</span>}
              {e.evaluation !== null && e.evaluation > 0 && (
                <span className="inline-flex items-center gap-1" style={{ color: "var(--y-ink)" }}><IconStarFilled size={13} style={{ color: "var(--y-primary)" }} /> {e.evaluation}/5</span>
              )}
            </div>
            {(e.notes || e.feedback) && (
              <p className="mt-2 text-[13px] line-clamp-2" style={{ color: "var(--y-ink-3)" }}>
                {e.feedback ? <>« {e.feedback} »</> : e.notes}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 md:justify-end shrink-0">
          {planifie && e.lieu?.startsWith("http") && (
            <a href={e.lieu} target="_blank" rel="noopener noreferrer" className={recBtn("ink", "sm")} style={recBtnStyle("ink")}>
              <IconExternalLink size={14} /> Rejoindre
            </a>
          )}
          {planifie && (
            <>
              <button
                onClick={() => { setFeedbackTarget(e); setFeedback(e.feedback ?? ""); setEvaluation(e.evaluation ?? 0); }}
                className={recBtn("outline", "sm")} style={recBtnStyle("outline")}
              >
                <IconStar size={14} /> Évaluer
              </button>
              <button onClick={() => updateMutation.mutate({ id: e.id, statut: "REALISE" })} className={recBtn("lime", "sm")} style={recBtnStyle("lime")} title="Marquer comme réalisé">
                <IconCheck size={14} /> Réalisé
              </button>
              <button onClick={() => updateMutation.mutate({ id: e.id, statut: "ANNULE" })} className={iconBtn} style={{ color: "var(--y-ink-2)" }} title="Annuler l'entretien" aria-label="Annuler l'entretien">
                <IconX size={16} />
              </button>
            </>
          )}
          {!planifie && !e.feedback && e.statut === "REALISE" && (
            <button
              onClick={() => { setFeedbackTarget(e); setFeedback(""); setEvaluation(e.evaluation ?? 0); }}
              className={recBtn("outline", "sm")} style={recBtnStyle("outline")}
            >
              <IconStar size={14} /> Ajouter un retour
            </button>
          )}
          <button onClick={() => setEditTarget(e)} className={iconBtn} style={{ color: "var(--y-ink-2)" }} title="Modifier" aria-label="Modifier"><IconEdit size={16} /></button>
          <button onClick={() => supprimer(e)} className={iconBtn} style={{ color: "#e5484d" }} title="Supprimer" aria-label="Supprimer"><IconTrash size={16} /></button>
        </div>
      </li>
    );
  };

  const Groupe = ({ titre, items, note }: { titre: string; items: Entretien[]; note?: string }) =>
    items.length === 0 ? null : (
      <section className="mt-8 first:mt-0">
        <div className="flex items-baseline gap-3 mb-3 px-1">
          <h3 className="text-[11px] font-mono uppercase tracking-[0.16em]" style={{ color: "var(--y-ink-3)" }}>{titre} · {items.length}</h3>
          {note && <span className="text-[12.5px]" style={{ color: "var(--y-ink-3)" }}>{note}</span>}
        </div>
        <ul className="flex flex-col gap-3">{items.map((e) => <Ligne key={e.id} e={e} />)}</ul>
      </section>
    );

  return (
    <>
      <SiteHeader title="Entretiens" />
      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
        <RecPageIntro
          eyebrow={`Entretiens · ${entretiens.length} au total`}
          title={upcoming === 0 ? "Aucun entretien" : `${upcoming} entretien${upcoming > 1 ? "s" : ""} à venir,`}
          muted={prochain ? `prochain : ${dansCombien(prochain.dateHeure).toLowerCase()} à ${new Date(prochain.dateHeure).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}.` : "planifiez le premier."}
        >
          <button onClick={() => setShowCreate(true)} className={recBtn("lime")} style={recBtnStyle("lime")}>
            <IconPlus size={15} /> Planifier un entretien
          </button>
        </RecPageIntro>

        <div className="mt-7">
          <RecTabs
            label="Statut"
            value={filterStatut}
            onChange={setFilterStatut}
            items={[
              { value: "all", label: "Tous", count: entretiens.length },
              { value: "PLANIFIE", label: "Planifiés", count: entretiens.filter((e) => e.statut === "PLANIFIE").length },
              { value: "REALISE", label: "Réalisés", count: entretiens.filter((e) => e.statut === "REALISE").length },
              { value: "ANNULE", label: "Annulés", count: entretiens.filter((e) => e.statut === "ANNULE").length },
            ]}
          />
        </div>

        <div className="mt-6">
          {isLoading ? (
            <RecSkeletonList rows={3} height={104} />
          ) : filtered.length === 0 ? (
            <RecEmpty
              icon={<IconCalendar size={22} />}
              title={filterStatut === "all" ? "Pas encore d'entretien" : "Aucun entretien ici"}
              text={filterStatut === "all" ? "Planifiez un entretien depuis une candidature : le candidat le verra dans son espace." : "Aucun entretien ne correspond à ce filtre."}
            >
              <button onClick={() => setShowCreate(true)} className={recBtn("lime")} style={recBtnStyle("lime")}><IconPlus size={15} /> Planifier un entretien</button>
            </RecEmpty>
          ) : (
            <>
              <Groupe titre="À venir" items={aVenir} />
              <Groupe titre="À clôturer" items={aCloturer} note="La date est passée : indiquez s'il a eu lieu." />
              <Groupe titre="Historique" items={passes} />
            </>
          )}
        </div>
      </div>

      {/* Dialog créer / modifier */}
      <Dialog
        open={showCreate || !!editTarget}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreate(false);
            setEditTarget(null);
            setForm(EMPTY_FORM);
            setOfferId("");
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Modifier l'entretien" : "Planifier un entretien"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {editTarget ? (
              <div>
                <Label>Candidature</Label>
                <Input
                  disabled
                  value={`${editTarget.application.candidat.prenom} ${editTarget.application.candidat.nom} — ${editTarget.application.jobOffer.title}`}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Offre *</Label>
                  <Select
                    value={offerId}
                    onValueChange={(v) => {
                      setOfferId(v);
                      setForm({ ...form, applicationId: "" });
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Sélectionner une offre" />
                    </SelectTrigger>
                    <SelectContent>
                      {offers.map((o) => (
                        <SelectItem key={o.id} value={o.id}>
                          {o.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Candidat *</Label>
                  <Select
                    value={form.applicationId}
                    onValueChange={(v) =>
                      setForm({ ...form, applicationId: v })
                    }
                    disabled={!offerId}
                  >
                    <SelectTrigger
                      className="
                    w-full"
                    >
                      <SelectValue
                        placeholder={
                          offerId
                            ? "Sélectionner un candidat"
                            : "Choisir une offre d'abord"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {candidaturesForOffer.map(
                        (c: {
                          id: string;
                          candidat: { nom: string; prenom: string };
                        }) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.candidat.prenom} {c.candidat.nom}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            <div>
              <Label>Titre *</Label>
              <Input
                value={editTarget ? editTarget.titre : form.titre}
                onChange={(e) =>
                  editTarget
                    ? setEditTarget({ ...editTarget, titre: e.target.value })
                    : setForm({ ...form, titre: e.target.value })
                }
                placeholder="Ex: Entretien technique"
              />
            </div>
            <div>
              <Label>Date et heure *</Label>
              <Input
                type="datetime-local"
                value={
                  editTarget
                    ? new Date(editTarget.dateHeure).toISOString().slice(0, 16)
                    : form.dateHeure
                }
                onChange={(e) =>
                  editTarget
                    ? setEditTarget({
                        ...editTarget,
                        dateHeure: e.target.value,
                      })
                    : setForm({ ...form, dateHeure: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Type</Label>
                <Select
                  value={editTarget ? editTarget.type : form.type}
                  onValueChange={(v: "VISIO" | "TELEPHONE" | "PRESENTIEL") =>
                    editTarget
                      ? setEditTarget({ ...editTarget, type: v })
                      : setForm({ ...form, type: v })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VISIO">Visio</SelectItem>
                    <SelectItem value="TELEPHONE">Téléphone</SelectItem>
                    <SelectItem value="PRESENTIEL">Présentiel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Lieu / Lien</Label>
                <Input
                  value={editTarget ? (editTarget.lieu ?? "") : form.lieu}
                  onChange={(e) =>
                    editTarget
                      ? setEditTarget({ ...editTarget, lieu: e.target.value })
                      : setForm({ ...form, lieu: e.target.value })
                  }
                  placeholder="Lien Meet ou adresse"
                />
              </div>
            </div>
            <div>
              <Label>Notes internes</Label>
              <Textarea
                value={editTarget ? (editTarget.notes ?? "") : form.notes}
                onChange={(e) =>
                  editTarget
                    ? setEditTarget({ ...editTarget, notes: e.target.value })
                    : setForm({ ...form, notes: e.target.value })
                }
                placeholder="Points à aborder, informations utiles..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreate(false);
                setEditTarget(null);
                setForm(EMPTY_FORM);
                setOfferId("");
              }}
            >
              Annuler
            </Button>
            <Button
              onClick={() => {
                if (editTarget) {
                  updateMutation.mutate({
                    id: editTarget.id,
                    titre: editTarget.titre,
                    dateHeure: editTarget.dateHeure,
                    type: editTarget.type,
                    lieu: editTarget.lieu,
                    notes: editTarget.notes,
                  });
                } else {
                  createMutation.mutate(form);
                }
              }}
              disabled={
                createMutation.isPending ||
                updateMutation.isPending ||
                (!editTarget &&
                  (!form.applicationId ||
                    !form.titre.trim() ||
                    !form.dateHeure))
              }
            >
              {editTarget ? "Enregistrer" : "Planifier"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog feedback */}
      <Dialog
        open={!!feedbackTarget}
        onOpenChange={(open) => {
          if (!open) setFeedbackTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Feedback — {feedbackTarget?.titre}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Évaluation</Label>
              <div className="flex gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => setEvaluation(n)}
                    className={`p-1 rounded transition-colors ${
                      n <= evaluation
                        ? "text-yellow-500"
                        : "text-muted-foreground"
                    }`}
                  >
                    <IconStar className="h-6 w-6" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Commentaire</Label>
              <Textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Impressions, points forts, points faibles..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFeedbackTarget(null)}>
              Annuler
            </Button>
            <Button
              onClick={() => {
                if (!feedbackTarget) return;
                updateMutation.mutate({
                  id: feedbackTarget.id,
                  feedback,
                  evaluation,
                  statut: "REALISE",
                });
              }}
              disabled={updateMutation.isPending}
            >
              Enregistrer le feedback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
