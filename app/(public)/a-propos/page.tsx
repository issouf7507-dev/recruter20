"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ShieldCheck, HeartHandshake, MessagesSquare, MapPin, Mail, Phone, Clock } from "lucide-react";
import { PageHero, PillLink, SkyCTA, SectionHeading, Eyebrow, reveal } from "@/components/public/ui";

/*
 * Page « À propos ».
 * Volontairement sans statistiques de volume : on ne met en avant que des faits
 * vérifiables (lancement 2026, équipe à Abidjan, fonctionnalités en ligne).
 */

const CONSTAT = [
  { k: "Les CV arrivent de partout", d: "WhatsApp, email, papier, réseaux sociaux : impossible d'avoir une vue d'ensemble." },
  { k: "Le suivi se fait de mémoire", d: "Un tableur partagé, quand il existe, que personne ne tient vraiment à jour." },
  { k: "Les candidats restent sans nouvelles", d: "Ils postulent, puis n'entendent plus jamais parler de leur candidature." },
];

const ENGAGEMENTS = [
  {
    icon: ShieldCheck,
    title: "Vos données restent les vôtres",
    desc: "Les CV et coordonnées des candidats ne sont jamais revendus. Seuls les recruteurs autorisés y accèdent.",
  },
  {
    icon: HeartHandshake,
    title: "Un accès équitable",
    desc: "Un plan gratuit sans limite de durée : la taille d'une entreprise ne doit pas décider de sa capacité à bien recruter.",
  },
  {
    icon: MessagesSquare,
    title: "On écoute avant de construire",
    desc: "Nos priorités viennent des retours de nos utilisateurs, recruteurs comme candidats. Écrivez-nous : on lit tout.",
  },
];

const PARCOURS = [
  {
    when: "2026",
    title: "Lancement depuis Abidjan",
    text: "Ylsix ouvre ses portes avec un objectif simple : donner aux recruteurs d'Afrique francophone un outil à leur mesure, payable en FCFA.",
    state: "done" as const,
  },
  {
    when: "Déjà en ligne",
    title: "Recruter de A à Z sur une seule plateforme",
    text: "Offres et partage LinkedIn, kanban d'équipe, score de matching et analyse IA, messagerie, entretiens avec rappel, CVthèque, statistiques. Côté candidat : profil, suivi des candidatures, alertes et recommandations hebdomadaires.",
    state: "done" as const,
  },
  {
    when: "En cours",
    title: "Être prévenu au bon moment",
    text: "Des notifications plus riches pour que candidats et recruteurs ne ratent rien : nouvelle candidature, changement de statut, entretien à venir.",
    state: "now" as const,
  },
  {
    when: "Ensuite",
    title: "Des partenariats locaux",
    text: "Écoles, universités et cabinets RH, pour rapprocher les jeunes diplômés des entreprises qui recrutent.",
    state: "next" as const,
  },
];

const OFFRES = [
  { title: "Logiciel ATS", desc: "Publiez, triez et recrutez en équipe.", price: "Gratuit, puis dès 15 000 FCFA / mois", href: "/fonctionnalites" },
  { title: "CVthèque", desc: "Cherchez vous-même dans la base de talents.", price: "Dès 10 000 FCFA / mois", href: "/tarifs?tab=cvtheque" },
  { title: "Recrutement à succès", desc: "Notre équipe recrute pour vous.", price: "Payé à la signature, dès 150 000 FCFA", href: "/tarifs?tab=recrutement" },
  { title: "Publicité RH", desc: "Votre marque devant les candidats.", price: "Dès 10 000 FCFA", href: "/tarifs?tab=publicite" },
];

const CONTACT = [
  { icon: MapPin, k: "Adresse", v: "Cocody-Abatta, Abidjan — Côte d'Ivoire", href: "https://maps.google.com/?q=Cocody+Abatta+Abidjan" },
  { icon: Mail, k: "Email", v: "contact@ylsix.com", href: "mailto:contact@ylsix.com" },
  { icon: Phone, k: "Téléphone", v: "+225 05 44 65 94 90", href: "tel:+2250544659490" },
  { icon: Clock, k: "Horaires", v: "Lun – ven 9 h – 18 h · sam 10 h – 16 h" },
];

export default function AProposPage() {
  return (
    <div style={{ background: "var(--y-bg)" }}>
      {/* ── Héros ── */}
      <PageHero
        eyebrow="À propos"
        title="L'Afrique mérite un outil de recrutement"
        muted="pensé pour elle."
        description="Ylsix est une plateforme de recrutement conçue à Abidjan pour les entreprises et les talents d'Afrique francophone."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <PillLink href="/fonctionnalites" variant="lime">Découvrir la plateforme</PillLink>
          <PillLink href="/contact" variant="glass">Nous écrire</PillLink>
        </div>
      </PageHero>

      {/* ── Le constat ── */}
      <section className="mt-20 md:mt-28 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-20 items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeading eyebrow="Pourquoi Ylsix" title="Le talent est partout." muted="Les bons outils, non." />
            <motion.p {...reveal(0.05)} className="mt-6 text-base md:text-[17px] leading-relaxed max-w-md" style={{ color: "var(--y-ink-2)" }}>
              La plupart des logiciels de recrutement sont pensés pour l&apos;Europe ou les
              États-Unis : facturés en euros ou en dollars, payables par carte, loin des réalités
              d&apos;une PME d&apos;Abidjan, de Dakar ou de Douala. Alors on recrute encore à la main.
            </motion.p>
          </div>

          <div className="flex flex-col">
            {CONSTAT.map((c, i) => (
              <motion.div key={c.k} {...reveal(i * 0.06)} className="py-7 grid grid-cols-[48px_1fr] gap-4" style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}>
                <span className="text-[13px] font-mono pt-1.5" style={{ color: "var(--y-primary-700)" }}>0{i + 1}</span>
                <div>
                  <h3 className="text-2xl md:text-[1.7rem] font-medium tracking-[-0.035em]" style={{ color: "var(--y-ink)" }}>{c.k}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed" style={{ color: "var(--y-ink-3)" }}>{c.d}</p>
                </div>
              </motion.div>
            ))}

            {/* Conviction */}
            <motion.div {...reveal(0.2)} className="mt-4 rounded-[28px] p-7 md:p-9" style={{ background: "var(--y-lime)" }}>
              <span className="text-[11px] font-mono uppercase tracking-[0.12em]" style={{ color: "var(--y-lime-ink)" }}>Notre conviction</span>
              <p className="mt-4 text-2xl md:text-[1.9rem] leading-[1.2] font-medium tracking-[-0.035em]" style={{ color: "var(--y-lime-ink)" }}>
                Une PME d&apos;Abidjan doit pouvoir recruter aussi bien qu&apos;un grand groupe — avec un outil à son prix, dans sa monnaie.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Engagements ── */}
      <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto rounded-[32px] px-6 py-12 md:px-12 md:py-16 relative overflow-hidden" style={{ background: "var(--y-bg-ink)" }}>
          <div className="yl-orb" style={{ width: 420, height: 420, bottom: -220, right: -120, background: "rgba(165,144,255,0.25)" }} />
          <div className="relative">
            <SectionHeading light eyebrow="Nos engagements" title="Ce sur quoi" muted="on ne transige pas" className="mb-10 md:mb-14" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-px rounded-3xl overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
              {ENGAGEMENTS.map((e, i) => (
                <motion.div key={e.title} {...reveal(i * 0.06)} className="p-6 md:p-8" style={{ background: "var(--y-bg-ink)" }}>
                  <span className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: "rgba(217,255,91,0.12)", color: "var(--y-lime)" }}>
                    <e.icon size={19} />
                  </span>
                  <h3 className="mt-8 text-xl font-medium tracking-[-0.03em]" style={{ color: "#fff" }}>{e.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>{e.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Où on en est ── */}
      <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-20 items-start">
          <SectionHeading
            eyebrow="Où on en est"
            title="Une jeune plateforme,"
            muted="qui avance vite"
            description="On préfère vous dire où on en est vraiment plutôt que d'aligner des chiffres. Voici ce qui est en ligne, et ce qui arrive."
            className="lg:sticky lg:top-28"
          />
          <ol className="relative flex flex-col">
            <span className="absolute left-[11px] top-3 bottom-3 w-px" style={{ background: "var(--y-line-2)" }} aria-hidden="true" />
            {PARCOURS.map((p, i) => (
              <motion.li key={p.title} {...reveal(i * 0.06)} className="relative pl-12 pb-10 last:pb-0">
                <span
                  className="absolute left-0 top-1 w-[23px] h-[23px] rounded-full flex items-center justify-center"
                  style={
                    p.state === "done"
                      ? { background: "var(--y-bg-ink)" }
                      : p.state === "now"
                        ? { background: "var(--y-lime)", boxShadow: "0 0 0 6px rgba(217,255,91,0.35)" }
                        : { background: "var(--y-bg)", boxShadow: "inset 0 0 0 1.5px var(--y-line-2)" }
                  }
                >
                  {p.state === "done" && <span className="w-2 h-2 rounded-full" style={{ background: "var(--y-lime)" }} />}
                </span>
                <span className="text-[11px] font-mono uppercase tracking-[0.12em]" style={{ color: p.state === "next" ? "var(--y-ink-4)" : "var(--y-primary-700)" }}>
                  {p.when}
                </span>
                <h3 className="mt-2 text-2xl font-medium tracking-[-0.035em]" style={{ color: p.state === "next" ? "var(--y-ink-3)" : "var(--y-ink)" }}>{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed max-w-lg" style={{ color: "var(--y-ink-3)" }}>{p.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Ce que nous proposons ── */}
      <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <SectionHeading eyebrow="Ce que nous proposons" title="Quatre façons" muted="de recruter avec nous" />
            <PillLink href="/tarifs" variant="outline" className="self-start md:self-auto">Voir les tarifs</PillLink>
          </div>
          <div className="rounded-[32px] px-6 md:px-8" style={{ background: "var(--y-bg-soft)" }}>
            {OFFRES.map((o, i) => (
              <Link
                key={o.title}
                href={o.href}
                className="group grid grid-cols-[40px_1fr_auto] md:grid-cols-[60px_1fr_1fr_auto] gap-4 items-center py-6"
                style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}
              >
                <span className="text-[13px] font-mono" style={{ color: "var(--y-ink-4)" }}>0{i + 1}</span>
                <div>
                  <div className="text-xl md:text-2xl font-medium tracking-[-0.035em]" style={{ color: "var(--y-ink)" }}>{o.title}</div>
                  <div className="md:hidden mt-1 text-[13px]" style={{ color: "var(--y-ink-3)" }}>{o.price}</div>
                </div>
                <div className="hidden md:block">
                  <div className="text-[15px]" style={{ color: "var(--y-ink-2)" }}>{o.desc}</div>
                  <div className="mt-0.5 text-[13px]" style={{ color: "var(--y-ink-3)" }}>{o.price}</div>
                </div>
                <span className="w-10 h-10 rounded-full flex items-center justify-center transition-all group-hover:rotate-45 group-hover:bg-[var(--y-lime)] group-hover:text-[var(--y-lime-ink)]" style={{ background: "var(--y-bg-ink)", color: "#fff" }}>
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Nous trouver ── */}
      <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-20 items-start">
          <SectionHeading
            eyebrow="Nous trouver"
            title="Une équipe à Abidjan,"
            muted="joignable pour de vrai"
            description="Une question sur la plateforme, un besoin de recrutement, un partenariat ? Passez nous voir ou écrivez-nous : on répond sous 24 h."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CONTACT.map((c, i) => {
              const inner = (
                <>
                  <span className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: i === 0 ? "var(--y-lime)" : "var(--y-primary-50)", color: i === 0 ? "var(--y-lime-ink)" : "var(--y-primary-700)" }}>
                    <c.icon size={17} />
                  </span>
                  <div className="mt-6">
                    <Eyebrow>{c.k}</Eyebrow>
                    <div className="mt-2 text-[17px] font-medium tracking-[-0.02em]" style={{ color: "var(--y-ink)" }}>{c.v}</div>
                  </div>
                </>
              );
              const cls = "rounded-3xl p-6 flex flex-col transition-transform";
              const style = { background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" };
              return c.href ? (
                <a key={c.k} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined} className={`${cls} hover:-translate-y-0.5`} style={style}>
                  {inner}
                </a>
              ) : (
                <div key={c.k} className={cls} style={style}>{inner}</div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <SkyCTA
        className="mt-24 md:mt-32"
        eyebrow="Rejoignez-nous"
        title="Recrutez autrement,"
        muted="dès aujourd'hui"
        description="Le plan Découverte est gratuit, sans limite de durée et sans carte bancaire."
      >
        <PillLink href="/auth/recruteur/register" variant="lime">Créer un compte recruteur</PillLink>
        <PillLink href="/auth/candidat/register" variant="glass">Je cherche un emploi</PillLink>
      </SkyCTA>
    </div>
  );
}
