"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Phone, MapPin, Send, Check, AlertCircle, Plus, ArrowUpRight } from "lucide-react";
import { PageHero, SectionHeading, Eyebrow, PillLink } from "@/components/public/ui";

/* ───────────────────────────── Données ───────────────────────────── */

// Les valeurs correspondent à l'énumération acceptée par /api/contact.
const SUJETS = [
  {
    id: "sales",
    label: "Question commerciale",
    hint: "Tarifs, abonnement, démonstration",
    placeholder: "Ex. : nous sommes une PME de 40 personnes à Abidjan et recrutons une dizaine de profils par an. Quel plan nous conseillez-vous ?",
  },
  {
    id: "support",
    label: "Support technique",
    hint: "Un souci avec votre compte ou la plateforme",
    placeholder: "Ex. : je n'arrive pas à publier mon offre, le bouton « Publier » ne répond pas. Mon compte : …",
  },
  {
    id: "partnership",
    label: "Partenariat",
    hint: "École, cabinet RH, média, association",
    placeholder: "Ex. : nous sommes une école de commerce et souhaitons proposer Ylsix à nos étudiants en fin de cycle.",
  },
  {
    id: "other",
    label: "Autre chose",
    hint: "Une idée, une remarque, une question",
    placeholder: "Dites-nous tout…",
  },
] as const;

type SujetId = (typeof SUJETS)[number]["id"];

// Horaires d'ouverture (heure d'Abidjan, GMT). Index 0 = dimanche.
const HORAIRES: { jours: string; heures: string; ouvert: [number, number] | null; days: number[] }[] = [
  { jours: "Lundi – vendredi", heures: "9 h – 18 h", ouvert: [9, 18], days: [1, 2, 3, 4, 5] },
  { jours: "Samedi", heures: "10 h – 16 h", ouvert: [10, 16], days: [6] },
  { jours: "Dimanche", heures: "Fermé", ouvert: null, days: [0] },
];

const FAQS = [
  {
    q: "Je suis candidat : comment postuler ?",
    r: "Créez votre compte candidat, déposez votre CV une fois, puis postulez en un clic depuis chaque offre. Vous suivez ensuite l'avancement de vos candidatures depuis votre espace.",
  },
  {
    q: "Comment publier une offre d'emploi ?",
    r: "Créez un compte recruteur, complétez le profil de votre entreprise, puis cliquez sur « Nouvelle offre ». Elle est en ligne dès que vous la publiez.",
  },
  {
    q: "Combien coûte la publication d'une offre ?",
    r: "Rien avec le plan Découverte : jusqu'à 2 offres actives, gratuitement et sans limite de durée. Les plans payants commencent à 15 000 FCFA par mois.",
  },
  {
    q: "Où voir les candidatures reçues ?",
    r: "Dans votre espace recruteur, sur la page Candidatures ou directement dans le kanban de l'offre. Chaque candidat a sa fiche avec son CV et son score de matching.",
  },
  {
    q: "Puis-je modifier une offre après publication ?",
    r: "Oui, à tout moment depuis votre espace recruteur. Les modifications sont visibles immédiatement.",
  },
];

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  subject: "" as SujetId | "",
  message: "",
  website: "", // honeypot
};

const fieldCls =
  "w-full h-12 px-4 rounded-2xl text-[15px] outline-none transition-shadow focus:shadow-[inset_0_0_0_1.5px_var(--y-ink)]";
const fieldStyle = { background: "var(--y-bg-soft)", color: "var(--y-ink)" };

/* ─────────────────────── Statut d'ouverture en direct ─────────────────────── */

function useOpenStatus() {
  const [status, setStatus] = useState<{ open: boolean; label: string } | null>(null);

  useEffect(() => {
    const compute = () => {
      // Abidjan est à GMT toute l'année : on lit l'heure locale d'Abidjan.
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Abidjan",
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hour12: false,
      }).formatToParts(new Date());
      const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.find((p) => p.type === "weekday")?.value ?? "");
      const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
      const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
      const now = h + m / 60;
      const today = HORAIRES.find((x) => x.days.includes(wd));
      if (today?.ouvert && now >= today.ouvert[0] && now < today.ouvert[1]) {
        setStatus({ open: true, label: `Ouvert · jusqu'à ${today.ouvert[1]} h (heure d'Abidjan)` });
      } else {
        setStatus({ open: false, label: "Fermé pour le moment · on vous répond dès la réouverture" });
      }
    };
    compute();
    const t = setInterval(compute, 60_000);
    return () => clearInterval(t);
  }, []);

  return status;
}

/* ───────────────────────────────── Page ───────────────────────────────── */

export default function ContactPage() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const status = useOpenStatus();

  const sujet = SUJETS.find((s) => s.id === formData.subject);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subject) {
      setError("Choisissez le sujet de votre message.");
      return;
    }
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setError(data.error ?? "L'envoi a échoué. Réessayez ou écrivez-nous à contact@ylsix.com.");
        return;
      }

      setSubmitted(true);
      setFormData(INITIAL_FORM);
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div style={{ background: "var(--y-bg)" }}>
      {/* ── Héros ── */}
      <PageHero
        eyebrow="Contact"
        title="Parlons de votre recrutement,"
        muted="on répond sous 24 h."
        description="Une question sur la plateforme, un besoin d'aide ou une idée de partenariat : notre équipe à Abidjan lit chaque message."
        compact
      />

      {/* ── Formulaire + coordonnées ── */}
      <section className="mt-12 md:mt-16 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-4 items-start">
          {/* Formulaire */}
          <div className="rounded-[32px] p-6 md:p-10" style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}>
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-3xl p-8 md:p-12 text-center"
                  style={{ background: "var(--y-lime)" }}
                >
                  <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "var(--y-lime-ink)", color: "var(--y-lime)" }}>
                    <Check size={26} strokeWidth={3} />
                  </div>
                  <h2 className="text-3xl font-medium tracking-[-0.04em]" style={{ color: "var(--y-lime-ink)" }}>Message envoyé</h2>
                  <p className="mt-3 text-[15px] max-w-sm mx-auto" style={{ color: "rgba(19,17,28,0.75)" }}>
                    Merci ! Nous l&apos;avons bien reçu et vous répondons par email sous 24 heures ouvrées.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-7 h-11 px-5 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium"
                    style={{ background: "var(--y-lime-ink)", color: "#fff" }}
                  >
                    Envoyer un autre message
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={handleSubmit} initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-8">
                  {/* 1. Sujet */}
                  <fieldset>
                    <legend className="flex items-baseline gap-3 mb-4">
                      <span className="text-[12px] font-mono" style={{ color: "var(--y-primary-700)" }}>01</span>
                      <span className="text-xl md:text-2xl font-medium tracking-[-0.035em]" style={{ color: "var(--y-ink)" }}>De quoi voulez-vous parler ?</span>
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {SUJETS.map((s) => {
                        const active = formData.subject === s.id;
                        return (
                          <button
                            type="button"
                            key={s.id}
                            onClick={() => {
                              setFormData({ ...formData, subject: s.id });
                              setError(null);
                            }}
                            aria-pressed={active}
                            className="text-left rounded-2xl p-4 flex items-start gap-3 transition-colors"
                            style={{ background: active ? "var(--y-bg-ink)" : "var(--y-bg-soft)" }}
                          >
                            <span
                              className="mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                              style={{ background: active ? "var(--y-lime)" : "transparent", boxShadow: active ? "none" : "inset 0 0 0 1.5px var(--y-line-2)" }}
                            >
                              {active && <Check size={11} strokeWidth={3} style={{ color: "var(--y-lime-ink)" }} />}
                            </span>
                            <span>
                              <span className="block text-[15px] font-medium tracking-[-0.015em]" style={{ color: active ? "#fff" : "var(--y-ink)" }}>{s.label}</span>
                              <span className="block mt-0.5 text-[13px]" style={{ color: active ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>{s.hint}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* 2. Coordonnées */}
                  <fieldset>
                    <legend className="flex items-baseline gap-3 mb-4">
                      <span className="text-[12px] font-mono" style={{ color: "var(--y-primary-700)" }}>02</span>
                      <span className="text-xl md:text-2xl font-medium tracking-[-0.035em]" style={{ color: "var(--y-ink)" }}>Comment vous joindre ?</span>
                    </legend>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <label className="md:col-span-2 block">
                        <span className="block text-[13px] mb-1.5" style={{ color: "var(--y-ink-2)" }}>Nom complet *</span>
                        <input type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="Awa Koné" autoComplete="name" className={fieldCls} style={fieldStyle} />
                      </label>
                      <label className="block">
                        <span className="block text-[13px] mb-1.5" style={{ color: "var(--y-ink-2)" }}>Email *</span>
                        <input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="awa@entreprise.ci" autoComplete="email" className={fieldCls} style={fieldStyle} />
                      </label>
                      <label className="block">
                        <span className="block text-[13px] mb-1.5" style={{ color: "var(--y-ink-2)" }}>Téléphone <span style={{ color: "var(--y-ink-4)" }}>(facultatif)</span></span>
                        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="+225 07 00 00 00 00" autoComplete="tel" className={fieldCls} style={fieldStyle} />
                      </label>
                    </div>
                  </fieldset>

                  {/* 3. Message */}
                  <fieldset>
                    <legend className="flex items-baseline gap-3 mb-4">
                      <span className="text-[12px] font-mono" style={{ color: "var(--y-primary-700)" }}>03</span>
                      <span className="text-xl md:text-2xl font-medium tracking-[-0.035em]" style={{ color: "var(--y-ink)" }}>Votre message</span>
                    </legend>
                    <textarea
                      name="message"
                      required
                      minLength={10}
                      value={formData.message}
                      onChange={handleChange}
                      rows={6}
                      aria-label="Votre message"
                      placeholder={sujet?.placeholder ?? "Choisissez d'abord un sujet, puis décrivez votre demande…"}
                      className="w-full p-4 rounded-2xl text-[15px] leading-relaxed outline-none resize-none transition-shadow focus:shadow-[inset_0_0_0_1.5px_var(--y-ink)]"
                      style={fieldStyle}
                    />
                  </fieldset>

                  {/* Honeypot anti-bot — masqué aux utilisateurs et aux lecteurs d'écran */}
                  <input type="text" name="website" value={formData.website} onChange={handleChange} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

                  {error && (
                    <div role="alert" className="flex items-start gap-3 rounded-2xl p-4" style={{ background: "rgba(220,38,38,0.07)", boxShadow: "inset 0 0 0 1px rgba(220,38,38,0.2)" }}>
                      <AlertCircle size={18} className="shrink-0 mt-0.5" style={{ color: "#dc2626" }} />
                      <span className="text-sm" style={{ color: "var(--y-ink-2)" }}>{error}</span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2" style={{ borderTop: "1px solid var(--y-line)" }}>
                    <p className="text-[13px] pt-4 sm:pt-0 sm:mt-4 max-w-xs" style={{ color: "var(--y-ink-3)" }}>
                      Vos données servent uniquement à traiter votre demande.
                    </p>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group sm:mt-4 h-12 pl-6 pr-1.5 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium flex items-center justify-between sm:justify-center gap-3 transition-[filter,transform] hover:brightness-95 hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
                      style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
                    >
                      {isSubmitting ? "Envoi en cours…" : "Envoyer le message"}
                      <span className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "var(--y-lime-ink)", color: "#fff" }}>
                        {isSubmitting ? (
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Send size={14} />
                        )}
                      </span>
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Coordonnées directes */}
          <aside className="lg:sticky lg:top-28 flex flex-col gap-4">
            <div className="rounded-[32px] p-6 md:p-8" style={{ background: "var(--y-bg-ink)" }}>
              <Eyebrow light>Joignez-nous directement</Eyebrow>

              {/* Statut d'ouverture */}
              <div className="mt-5 flex items-center gap-2.5 min-h-[20px]">
                {status && (
                  <>
                    <span className="relative flex w-2.5 h-2.5">
                      {status.open && <span className="absolute inset-0 rounded-full animate-ping" style={{ background: "var(--y-lime)", opacity: 0.6 }} />}
                      <span className="relative w-2.5 h-2.5 rounded-full" style={{ background: status.open ? "var(--y-lime)" : "rgba(255,255,255,0.35)" }} />
                    </span>
                    <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.75)" }}>{status.label}</span>
                  </>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-2">
                {[
                  { icon: Phone, k: "Téléphone", v: "+225 05 44 65 94 90", href: "tel:+2250544659490" },
                  { icon: Mail, k: "Email", v: "contact@ylsix.com", href: "mailto:contact@ylsix.com" },
                  { icon: MapPin, k: "Bureaux", v: "Cocody-Abatta, Abidjan", href: "https://maps.google.com/?q=Cocody+Abatta+Abidjan" },
                ].map((c) => (
                  <a
                    key={c.k}
                    href={c.href}
                    target={c.href.startsWith("http") ? "_blank" : undefined}
                    rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group flex items-center gap-3 rounded-2xl p-3.5 transition-colors hover:bg-white/10"
                    style={{ background: "rgba(255,255,255,0.06)" }}
                  >
                    <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "rgba(217,255,91,0.12)", color: "var(--y-lime)" }}>
                      <c.icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-mono uppercase tracking-[0.1em]" style={{ color: "rgba(255,255,255,0.5)" }}>{c.k}</span>
                      <span className="block text-[15px] truncate" style={{ color: "#fff" }}>{c.v}</span>
                    </span>
                    <ArrowUpRight size={15} className="shrink-0 transition-transform group-hover:rotate-45" style={{ color: "rgba(255,255,255,0.5)" }} />
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-[32px] p-6 md:p-8" style={{ background: "var(--y-bg-soft)" }}>
              <Eyebrow>Horaires · heure d&apos;Abidjan</Eyebrow>
              <div className="mt-4 flex flex-col">
                {HORAIRES.map((h, i) => (
                  <div key={h.jours} className="flex justify-between items-center py-3" style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}>
                    <span className="text-[15px]" style={{ color: "var(--y-ink-2)" }}>{h.jours}</span>
                    <span className="text-[15px] font-medium" style={{ color: h.ouvert ? "var(--y-ink)" : "var(--y-ink-4)" }}>{h.heures}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-start">
          <div>
            <SectionHeading
              eyebrow="Avant d'écrire"
              title="La réponse est"
              muted="peut-être déjà ici"
              description="Les questions qu'on nous pose le plus souvent, recruteurs comme candidats."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <PillLink href="/tarifs" variant="outline">Voir les tarifs</PillLink>
              <PillLink href="/ressources" variant="outline">Conseils candidats</PillLink>
            </div>
          </div>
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

      <div className="h-8 md:h-16" />
    </div>
  );
}
