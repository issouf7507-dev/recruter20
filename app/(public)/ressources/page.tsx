import Link from "next/link";
import { ArrowUpRight, Download, FileText, Bell, MessageCircle } from "lucide-react";
import { PageHero, PillLink, SkyCTA, SectionHeading, Eyebrow } from "@/components/public/ui";

import { GuideNav } from "./_components/GuideNav";

export const metadata = {
  title: "Ressources & conseils — Ylsix",
  description:
    "Conseils concrets et exemples pour votre CV, vos entretiens, votre lettre de motivation et votre carrière. Modèles à télécharger.",
};

/* ───────────────────────────── Guides ───────────────────────────── */

type Guide = {
  id: string;
  kicker: string;
  title: string;
  intro: string;
  example: { label: string; before: string; after: string; note: string };
  retenir: string;
  tips: string[];
};

const GUIDES: Guide[] = [
  {
    id: "cv",
    kicker: "Le CV",
    title: "Un CV qu'on a envie de lire jusqu'au bout",
    intro:
      "Le recruteur parcourt votre CV en quelques secondes avant de décider s'il le lit vraiment. Ce qui fait la différence : des résultats, pas une liste de tâches.",
    example: {
      label: "Une ligne d'expérience",
      before: "Responsable commercial — gestion de la clientèle et suivi des ventes.",
      after:
        "Responsable commercial, zone Abidjan Nord — portefeuille de 45 clients B2B, chiffre d'affaires passé de 120 à 180 M FCFA en deux ans.",
      note: "Le périmètre, un chiffre de départ, un chiffre d'arrivée : le recruteur voit tout de suite ce que vous valez.",
    },
    retenir: "Un CV n'est pas une biographie : c'est une réponse à une offre précise.",
    tips: [
      "Mettez en titre l'intitulé de l'offre et votre expérience : « Comptable confirmée — 6 ans en cabinet ».",
      "Pour chaque poste, une ou deux réalisations chiffrées valent mieux que dix tâches.",
      "Une page jusqu'à 10 ans d'expérience, deux au maximum au-delà.",
      "Un numéro joignable sur WhatsApp et une adresse email sérieuse (prenom.nom@…).",
      "Envoyez-le en PDF, nommé « CV-Prenom-Nom.pdf » : il s'ouvre partout, sur téléphone comme sur ordinateur.",
    ],
  },
  {
    id: "entretien",
    kicker: "L'entretien",
    title: "Répondre avec des faits, pas des adjectifs",
    intro:
      "La plupart des questions d'entretien demandent en réalité un exemple. Préparez-en trois ou quatre à l'avance, et racontez-les avec la méthode STAR : Situation, Tâche, Action, Résultat.",
    example: {
      label: "« Parlez-moi d'une situation difficile »",
      before: "Je suis quelqu'un de très organisé et je travaille bien sous pression.",
      after:
        "En mars, deux collègues sont partis en pleine clôture annuelle. J'ai repris leurs dossiers, réorganisé le planning et instauré un point de dix minutes chaque matin. La clôture a été rendue avec deux jours d'avance.",
      note: "Situation, tâche, action, résultat : en quatre phrases, vous prouvez ce que les adjectifs se contentent d'affirmer.",
    },
    retenir: "Les faits convainquent. Les adjectifs, jamais.",
    tips: [
      "Préparez « Parlez-moi de vous » en 90 secondes : votre parcours, une réussite, pourquoi ce poste.",
      "Renseignez-vous sur l'entreprise : son activité, ses clients, son actualité récente.",
      "En visio, testez votre connexion et votre micro la veille ; en présentiel, arrivez dix minutes en avance.",
      "Gardez deux questions à poser à la fin : sur l'équipe, ou sur les objectifs des six premiers mois.",
    ],
  },
  {
    id: "lettre",
    kicker: "La lettre",
    title: "Une lettre qui ne pourrait aller qu'à cette entreprise",
    intro:
      "Une bonne lettre ne répète pas le CV : elle explique pourquoi vous, et pourquoi eux. C'est la première phrase qui décide si la suite sera lue.",
    example: {
      label: "La première phrase",
      before: "Suite à votre annonce, j'ai l'honneur de vous soumettre ma candidature au poste de chargé de clientèle.",
      after:
        "Vous venez d'ouvrir une agence à Bouaké : j'y ai suivi pendant trois ans le portefeuille PME d'une banque, et je connais déjà une bonne partie des entreprises que vous visez.",
      note: "Elle parle de l'entreprise avant de parler de vous, et elle ne pourrait pas être envoyée ailleurs.",
    },
    retenir: "Si votre lettre peut partir telle quelle chez un concurrent, elle est à réécrire.",
    tips: [
      "Suivez la structure Vous / Moi / Nous : l'entreprise, ce que vous apportez, ce que vous ferez ensemble.",
      "Reliez chaque compétence citée à un besoin écrit dans l'offre.",
      "Restez sous 250 mots : une lettre se lit en une minute.",
      "Terminez en proposant clairement un entretien, avec vos disponibilités.",
    ],
  },
  {
    id: "carriere",
    kicker: "La carrière",
    title: "Négocier, évoluer, choisir",
    intro:
      "Salaire, promotion, reconversion : les décisions importantes se préparent. La plus fréquente — et la plus redoutée — reste la question du salaire.",
    example: {
      label: "« Quelles sont vos prétentions salariales ? »",
      before: "Ce que vous proposerez me conviendra.",
      after:
        "Pour ce poste et mes six ans d'expérience, je vise entre 600 000 et 700 000 FCFA brut par mois. Comment se situe votre grille ?",
      note: "Une fourchette réaliste, justifiée, puis une question : vous ouvrez la discussion au lieu de la subir.",
    },
    retenir: "Sans objectif, ce sont les opportunités qui décident à votre place.",
    tips: [
      "Fixez-vous un objectif à trois ans et listez les compétences qui vous en séparent.",
      "Avant de négocier, regardez les salaires affichés sur des offres comparables.",
      "Entretenez votre réseau : anciens collègues, LinkedIn, associations professionnelles. Beaucoup de postes ne sont jamais publiés.",
      "Créez des alertes emploi : les bonnes offres partent vite.",
    ],
  },
];

/* ───────────────────────── Documents à télécharger ───────────────────────── */

const DOWNLOADS = [
  {
    href: "/documents/template-lettre-motivation.docx",
    type: "DOCX",
    size: "9 Ko",
    audience: "Candidats",
    title: "Modèle de lettre de motivation",
    desc: "La structure complète à remplir, avec les consignes paragraphe par paragraphe. S'ouvre dans Word ou Google Docs.",
    lines: ["Objet : Candidature au poste de…", "Madame, Monsieur,", "", "", "Je vous prie d'agréer…"],
  },
  {
    href: "/documents/checklist-recrutement.pdf",
    type: "PDF",
    size: "3 Ko",
    audience: "Recruteurs",
    title: "Checklist de recrutement",
    desc: "25 points à cocher, du besoin à l'intégration du nouveau collaborateur. À imprimer pour chaque recrutement.",
    lines: ["1. Avant de publier l'offre", "☐ Définir le besoin", "☐ Valider le budget", "2. Tri des candidatures", "☐ Critères objectifs"],
  },
  {
    href: "/documents/guide-creation-offres-efficaces.pdf",
    type: "PDF",
    size: "4 Ko",
    audience: "Recruteurs",
    title: "Guide pour rédiger une offre",
    desc: "Titre, missions, salaire, erreurs à éviter : les bonnes pratiques pour recevoir plus de candidatures qualifiées.",
    lines: ["1. Un titre clair", "2. L'entreprise en 3 phrases", "3. Les missions", "5. La rémunération", "7. Erreurs à éviter"],
  },
];

const ACTIONS = [
  { icon: FileText, title: "Pas encore de CV ?", desc: "Créez-le en ligne et téléchargez-le en PDF.", cta: "cv.ylsix.com", href: "https://cv.ylsix.com/", external: true },
  { icon: Bell, title: "Recevez les offres", desc: "Créez votre compte et activez vos alertes emploi.", cta: "Créer mon compte", href: "/auth/candidat/register" },
  { icon: MessageCircle, title: "Une question ?", desc: "Notre équipe à Abidjan vous répond sous 24 h.", cta: "Nous écrire", href: "/contact" },
];

/* ───────────────────────────────── Page ───────────────────────────────── */

export default function RessourcesPage() {
  return (
    <div style={{ background: "var(--y-bg)" }}>
      {/* ── Héros ── */}
      <PageHero
        eyebrow="Ressources"
        title="Des conseils concrets,"
        muted="avec des exemples d'ici."
        description="CV, entretien, lettre de motivation, salaire : pour chaque étape, ce qu'il faut éviter, ce qui marche, et pourquoi."
      >
        <div className="flex flex-wrap justify-center gap-2">
          {GUIDES.map((g, i) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="inline-flex items-center gap-2 h-9 pl-3 pr-4 rounded-full text-[13px] transition-colors hover:bg-[rgba(20,10,60,0.5)]"
              style={{ background: "rgba(20,10,60,0.32)", color: "#fff", backdropFilter: "blur(8px)" }}
            >
              <span className="font-mono text-[11px]" style={{ color: "var(--y-lime)" }}>0{i + 1}</span>
              {g.kicker}
            </a>
          ))}
          <a
            href="#modeles"
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full text-[13px] font-medium"
            style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
          >
            <Download size={13} /> Modèles à télécharger
          </a>
        </div>
      </PageHero>

      {/* ── Guides ── */}
      <div className="mt-16 md:mt-24 max-w-7xl mx-auto px-5 md:px-12 lg:px-20 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-8 lg:gap-16 items-start">
        <GuideNav items={GUIDES.map((g, i) => ({ id: g.id, title: g.kicker, n: `0${i + 1}` }))} />

        <div className="flex flex-col min-w-0">
          {GUIDES.map((g, i) => (
            <section
              key={g.id}
              id={g.id}
              className="scroll-mt-28 py-12 md:py-16 first:pt-0"
              style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}
            >
              <Eyebrow>Guide 0{i + 1} · {g.kicker}</Eyebrow>
              <h2 className="mt-4 text-[1.9rem] leading-[1.08] md:text-[2.6rem] font-medium tracking-[-0.045em] max-w-2xl" style={{ color: "var(--y-ink)" }}>
                {g.title}
              </h2>
              <p className="mt-5 text-base md:text-[17px] leading-relaxed max-w-2xl" style={{ color: "var(--y-ink-2)" }}>
                {g.intro}
              </p>

              {/* Exemple avant / après */}
              <figure className="mt-8 rounded-[28px] p-2" style={{ background: "var(--y-bg-soft)" }}>
                <figcaption className="px-4 pt-3 pb-3 text-[11px] font-mono uppercase tracking-[0.12em]" style={{ color: "var(--y-ink-3)" }}>
                  Exemple · {g.example.label}
                </figcaption>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className="rounded-[22px] p-5 md:p-6" style={{ background: "rgba(255,255,255,0.55)" }}>
                    <span className="text-[11px] font-mono uppercase tracking-[0.1em]" style={{ color: "var(--y-ink-4)" }}>À éviter</span>
                    <p className="mt-3 text-[15px] leading-relaxed line-through decoration-1" style={{ color: "var(--y-ink-3)", textDecorationColor: "rgba(20,18,32,0.25)" }}>
                      {g.example.before}
                    </p>
                  </div>
                  <div className="rounded-[22px] p-5 md:p-6" style={{ background: "var(--y-bg-pure)", boxShadow: "var(--y-shadow-md)" }}>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.1em] px-2 py-0.5 rounded-full" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                      Mieux
                    </span>
                    <p className="mt-3 text-[15px] leading-relaxed" style={{ color: "var(--y-ink)" }}>
                      {g.example.after}
                    </p>
                  </div>
                </div>
                <p className="px-4 pt-4 pb-3 text-sm leading-relaxed" style={{ color: "var(--y-ink-2)" }}>
                  <span className="font-medium" style={{ color: "var(--y-ink)" }}>Pourquoi ça marche — </span>
                  {g.example.note}
                </p>
              </figure>

              {/* Conseils + à retenir */}
              <div className="mt-10 grid grid-cols-1 xl:grid-cols-[1fr_260px] gap-8 xl:gap-12 items-start">
                <ol className="flex flex-col">
                  {g.tips.map((tip, t) => (
                    <li key={tip} className="flex items-start gap-4 py-3.5" style={{ borderTop: t ? "1px solid var(--y-line)" : "none" }}>
                      <span className="text-[11px] font-mono shrink-0 mt-1 tabular-nums" style={{ color: "var(--y-primary-700)" }}>
                        {String(t + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[15px] leading-relaxed" style={{ color: "var(--y-ink-2)" }}>{tip}</span>
                    </li>
                  ))}
                </ol>
                <aside className="rounded-3xl p-6" style={{ background: "var(--y-bg-ink)" }}>
                  <span className="text-[11px] font-mono uppercase tracking-[0.12em]" style={{ color: "var(--y-lime)" }}>À retenir</span>
                  <p className="mt-3 text-xl leading-snug font-medium tracking-[-0.03em]" style={{ color: "#fff" }}>
                    {g.retenir}
                  </p>
                </aside>
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* ── Modèles à télécharger ── */}
      <section id="modeles" className="scroll-mt-28 mt-16 md:mt-24 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto rounded-[32px] px-6 py-12 md:px-12 md:py-16" style={{ background: "var(--y-bg-soft)" }}>
          <SectionHeading
            eyebrow="À télécharger"
            title="Des modèles prêts à servir,"
            muted="gratuits"
            description="Pour les candidats comme pour les recruteurs. Sans inscription."
            className="mb-10 md:mb-12"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DOWNLOADS.map((d) => (
              <a
                key={d.href}
                href={d.href}
                download
                className="group flex flex-col rounded-3xl p-2 transition-transform duration-200 hover:-translate-y-1"
                style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
              >
                {/* Aperçu du document */}
                <div className="relative h-44 rounded-[20px] overflow-hidden flex items-end justify-center" style={{ background: "linear-gradient(160deg, #efe9ff 0%, #f3efff 100%)" }}>
                  <div
                    className="w-[62%] h-[85%] rounded-t-xl px-4 pt-4 transition-transform duration-300 group-hover:-translate-y-1.5"
                    style={{ background: "#fff", boxShadow: "0 -6px 24px -10px rgba(40,20,120,0.35)" }}
                  >
                    <div className="text-[9px] font-bold tracking-wide" style={{ color: "var(--y-primary-700)" }}>YLSIX</div>
                    <div className="mt-1 text-[9.5px] font-semibold leading-tight" style={{ color: "var(--y-ink)" }}>{d.title}</div>
                    <div className="mt-1.5 h-px" style={{ background: "var(--y-primary)" }} />
                    <div className="mt-2 flex flex-col gap-1">
                      {d.lines.map((l, k) =>
                        l ? (
                          <div key={k} className="text-[7.5px] truncate" style={{ color: "var(--y-ink-3)" }}>{l}</div>
                        ) : (
                          <div key={k} className="h-1.5 rounded-full w-11/12" style={{ background: "var(--y-bg-soft)" }} />
                        ),
                      )}
                    </div>
                  </div>
                  <span className="absolute top-3 left-3 text-[10px] font-mono uppercase tracking-[0.1em] px-2 py-0.5 rounded-full" style={{ background: "var(--y-bg-ink)", color: "#fff" }}>
                    {d.type} · {d.size}
                  </span>
                  <span className="absolute top-3 right-3 text-[10px] font-mono uppercase tracking-[0.1em] px-2 py-0.5 rounded-full" style={{ background: "#fff", color: "var(--y-primary-700)" }}>
                    {d.audience}
                  </span>
                </div>
                <div className="flex flex-col flex-1 p-4 pt-5">
                  <h3 className="text-lg font-medium tracking-[-0.025em]" style={{ color: "var(--y-ink)" }}>{d.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed flex-1" style={{ color: "var(--y-ink-3)" }}>{d.desc}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-[12px] font-mono uppercase tracking-[0.08em] font-medium" style={{ color: "var(--y-ink)" }}>
                    Télécharger
                    <span className="w-7 h-7 rounded-full flex items-center justify-center transition-colors group-hover:bg-[var(--y-lime)] group-hover:text-[var(--y-lime-ink)]" style={{ background: "var(--y-ink)", color: "#fff" }}>
                      <Download size={13} />
                    </span>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Passer à l'action ── */}
      <section className="mt-16 md:mt-24 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          {ACTIONS.map((a) => {
            const inner = (
              <>
                <span className="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}>
                  <a.icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-medium tracking-[-0.02em]" style={{ color: "var(--y-ink)" }}>{a.title}</div>
                  <div className="text-[13px] mt-0.5" style={{ color: "var(--y-ink-3)" }}>{a.desc}</div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.08em] mt-2" style={{ color: "var(--y-primary-700)" }}>{a.cta}</div>
                </div>
                <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:rotate-45" style={{ background: "var(--y-ink)", color: "#fff" }}>
                  <ArrowUpRight size={14} />
                </span>
              </>
            );
            const cls = "group flex items-center gap-4 h-full rounded-3xl p-5 transition-transform hover:-translate-y-0.5";
            const style = { background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" };
            return a.external ? (
              <a key={a.title} href={a.href} target="_blank" rel="noopener noreferrer" className={cls} style={style}>{inner}</a>
            ) : (
              <Link key={a.title} href={a.href} className={cls} style={style}>{inner}</Link>
            );
          })}
        </div>
      </section>

      {/* ── CTA ── */}
      <SkyCTA
        className="mt-20 md:mt-28"
        eyebrow="Passez à l'action"
        title="Votre prochain poste"
        muted="est peut-être déjà en ligne"
        description="Mettez ces conseils en pratique : parcourez les offres du moment et postulez en un clic."
      >
        <PillLink href="/offres" variant="lime">Voir les offres</PillLink>
        <PillLink href="/auth/candidat/register" variant="glass">Créer mon compte</PillLink>
      </SkyCTA>
    </div>
  );
}
