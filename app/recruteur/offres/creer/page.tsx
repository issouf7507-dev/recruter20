"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useOffreQuota } from "@/lib/hooks/use-offre-quota";
import { PlanSelectionModal } from "@/components/shared/PlanSelectionModal";
import { Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SiteHeader } from "@/components/site-header";
import { RecPageIntro, RecEmpty, RecAvatar, recBtn, recBtnStyle, recCard, recCardStyle } from "@/components/recruteur/ui";
import dynamic from "next/dynamic";
const RichTextEditorWrapper = dynamic(
  () =>
    import("@/components/rich-text-editor-wrapper").then(
      (m) => m.RichTextEditorWrapper,
    ),
  {
    ssr: false,
    loading: () => <div className="h-40 bg-gray-100 rounded animate-pulse" />,
  },
);
import { useCreateOffer } from "@/lib/hooks/use-offers";
import { useEdgeStore } from "@/lib/edgestore";
import { toast } from "sonner";
import {
  IconMapPin,
  IconUsers,
  IconPhoto,
  IconX,
  IconLoader2,
  IconBulb,
  IconCheck,
} from "@tabler/icons-react";
import { ChevronDownIcon } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";

/** Défini hors du composant : sinon React recrée l'éditeur à chaque frappe (perte du scroll). */
const Section = ({ n, titre, sous, children }: { n: string; titre: string; sous: string; children: React.ReactNode }) => (
  <section className={`${recCard} p-6 md:p-7`} style={recCardStyle}>
    <div className="flex items-baseline gap-3">
      <span className="text-[11px] font-mono tabular-nums" style={{ color: "var(--y-ink-4)" }}>{n}</span>
      <div>
        <h3 className="text-lg font-medium tracking-[-0.025em]" style={{ color: "var(--y-ink)" }}>{titre}</h3>
        <p className="text-[13px] mt-0.5" style={{ color: "var(--y-ink-3)" }}>{sous}</p>
      </div>
    </div>
    <div className="mt-6">{children}</div>
  </section>
);

interface FormData {
  titre: string;
  entreprise: string;
  typeContrat: string;
  lieu: string;
  salaireMin: string;
  salaireMax: string;
  description: string;
  profilRecherche: string;
  competences: string;
  avantages: string;
  nombrePostes: string;
  duedate: Date | undefined;
  salaryCurrency: string;
  anneesexperience: string;
  logo: string;
  etat?: "active" | "brouillon";
}

// Clé pour le localStorage
const TIPS_MODAL_KEY = "recruteur_offre_tips_seen";

export default function CreerOffrePage() {
  const router = useRouter();
  const createOffer = useCreateOffer();
  const { used, max, isAtLimit, isLoading: quotaLoading, plan } = useOffreQuota();
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const { edgestore } = useEdgeStore();
  const [open, setOpen] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showTipsModal, setShowTipsModal] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  // Afficher la modal au premier chargement si pas déjà vue
  useEffect(() => {
    const hasSeenTips = localStorage.getItem(TIPS_MODAL_KEY);
    if (!hasSeenTips) {
      setShowTipsModal(true);
    }
  }, []);

  const handleCloseTipsModal = () => {
    if (dontShowAgain) {
      localStorage.setItem(TIPS_MODAL_KEY, "true");
    }
    setShowTipsModal(false);
  };

  const [formData, setFormData] = useState<FormData>({
    titre: "",
    entreprise: "",
    typeContrat: "",
    lieu: "",
    salaireMin: "",
    salaireMax: "",
    description: "",
    profilRecherche: "",
    competences: "",
    avantages: "",
    nombrePostes: "",
    duedate: new Date(Date.now() + 30 * 86400000),
    salaryCurrency: "XOF",
    anneesexperience: "",
    logo: "",
  });

  const handleInputChange = (field: string, value: string | Date) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Veuillez sélectionner une image (JPG, PNG, GIF, etc.)");
      return;
    }

    // Validate file size (max 5MB)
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

      setFormData((prev) => ({
        ...prev,
        logo: res.url,
      }));
      toast.success("Logo uploadé avec succès");
    } catch (error) {
      console.error("Error uploading logo:", error);
      toast.error("Erreur lors de l'upload du logo");
    } finally {
      setUploadingLogo(false);
      setUploadProgress(0);
    }
  };

  const handleRemoveLogo = async () => {
    if (!formData.logo) return;

    try {
      await edgestore.publicFiles.delete({
        url: formData.logo,
      });
    } catch (error) {
      console.error("Error deleting logo from EdgeStore:", error);
    }

    setFormData((prev) => ({
      ...prev,
      logo: "",
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (
      !formData.titre ||
      !formData.entreprise ||
      !formData.typeContrat ||
      !formData.lieu ||
      !formData.duedate
    ) {
      toast.error("Veuillez remplir tous les champs obligatoires *");
      return;
    }

    try {
      console.log(formData);
      await createOffer.mutateAsync({ ...formData, etat: "active" });
      router.push("/recruteur/offres");
      resetForm();
    } catch (error) {
      toast.error("Erreur lors de la création de l'offre");
    }
  };

  const handleSaveAsDraft = async () => {
    // Validation minimale pour un brouillon (juste le titre requis)
    if (!formData.titre) {
      toast.error("Veuillez au moins renseigner le titre du poste");
      return;
    }

    setIsSavingDraft(true);
    try {
      await createOffer.mutateAsync({ ...formData, etat: "brouillon" });
      toast.success("Brouillon sauvegardé avec succès");
      router.push("/recruteur/offres");
      resetForm();
    } catch (error) {
      toast.error("Erreur lors de la sauvegarde du brouillon");
    } finally {
      setIsSavingDraft(false);
    }
  };

  const resetForm = () => {
    setFormData({
      titre: "",
      entreprise: "",
      typeContrat: "",
      lieu: "",
      salaireMin: "",
      salaireMax: "",
      description: "",
      profilRecherche: "",
      competences: "",
      avantages: "",
      duedate: new Date(Date.now() + 30 * 86400000),
      nombrePostes: "",
      salaryCurrency: "XOF",
      anneesexperience: "",
      logo: "",
    });
  };

  // Guard quota : si la limite est atteinte, afficher un écran d'upgrade
  if (!quotaLoading && isAtLimit) {
    return (
      <>
        <SiteHeader title="Publier une offre" />
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          <RecEmpty
            icon={<Lock className="w-6 h-6" />}
            title="Quota d'offres atteint"
            text={`Vous utilisez ${used}/${max} offres actives autorisées par le plan ${plan.name}. Passez à un plan supérieur, ou repassez une offre en brouillon pour libérer une place.`}
          >
            <button onClick={() => setUpgradeModalOpen(true)} className={recBtn("lime")} style={recBtnStyle("lime")}>Voir les plans</button>
            <button onClick={() => router.push("/recruteur/offres")} className={recBtn("outline")} style={recBtnStyle("outline")}>Mes offres</button>
          </RecEmpty>
        </div>
        <PlanSelectionModal open={upgradeModalOpen} onClose={() => setUpgradeModalOpen(false)} />
      </>
    );
  }

  const champsRequis = [
    { label: "Titre du poste", ok: !!formData.titre.trim() },
    { label: "Entreprise", ok: !!formData.entreprise.trim() },
    { label: "Type de contrat", ok: !!formData.typeContrat },
    { label: "Lieu de travail", ok: !!formData.lieu.trim() },
    { label: "Expérience demandée", ok: !!formData.anneesexperience },
    { label: "Description du poste", ok: formData.description.replace(/<[^>]*>/g, "").trim().length > 0 },
  ];
  const nbOk = champsRequis.filter((c) => c.ok).length;
  const fmt = (v: string) => (v ? new Intl.NumberFormat("fr-FR").format(Number(v)) : "");
  const devise = formData.salaryCurrency === "XOF" ? "FCFA" : formData.salaryCurrency;
  const CONTRATS: Record<string, string> = { cdi: "CDI", cdd: "CDD", stage: "Stage", freelance: "Freelance", consultance: "Consultance", "temps-partiel": "Temps partiel" };

  const champ = "flex flex-col gap-2";

  return (
    <>
      <SiteHeader title="Publier une offre" />
      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
        <RecPageIntro eyebrow="Nouvelle offre" title="Publier une offre," muted="en trois étapes.">
          <button type="button" onClick={() => setShowTipsModal(true)} className={recBtn("outline")} style={recBtnStyle("outline")}>
            <IconBulb size={15} /> Conseils pour le matching
          </button>
        </RecPageIntro>

        <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4 items-start">
          <div className="flex flex-col gap-4 min-w-0">
            {/* 01 — Le poste */}
            <Section n="01" titre="Le poste" sous="Ce que les candidats voient en premier dans la liste des offres.">
              <div className="flex flex-col sm:flex-row gap-5">
                {/* Logo */}
                <div className="shrink-0">
                  {formData.logo ? (
                    <div className="relative group w-24 h-24">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={formData.logo} alt="Logo de l'entreprise" className="w-24 h-24 rounded-[20px] object-cover" />
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="absolute -top-2 -right-2 w-7 h-7 rounded-full inline-flex items-center justify-center"
                        style={{ background: "var(--y-ink)", color: "var(--y-bg-pure)" }}
                        aria-label="Retirer le logo"
                      >
                        <IconX size={13} />
                      </button>
                    </div>
                  ) : (
                    <label className={`w-24 h-24 rounded-[20px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors hover:bg-[var(--y-bg-soft)] ${uploadingLogo ? "opacity-60 pointer-events-none" : ""}`} style={{ border: "1.5px dashed var(--y-line-2)", color: "var(--y-ink-3)" }}>
                      <Input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploadingLogo} />
                      {uploadingLogo ? (
                        <>
                          <IconLoader2 size={20} className="animate-spin" />
                          <span className="text-[11px]">{uploadProgress}%</span>
                        </>
                      ) : (
                        <>
                          <IconPhoto size={20} />
                          <span className="text-[11px]">Logo</span>
                        </>
                      )}
                    </label>
                  )}
                  <p className="mt-2 text-[11px] text-center" style={{ color: "var(--y-ink-4)" }}>JPG, PNG · 5 Mo</p>
                </div>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
                  <div className={champ}>
                    <Label htmlFor="titre">Titre du poste *</Label>
                    <Input id="titre" placeholder="Ex : Comptable confirmé·e" value={formData.titre} onChange={(e) => handleInputChange("titre", e.target.value)} required />
                  </div>
                  <div className={champ}>
                    <Label htmlFor="entreprise">Entreprise *</Label>
                    <Input id="entreprise" placeholder="Nom de votre entreprise" value={formData.entreprise} onChange={(e) => handleInputChange("entreprise", e.target.value)} required />
                  </div>
                  <div className={`${champ} md:col-span-2`}>
                    <Label htmlFor="lieu">Lieu de travail *</Label>
                    <div className="relative">
                      <IconMapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: "var(--y-ink-3)" }} />
                      <Input id="lieu" placeholder="Ex : Abidjan, Plateau" className="pl-10" value={formData.lieu} onChange={(e) => handleInputChange("lieu", e.target.value)} required />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className={champ}>
                  <Label>Type de contrat *</Label>
                  <Select value={formData.typeContrat} onValueChange={(value) => handleInputChange("typeContrat", value)}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Choisir" /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(CONTRATS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className={champ}>
                  <Label>Expérience *</Label>
                  <Select value={formData.anneesexperience} onValueChange={(value) => handleInputChange("anneesexperience", value)}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Choisir" /></SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((v) => (
                        <SelectItem key={v} value={v}>{v === "10" ? "10 ans et +" : `${v} an${v === "1" ? "" : "s"}`}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className={champ}>
                  <Label htmlFor="nombrePostes">Postes à pourvoir</Label>
                  <div className="relative">
                    <IconUsers className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: "var(--y-ink-3)" }} />
                    <Input id="nombrePostes" placeholder="1" className="pl-10" type="number" min="1" value={formData.nombrePostes} onChange={(e) => handleInputChange("nombrePostes", e.target.value)} />
                  </div>
                </div>
                <div className={champ}>
                  <Label htmlFor="date">Date limite</Label>
                  <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        id="date"
                        className="h-9 w-full px-3 rounded-[16px] inline-flex items-center justify-between text-[14px]"
                        style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}
                      >
                        {formData.duedate ? new Date(formData.duedate).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "Choisir"}
                        <ChevronDownIcon className="h-4 w-4 opacity-60" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.duedate}
                        fromYear={new Date().getFullYear()}
                        toYear={2055}
                        captionLayout="dropdown"
                        disabled={{ before: new Date() }}
                        onSelect={(date: Date | undefined) => {
                          if (date) {
                            setFormData((prev) => ({ ...prev, duedate: date }));
                            setOpen(false);
                          }
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </Section>

            {/* 02 — Rémunération */}
            <Section n="02" titre="Rémunération" sous="Facultatif, mais les offres avec un salaire affiché reçoivent plus de candidatures.">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_140px] gap-4">
                <div className={champ}>
                  <Label htmlFor="salaireMin">Salaire minimum</Label>
                  <Input id="salaireMin" placeholder="Ex : 400000" type="number" min="0" value={formData.salaireMin} onChange={(e) => handleInputChange("salaireMin", e.target.value)} />
                </div>
                <div className={champ}>
                  <Label htmlFor="salaireMax">Salaire maximum</Label>
                  <Input id="salaireMax" placeholder="Ex : 600000" type="number" min="0" value={formData.salaireMax} onChange={(e) => handleInputChange("salaireMax", e.target.value)} />
                </div>
                <div className={champ}>
                  <Label>Devise</Label>
                  <Select value={formData.salaryCurrency} onValueChange={(value) => handleInputChange("salaryCurrency", value)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="XOF">FCFA (XOF)</SelectItem>
                      <SelectItem value="EUR">Euro (EUR)</SelectItem>
                      <SelectItem value="USD">Dollar (USD)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {formData.salaireMin && formData.salaireMax && Number(formData.salaireMin) > Number(formData.salaireMax) && (
                <p className="mt-3 text-[13px]" style={{ color: "#e5484d" }}>Le minimum est supérieur au maximum.</p>
              )}
            </Section>

            {/* 03 — Description */}
            <Section n="03" titre="Description du poste" sous="Missions, profil recherché, compétences : le matching s'appuie sur ce texte.">
              <RichTextEditorWrapper
                value={formData.description}
                onChange={(value) => handleInputChange("description", value)}
                placeholder="Décrivez les missions principales, les responsabilités et le profil recherché…"
                className="min-h-[260px]"
              />
            </Section>
          </div>

          {/* Récapitulatif */}
          <aside className="lg:sticky lg:top-[calc(var(--header-height)+16px)] flex flex-col gap-3">
            <div className={`${recCard} p-5`} style={recCardStyle}>
              <div className="text-[11px] font-mono uppercase tracking-[0.14em]" style={{ color: "var(--y-ink-3)" }}>Aperçu</div>
              <div className="mt-3 flex items-center gap-3">
                {formData.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={formData.logo} alt="" className="w-11 h-11 rounded-2xl object-cover" />
                ) : (
                  <RecAvatar name={formData.entreprise || formData.titre || "?"} size={44} neutral />
                )}
                <div className="min-w-0">
                  <div className="text-[15px] font-medium truncate" style={{ color: formData.titre ? "var(--y-ink)" : "var(--y-ink-4)" }}>{formData.titre || "Titre du poste"}</div>
                  <div className="text-[12.5px] truncate" style={{ color: "var(--y-ink-3)" }}>{formData.entreprise || "Entreprise"}{formData.lieu ? ` · ${formData.lieu}` : ""}</div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {formData.typeContrat && <span className="h-6 px-2.5 rounded-full text-[12px] inline-flex items-center" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}>{CONTRATS[formData.typeContrat]}</span>}
                {(formData.salaireMin || formData.salaireMax) && (
                  <span className="h-6 px-2.5 rounded-full text-[12px] inline-flex items-center" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                    {formData.salaireMin && formData.salaireMax ? `${fmt(formData.salaireMin)} – ${fmt(formData.salaireMax)}` : fmt(formData.salaireMin || formData.salaireMax)} {devise}
                  </span>
                )}
              </div>

              <div className="mt-5 pt-4" style={{ borderTop: "1px solid var(--y-line)" }}>
                <div className="flex items-baseline justify-between text-[12.5px]">
                  <span style={{ color: "var(--y-ink-2)" }}>Champs obligatoires</span>
                  <span className="tabular-nums font-medium" style={{ color: "var(--y-ink)" }}>{nbOk}/{champsRequis.length}</span>
                </div>
                <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--y-bg-soft)" }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${(nbOk / champsRequis.length) * 100}%`, background: nbOk === champsRequis.length ? "var(--y-lime-600)" : "var(--y-primary)" }} />
                </div>
                <ul className="mt-3 flex flex-col gap-1.5">
                  {champsRequis.map((c) => (
                    <li key={c.label} className="flex items-center gap-2 text-[12.5px]" style={{ color: c.ok ? "var(--y-ink-3)" : "var(--y-ink)" }}>
                      <span className="w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0" style={c.ok ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { boxShadow: "inset 0 0 0 1.5px var(--y-line-2)" }}>
                        {c.ok && <IconCheck size={10} />}
                      </span>
                      <span className={c.ok ? "line-through" : ""}>{c.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button type="submit" disabled={createOffer.isPending || isSavingDraft} className={`${recBtn("lime")} w-full h-11`} style={recBtnStyle("lime")}>
              {createOffer.isPending ? "Publication…" : "Publier l'offre"}
            </button>
            <button type="button" onClick={handleSaveAsDraft} disabled={isSavingDraft || createOffer.isPending} className={`${recBtn("outline")} w-full`} style={recBtnStyle("outline")}>
              {isSavingDraft ? "Enregistrement…" : "Enregistrer en brouillon"}
            </button>
          </aside>
        </form>
      </div>

      {/* Conseils pour le matching (s'ouvre aussi à la première visite) */}
      <Dialog open={showTipsModal} onOpenChange={(o) => (o ? setShowTipsModal(true) : handleCloseTipsModal())}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Rédiger une offre qui trouve les bons profils</DialogTitle>
            <DialogDescription>
              Le matching compare votre offre aux profils des candidats : titre, texte de la description, lieu et type de contrat.
            </DialogDescription>
          </DialogHeader>
          <ol className="flex flex-col gap-3 text-[14px]">
            {[
              ["Un titre précis", "« Comptable confirmé·e » plutôt que « Profil finance » : le titre pèse dans le score."],
              ["Les compétences en toutes lettres", "Citez les outils et savoir-faire attendus (Sage, SYSCOHADA, Excel…) dans la description : ce sont eux qui sont reconnus chez les candidats."],
              ["Un lieu clair", "Indiquez la ville, et le quartier si utile. Les candidats de la même ville remontent en premier."],
              ["Le bon type de contrat", "Un stage et un CDI n'attirent pas les mêmes candidats."],
              ["Un salaire affiché", "Ce n'est pas obligatoire, mais c'est la première chose que regardent les candidats."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[12px] font-medium shrink-0" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>{i + 1}</span>
                <span>
                  <span className="font-medium">{t}</span>
                  <span className="block text-[13px] text-muted-foreground">{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <DialogFooter className="flex-row items-center justify-between sm:justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-[13px] text-muted-foreground cursor-pointer">
              <Checkbox checked={dontShowAgain} onCheckedChange={(c) => setDontShowAgain(!!c)} />
              Ne plus afficher automatiquement
            </label>
            <button type="button" onClick={handleCloseTipsModal} className={recBtn("ink", "sm")} style={recBtnStyle("ink")}>C&apos;est noté</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
