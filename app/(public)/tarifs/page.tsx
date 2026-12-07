"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Minus, ArrowUpRight, Phone, Plus } from "lucide-react";
import { PageHero, PillLink, SkyCTA, SectionHeading, Eyebrow, reveal } from "@/components/public/ui";

import { PLAN_LIST } from "@/lib/plans";
import { CVTHEQUE_PLAN_LIST, CONTACT_PACKS } from "@/lib/cvtheque-plans";
import { PaymentButton } from "@/components/shared/PaymentButton";
import type { PlanId } from "@/lib/plans";
import type { CVthequePlanId } from "@/lib/cvtheque-plans";

// ── Types & données ───────────────────────────────────────────────────────────

type Tab = "ats" | "cvtheque" | "recrutement" | "publicite";

const TABS: { id: Tab; n: string; label: string; pitch: string; from: string; billing: string }[] = [
  { id: "ats", n: "01", label: "Logiciel ATS", pitch: "Publiez, triez et recrutez en équipe.", from: "Gratuit", billing: "puis dès 15 000 FCFA / mois" },
  { id: "cvtheque", n: "02", label: "CVthèque", pitch: "Cherchez vous-même dans la base de talents.", from: "10 000", billing: "FCFA / mois" },
  { id: "recrutement", n: "03", label: "Recrutement à succès", pitch: "Notre équipe recrute, vous payez à la signature.", from: "150 000", billing: "FCFA par recrutement" },
  { id: "publicite", n: "04", label: "Publicité RH", pitch: "Mettez votre marque devant les candidats.", from: "10 000", billing: "FCFA" },
];

const RECRUTEMENT_NIVEAUX = [
  { niveau: "Niveau 1", titre: "Employés", exemples: ["Commercial", "Assistant", "Caissier"], prix: "150 000" },
  { niveau: "Niveau 2", titre: "Cadres intermédiaires", exemples: ["RH", "Comptable", "Chef de projet"], prix: "400 000", popular: true },
  { niveau: "Niveau 3", titre: "Cadres supérieurs", exemples: ["DAF", "DRH", "Directeur commercial"], prix: "1 000 000" },
  { niveau: "Executive", titre: "Dirigeants", exemples: ["DG", "CEO", "Country Manager"], prix: "3 000 000", plus: true },
];

const ETAPES = [
  { titre: "Vous décrivez le besoin", desc: "Le poste, le profil, le salaire, vos délais." },
  { titre: "Nous cherchons et présélectionnons", desc: "Vous ne rencontrez que les candidats qualifiés." },
  { titre: "Vous payez à la signature", desc: "Rien n'est dû tant que le candidat n'a pas signé." },
];

const PUBLICITE_PRODUITS = [
  { titre: "Offre sponsorisée", description: "Votre offre mise en avant pendant 30 jours", prix: 10000, unite: "par offre" },
  { titre: "Entreprise à la une", description: "Votre entreprise présentée en page d'accueil", prix: 25000, unite: "par semaine" },
  { titre: "Bannière page d'accueil", description: "Votre bannière visible par tous les visiteurs", prix: 50000, unite: "par mois" },
  { titre: "Newsletter RH", description: "Votre message envoyé à notre base de candidats", prix: 50000, unite: "par envoi" },
  { titre: "Article sponsorisé", description: "Un article de fond sur votre entreprise ou votre secteur", prix: 75000, unite: "par article" },
];

const FAQS = [
  {
    q: "Comment puis-je payer ?",
    r: "Par Mobile Money (Orange Money, Wave, MTN MoMo), par carte bancaire ou par virement, via notre partenaire de paiement GeniusPay.",
  },
  {
    q: "Le plan Découverte est-il vraiment gratuit ?",
    r: "Oui, sans limite de durée et sans carte bancaire : 2 offres actives et 1 utilisateur. Vous passez à un plan payant uniquement si vous avez besoin de plus.",
  },
  {
    q: "Puis-je changer de plan ou arrêter ?",
    r: "Oui, à tout moment depuis votre espace recruteur, sans engagement ni pénalité. En cas d'arrêt, l'accès reste actif jusqu'à la fin de la période payée.",
  },
  {
    q: "Quand dois-je payer un recrutement à succès ?",
    r: "Uniquement après la signature du contrat par le candidat retenu. Le tarif dépend du niveau du poste : de 150 000 FCFA pour un employé à partir de 3 000 000 FCFA pour un dirigeant.",
  },
  {
    q: "Les prix sont-ils en FCFA ?",
    r: "Oui, tous nos tarifs sont en francs CFA (XOF). Pas de conversion, pas de frais de change.",
  },
];

const fmt = (n: number) => n.toLocaleString("fr-FR");

// ── Boutons ───────────────────────────────────────────────────────────────────

const btn =
  "w-full h-11 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium flex items-center justify-center gap-2 transition-[filter,transform] hover:brightness-95 hover:-translate-y-0.5 disabled:opacity-60";
const btnLime = { background: "var(--y-lime)", color: "var(--y-lime-ink)" };
const btnSoft = { background: "var(--y-bg-soft)", color: "var(--y-ink)" };

function CVthequePaymentButton({
  planId,
  children,
  className,
  style,
}: {
  planId: CVthequePlanId;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/payment/cvtheque/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (!data.success || !data.checkout_url) {
        alert(data.error || "Erreur lors de l'initialisation du paiement");
        return;
      }
      if (data.reference) sessionStorage.setItem("geniuspay_ref", data.reference);
      window.location.href = data.checkout_url;
    } catch {
      alert("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={handleClick} disabled={loading} className={className} style={style}>
      {loading ? "Redirection..." : children}
    </button>
  );
}

// ── Carte de plan (ATS & CVthèque) ────────────────────────────────────────────

function PlanCard({
  name,
  description,
  price,
  period,
  features,
  popular,
  children,
}: {
  name: string;
  description: string;
  price: number;
  period: string | null;
  features: string[];
  popular?: boolean;
  children: React.ReactNode;
}) {
  const ink = popular ? "#fff" : "var(--y-ink)";
  const sub = popular ? "rgba(255,255,255,0.65)" : "var(--y-ink-3)";
  return (
    <div
      className="relative flex flex-col h-full rounded-3xl p-7"
      style={{ background: popular ? "var(--y-bg-ink)" : "var(--y-bg-pure)", boxShadow: popular ? "var(--y-shadow-lg)" : "inset 0 0 0 1px var(--y-line)" }}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xl font-medium tracking-[-0.03em]" style={{ color: ink }}>{name}</h3>
        {popular && (
          <span className="text-[10px] font-mono uppercase tracking-[0.1em] font-medium px-2.5 py-1 rounded-full" style={btnLime}>
            Populaire
          </span>
        )}
      </div>
      <p className="mt-1.5 text-sm min-h-[40px]" style={{ color: sub }}>{description}</p>
      <div className="mt-6 flex items-baseline gap-1.5">
        <span className="text-4xl font-medium tracking-[-0.045em]" style={{ color: ink }}>{price === 0 ? "Gratuit" : fmt(price)}</span>
        {price > 0 && <span className="text-sm" style={{ color: sub }}>FCFA / {period}</span>}
      </div>
      <ul className="mt-6 pt-6 flex flex-col gap-3 flex-1" style={{ borderTop: `1px solid ${popular ? "rgba(255,255,255,0.12)" : "var(--y-line)"}` }}>
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <span
              className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: popular ? "var(--y-lime)" : "var(--y-primary-50)", color: popular ? "var(--y-lime-ink)" : "var(--y-primary-700)" }}
            >
              <Check size={10} strokeWidth={3} />
            </span>
            <span className="text-[13px]" style={{ color: popular ? "rgba(255,255,255,0.85)" : "var(--y-ink-2)" }}>{f}</span>
          </li>
        ))}
      </ul>
      <div className="mt-8">{children}</div>
    </div>
  );
}

// ── Contenu de chaque offre ───────────────────────────────────────────────────

function AtsPanel() {
  const rows: { label: string; values: (string | boolean)[] }[] = [
    { label: "Offres actives", values: PLAN_LIST.map((p) => (p.limits.maxOffresActives === null ? "Illimitées" : String(p.limits.maxOffresActives))) },
    { label: "Utilisateurs", values: PLAN_LIST.map((p) => (p.limits.maxUtilisateurs === null ? "Illimités" : String(p.limits.maxUtilisateurs))) },
    { label: "Kanban & ATS complet", values: [false, true, true, true] },
    { label: "Accès CVthèque", values: [false, true, true, true] },
    { label: "Reporting avancé", values: [false, false, true, true] },
    { label: "Multi-filiales & API", values: [false, false, false, true] },
  ];
  const FIT = [
    { who: "Vous recrutez quelques fois par an", plan: "Découverte" },
    { who: "PME, cabinet RH ou startup", plan: "PME" },
    { who: "Entreprise de 50 à 500 salariés", plan: "Business" },
    { who: "Banque, télécom, industrie, administration", plan: "Corporate" },
  ];

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {PLAN_LIST.map((plan) => (
          <PlanCard key={plan.id} name={plan.name} description={plan.description} price={plan.price} period={plan.period} features={plan.features} popular={plan.popular}>
            {plan.id === "decouverte" ? (
              <Link href="/auth/recruteur/register" className={btn} style={btnSoft}>Commencer gratuitement</Link>
            ) : (
              <PaymentButton planId={plan.id as Exclude<PlanId, "decouverte">} className={btn} style={plan.popular ? btnLime : btnSoft}>
                S&apos;abonner
              </PaymentButton>
            )}
          </PlanCard>
        ))}
      </div>

      <div className="mt-16 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 items-start">
        {/* Comparatif */}
        <div className="rounded-3xl p-2 overflow-x-auto" style={{ background: "var(--y-bg-soft)" }}>
          <table className="w-full min-w-[560px] text-sm border-separate" style={{ borderSpacing: "0 6px" }}>
            <thead>
              <tr>
                <th className="text-left px-4 pt-3 pb-1 font-mono text-[11px] uppercase tracking-[0.12em] font-normal" style={{ color: "var(--y-ink-3)" }}>Comparer</th>
                {PLAN_LIST.map((p) => (
                  <th key={p.id} className="px-3 pt-3 pb-1 text-[13px] font-medium" style={{ color: "var(--y-ink)" }}>
                    {p.popular ? (
                      <span className="inline-flex px-2.5 py-1 rounded-full" style={{ background: "var(--y-bg-ink)", color: "#fff" }}>{p.name}</span>
                    ) : (
                      p.name
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <td className="px-4 py-3.5 rounded-l-2xl" style={{ color: "var(--y-ink-2)", background: "var(--y-bg-pure)" }}>{r.label}</td>
                  {r.values.map((v, i) => (
                    <td key={i} className={`px-3 py-3.5 text-center ${i === r.values.length - 1 ? "rounded-r-2xl" : ""}`} style={{ background: "var(--y-bg-pure)" }}>
                      {typeof v === "string" ? (
                        <span className="font-medium" style={{ color: "var(--y-ink)" }}>{v}</span>
                      ) : v ? (
                        <span className="inline-flex w-5 h-5 rounded-full items-center justify-center" style={btnLime}>
                          <Check size={11} strokeWidth={3} />
                        </span>
                      ) : (
                        <Minus size={14} className="inline" style={{ color: "var(--y-ink-4)" }} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quel plan pour vous */}
        <div className="rounded-3xl p-6 md:p-7" style={{ background: "var(--y-bg-ink)" }}>
          <Eyebrow light>Quel plan pour vous ?</Eyebrow>
          <ul className="mt-5 flex flex-col">
            {FIT.map((f, i) => (
              <li key={f.plan} className="flex items-center justify-between gap-4 py-3.5" style={{ borderTop: i ? "1px solid rgba(255,255,255,0.1)" : "none" }}>
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.75)" }}>{f.who}</span>
                <span className="text-[11px] font-mono uppercase tracking-[0.08em] px-2.5 py-1 rounded-full shrink-0" style={btnLime}>{f.plan}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

function CvthequePanel() {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto items-stretch">
        {CVTHEQUE_PLAN_LIST.map((plan) => (
          <PlanCard key={plan.id} name={plan.name} description={plan.description} price={plan.price} period={plan.period} features={plan.features} popular={plan.popular}>
            <CVthequePaymentButton planId={plan.id as CVthequePlanId} className={btn} style={plan.popular ? btnLime : btnSoft}>
              S&apos;abonner
            </CVthequePaymentButton>
          </PlanCard>
        ))}
      </div>

      {/* Packs de contacts */}
      <div className="mt-16 max-w-5xl mx-auto rounded-[32px] p-6 md:p-10" style={{ background: "var(--y-bg-soft)" }}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <Eyebrow>Déblocage des coordonnées</Eyebrow>
            <h3 className="mt-3 text-2xl md:text-3xl font-medium tracking-[-0.04em]" style={{ color: "var(--y-ink)" }}>
              Plus vous en prenez, <span style={{ color: "var(--y-ink-4)" }}>moins le contact coûte</span>
            </h3>
          </div>
          <p className="text-sm max-w-xs" style={{ color: "var(--y-ink-3)" }}>
            Le téléphone et l&apos;email d&apos;un candidat s&apos;affichent dès que vous débloquez son profil.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {CONTACT_PACKS.map((pack, i) => {
            const unit = Math.round(pack.price / pack.quantity);
            const best = i === CONTACT_PACKS.length - 1;
            return (
              <div key={pack.id} className="rounded-3xl p-6 flex flex-col" style={{ background: best ? "var(--y-lime)" : "var(--y-bg-pure)" }}>
                <div className="text-sm" style={{ color: best ? "var(--y-lime-ink)" : "var(--y-ink-2)" }}>{pack.label}</div>
                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>{fmt(unit)}</span>
                  <span className="text-sm" style={{ color: best ? "var(--y-lime-ink)" : "var(--y-ink-3)" }}>FCFA / contact</span>
                </div>
                <div className="mt-2 text-[13px]" style={{ color: best ? "rgba(19,17,28,0.7)" : "var(--y-ink-3)" }}>
                  {pack.quantity > 1 ? `${fmt(pack.price)} FCFA les ${pack.quantity}` : "À l'unité, sans engagement"}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

function RecrutementPanel() {
  return (
    <div className="max-w-5xl mx-auto">
      {/* Échelle des niveaux */}
      <div className="flex flex-col gap-3">
        {RECRUTEMENT_NIVEAUX.map((n, i) => {
          const dark = n.popular;
          return (
            <motion.div
              key={n.niveau}
              {...reveal(i * 0.05)}
              className="rounded-3xl p-5 md:p-6 grid grid-cols-1 md:grid-cols-[150px_1fr_auto] gap-4 md:gap-8 items-center"
              style={{ background: dark ? "var(--y-bg-ink)" : "var(--y-bg-pure)", boxShadow: dark ? "var(--y-shadow-lg)" : "inset 0 0 0 1px var(--y-line)" }}
            >
              <div className="flex md:flex-col items-center md:items-start gap-2">
                <span className="text-[11px] font-mono uppercase tracking-[0.1em]" style={{ color: dark ? "var(--y-lime)" : "var(--y-primary-700)" }}>{n.niveau}</span>
                {n.popular && <span className="text-[10px] font-mono uppercase tracking-[0.1em] px-2 py-0.5 rounded-full" style={btnLime}>Le plus demandé</span>}
              </div>
              <div>
                <div className="text-xl font-medium tracking-[-0.03em]" style={{ color: dark ? "#fff" : "var(--y-ink)" }}>{n.titre}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {n.exemples.map((e) => (
                    <span key={e} className="text-[12px] px-2.5 py-1 rounded-full" style={{ background: dark ? "rgba(255,255,255,0.1)" : "var(--y-bg-soft)", color: dark ? "rgba(255,255,255,0.8)" : "var(--y-ink-2)" }}>
                      {e}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between md:justify-end gap-5">
                <div className="md:text-right">
                  <div className="text-2xl md:text-3xl font-medium tracking-[-0.04em] whitespace-nowrap" style={{ color: dark ? "#fff" : "var(--y-ink)" }}>
                    {n.plus && <span className="text-base align-top mr-1" style={{ color: dark ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>dès</span>}
                    {n.prix}
                  </div>
                  <div className="text-[12px]" style={{ color: dark ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>FCFA · à la signature</div>
                </div>
                <Link
                  href="/contact"
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-transform hover:rotate-45"
                  style={dark ? btnLime : { background: "var(--y-bg-ink)", color: "#fff" }}
                  aria-label={`Soumettre un besoin — ${n.titre}`}
                >
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Fonctionnement */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-3">
        {ETAPES.map((e, i) => (
          <div key={e.titre} className="rounded-3xl p-6" style={{ background: "var(--y-bg-soft)" }}>
            <div className="text-5xl font-medium tracking-[-0.06em]" style={{ color: "var(--y-primary)" }}>0{i + 1}</div>
            <div className="mt-6 text-lg font-medium tracking-[-0.025em]" style={{ color: "var(--y-ink)" }}>{e.titre}</div>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--y-ink-3)" }}>{e.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <PillLink href="/contact" variant="lime">Soumettre un besoin</PillLink>
      </div>
    </div>
  );
}

function PublicitePanel() {
  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 items-start">
      {/* Tarif à la ligne */}
      <div className="rounded-[32px] px-6 md:px-8 py-4" style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}>
        {PUBLICITE_PRODUITS.map((p, i) => (
          <Link
            key={p.titre}
            href="/contact"
            className="group flex items-center gap-4 py-5"
            style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}
          >
            <div className="flex-1 min-w-0">
              <div className="text-[17px] font-medium tracking-[-0.025em]" style={{ color: "var(--y-ink)" }}>{p.titre}</div>
              <div className="text-sm mt-0.5" style={{ color: "var(--y-ink-3)" }}>{p.description}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xl font-medium tracking-[-0.02em] whitespace-nowrap" style={{ color: "var(--y-ink)" }}>
                {fmt(p.prix)} <span className="text-sm font-normal" style={{ color: "var(--y-ink-3)" }}>FCFA</span>
              </div>
              <div className="text-[12px]" style={{ color: "var(--y-ink-3)" }}>{p.unite}</div>
            </div>
            <span className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center shrink-0 transition-colors group-hover:bg-[var(--y-lime)] group-hover:text-[var(--y-lime-ink)]" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}>
              <Plus size={15} />
            </span>
          </Link>
        ))}
      </div>

      {/* Devis */}
      <div className="rounded-[32px] p-7" style={{ background: "var(--y-bg-ink)" }}>
        <Eyebrow light>Sur mesure</Eyebrow>
        <h3 className="mt-4 text-2xl font-medium tracking-[-0.04em]" style={{ color: "#fff" }}>
          Une campagne complète ?
        </h3>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
          Pack annuel, plusieurs formats combinés, tarifs partenaires : on construit le devis avec vous.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <PillLink href="/contact" variant="lime" className="justify-between">Demander un devis</PillLink>
          <a href="tel:+2250544659490" className="h-11 px-5 rounded-full text-sm flex items-center gap-2" style={{ background: "rgba(255,255,255,0.1)", color: "#fff" }}>
            <Phone size={15} /> +225 05 44 65 94 90
          </a>
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function TarifsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("ats");

  // Ouvre directement l'offre demandée via /tarifs?tab=… (liens depuis la landing)
  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab && TABS.some((t) => t.id === tab)) setActiveTab(tab as Tab);
  }, []);

  const select = (id: Tab) => {
    setActiveTab(id);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", id);
    window.history.replaceState(null, "", url.toString());
  };

  return (
    <div style={{ background: "var(--y-bg)" }}>
      {/* ── Héros ── */}
      <PageHero
        eyebrow="Tarifs"
        title="Payez ce que vous utilisez,"
        muted="en FCFA, par Mobile Money."
        description="Un logiciel gratuit pour commencer, et trois services en plus quand vous en avez besoin. Sans engagement."
        compact
      >
        <div className="flex flex-wrap justify-center gap-2">
          {["Plan gratuit sans limite de durée", "Orange Money · Wave · MTN MoMo", "Sans engagement"].map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12.5px]" style={{ background: "rgba(20,10,60,0.32)", color: "#fff", backdropFilter: "blur(8px)" }}>
              <Check size={12} style={{ color: "var(--y-lime)" }} /> {t}
            </span>
          ))}
        </div>
      </PageHero>

      {/* ── Choix de l'offre ── */}
      <section className="mt-12 md:mt-16 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3" role="tablist" aria-label="Type d'offre">
            {TABS.map((t) => {
              const active = t.id === activeTab;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => select(t.id)}
                  className="text-left rounded-3xl p-4 md:p-5 flex flex-col min-h-[150px] md:min-h-[170px] transition-colors"
                  style={{ background: active ? "var(--y-bg-ink)" : "var(--y-bg-soft)" }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono" style={{ color: active ? "var(--y-lime)" : "var(--y-ink-3)" }}>{t.n}</span>
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: active ? "var(--y-lime)" : "transparent", boxShadow: active ? "none" : "inset 0 0 0 1.5px var(--y-line-2)" }}
                    >
                      {active && <Check size={11} strokeWidth={3} style={{ color: "var(--y-lime-ink)" }} />}
                    </span>
                  </div>
                  <div className="mt-3 text-[15px] md:text-lg font-medium tracking-[-0.025em]" style={{ color: active ? "#fff" : "var(--y-ink)" }}>{t.label}</div>
                  <div className="hidden md:block mt-1 text-[13px] leading-snug" style={{ color: active ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>{t.pitch}</div>
                  <div className="mt-auto pt-3 flex items-baseline gap-1 flex-wrap">
                    {t.from !== "Gratuit" && <span className="text-[11px]" style={{ color: active ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>dès</span>}
                    <span className="text-lg md:text-xl font-medium tracking-[-0.04em]" style={{ color: active ? "#fff" : "var(--y-ink)" }}>{t.from}</span>
                    <span className="text-[11px]" style={{ color: active ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>{t.billing}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-10 md:mt-14">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {activeTab === "ats" && <AtsPanel />}
                {activeTab === "cvtheque" && <CvthequePanel />}
                {activeTab === "recrutement" && <RecrutementPanel />}
                {activeTab === "publicite" && <PublicitePanel />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-start">
          <SectionHeading
            eyebrow="Questions fréquentes"
            title="Paiement, engagement,"
            muted="facturation"
            description="Une autre question ? Notre équipe à Abidjan vous répond sous 24 h."
          />
          <div className="flex flex-col">
            {FAQS.map((faq, i) => (
              <details key={faq.q} className="group" style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }} open={i === 0}>
                <summary className="cursor-pointer list-none py-5 flex items-center justify-between gap-4 text-[17px] font-medium tracking-[-0.02em]" style={{ color: "var(--y-ink)" }}>
                  {faq.q}
                  <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform group-open:rotate-45" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}>
                    <Plus size={15} />
                  </span>
                </summary>
                <p className="pb-5 -mt-1 text-[15px] leading-relaxed max-w-xl" style={{ color: "var(--y-ink-2)" }}>{faq.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA final ── */}
      <SkyCTA
        className="mt-24 md:mt-32"
        eyebrow="Sans carte bancaire"
        title="Commencez gratuitement,"
        muted="évoluez ensuite"
        description="Le plan Découverte reste gratuit, sans limite de durée."
      >
        <PillLink href="/auth/recruteur/register" variant="lime">Créer mon compte recruteur</PillLink>
        <PillLink href="/contact" variant="glass">Parler à l&apos;équipe</PillLink>
      </SkyCTA>
    </div>
  );
}
