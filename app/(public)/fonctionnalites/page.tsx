"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Briefcase,
  Calendar,
  Check,
  Copy,
  FileText,
  Heart,
  LayoutDashboard,
  Linkedin,
  MapPin,
  MessageSquare,
  Search,
  Send,
  Sparkles,
  Users,
  BarChart3,
  X,
} from "lucide-react";
import { PageHero, PillLink, SectionHeading, Eyebrow, reveal } from "@/components/public/ui";
import { CTASection } from "../_sections/CTASection";

/*
 * Page « Fonctionnalités » — racontée comme le parcours d'un vrai recrutement.
 * Chaque bloc décrit une fonctionnalité présente dans le produit (offres, partage
 * LinkedIn, matching + analyse IA, messagerie, entretiens avec rappel, kanban,
 * CVthèque, équipe, statistiques, alertes et recommandations candidats).
 */

/* ───────────────────────── Petits éléments d'UI ───────────────────────── */

const Avatar = ({ name, tone = 0, size = 28 }: { name: string; tone?: number; size?: number }) => {
  const bgs = ["#a590ff", "#13111C", "#7c5cbf", "#C6F23A", "#8c74ff"];
  const fg = tone === 3 ? "var(--y-lime-ink)" : "#fff";
  return (
    <span
      className="rounded-full flex items-center justify-center font-semibold shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.36, background: bgs[tone % bgs.length], color: fg }}
    >
      {name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
    </span>
  );
};

const Chip = ({ children, tone = "soft" }: { children: React.ReactNode; tone?: "soft" | "violet" | "lime" | "ink" }) => {
  const s = {
    soft: { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" },
    violet: { background: "var(--y-primary-50)", color: "var(--y-primary-700)" },
    lime: { background: "var(--y-lime)", color: "var(--y-lime-ink)" },
    ink: { background: "var(--y-bg-ink)", color: "#fff" },
  }[tone];
  return <span className="inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap" style={s}>{children}</span>;
};

/** Cadre de fenêtre d'application (barre + contenu). */
function AppWindow({ children, title = "app.ylsix.com" }: { children: React.ReactNode; title?: string }) {
  return (
    <div className="rounded-[20px] overflow-hidden text-left" style={{ background: "#fff", boxShadow: "0 40px 80px -30px rgba(40,20,120,0.55), 0 0 0 1px rgba(20,18,32,0.06)" }}>
      <div className="h-9 flex items-center gap-1.5 px-4" style={{ background: "var(--y-bg-soft)", borderBottom: "1px solid var(--y-line)" }}>
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#e8e1ff" }} />
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#e8e1ff" }} />
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#e8e1ff" }} />
        <span className="ml-3 text-[10.5px] font-mono" style={{ color: "var(--y-ink-3)" }}>{title}</span>
      </div>
      {children}
    </div>
  );
}

/* ─────────────────────── Maquette du tableau de bord ─────────────────────── */

const SIDEBAR = [
  { icon: LayoutDashboard, label: "Tableau de bord", active: true },
  { icon: Briefcase, label: "Offres" },
  { icon: FileText, label: "Candidatures" },
  { icon: Users, label: "Kanban" },
  { icon: Calendar, label: "Entretiens" },
  { icon: MessageSquare, label: "Messagerie" },
  { icon: Search, label: "CVthèque" },
  { icon: BarChart3, label: "Statistiques" },
];

const RECENT = [
  { name: "Awa Koné", poste: "Comptable confirmée", score: 92, status: "Nouveau", tone: 0 },
  { name: "Moussa Diallo", poste: "Data Analyst", score: 84, status: "Entretien", tone: 1 },
  { name: "Fatou Sylla", poste: "Comptable confirmée", score: 78, status: "Présélection", tone: 2 },
  { name: "Yao Brou", poste: "Commercial terrain", score: 71, status: "Nouveau", tone: 4 },
];

function DashboardMock() {
  return (
    <AppWindow>
      <div className="flex">
        <aside className="hidden md:flex flex-col gap-0.5 w-44 shrink-0 p-3" style={{ borderRight: "1px solid var(--y-line)" }}>
          {SIDEBAR.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-2 h-8 px-2.5 rounded-lg text-[11.5px]"
              style={s.active ? { background: "var(--y-bg-ink)", color: "#fff" } : { color: "var(--y-ink-2)" }}
            >
              <s.icon size={13} /> {s.label}
            </div>
          ))}
        </aside>
        <div className="flex-1 min-w-0 p-4 md:p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px]" style={{ color: "var(--y-ink-3)" }}>Lundi 9 décembre</div>
              <div className="text-[15px] font-medium tracking-[-0.02em]" style={{ color: "var(--y-ink)" }}>Bonjour Aïcha</div>
            </div>
            <span className="h-8 px-3 rounded-full text-[10.5px] font-mono uppercase tracking-[0.08em] flex items-center" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
              + Nouvelle offre
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { k: "Offres actives", v: "4" },
              { k: "Candidatures · 7 j", v: "37" },
              { k: "Entretiens à venir", v: "5" },
            ].map((m, i) => (
              <div key={m.k} className="rounded-xl p-3" style={{ background: i === 1 ? "var(--y-bg-ink)" : "var(--y-bg-soft)" }}>
                <div className="text-[10px]" style={{ color: i === 1 ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>{m.k}</div>
                <div className="mt-1 text-xl font-medium tracking-[-0.04em]" style={{ color: i === 1 ? "#fff" : "var(--y-ink)" }}>{m.v}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 text-[11px] font-medium" style={{ color: "var(--y-ink)" }}>Dernières candidatures</div>
          <div className="mt-2 flex flex-col">
            {RECENT.map((r, i) => (
              <div key={r.name} className="flex items-center gap-3 py-2" style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}>
                <Avatar name={r.name} tone={r.tone} />
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-medium truncate" style={{ color: "var(--y-ink)" }}>{r.name}</div>
                  <div className="text-[10.5px] truncate" style={{ color: "var(--y-ink-3)" }}>{r.poste}</div>
                </div>
                <div className="hidden sm:flex items-center gap-2 w-28">
                  <div className="flex-1 h-1.5 rounded-full" style={{ background: "var(--y-bg-soft)" }}>
                    <div className="h-full rounded-full" style={{ width: `${r.score}%`, background: r.score > 85 ? "var(--y-lime-600)" : "var(--y-primary)" }} />
                  </div>
                  <span className="text-[10.5px] tabular-nums" style={{ color: "var(--y-ink-2)" }}>{r.score}%</span>
                </div>
                <Chip tone={r.status === "Entretien" ? "ink" : r.status === "Nouveau" ? "violet" : "soft"}>{r.status}</Chip>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppWindow>
  );
}

/* ─────────────────────── Maquettes des 5 étapes ─────────────────────── */

function PublishMock() {
  return (
    <AppWindow title="Nouvelle offre">
      <div className="p-5 flex flex-col gap-3">
        <div>
          <div className="text-[10px] mb-1" style={{ color: "var(--y-ink-3)" }}>Intitulé du poste</div>
          <div className="h-9 rounded-lg px-3 flex items-center text-[13px] font-medium" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}>
            Comptable confirmé·e
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="text-[10px] mb-1" style={{ color: "var(--y-ink-3)" }}>Lieu</div>
            <div className="h-9 rounded-lg px-3 flex items-center gap-1.5 text-[12px]" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}>
              <MapPin size={12} /> Abidjan, Plateau
            </div>
          </div>
          <div>
            <div className="text-[10px] mb-1" style={{ color: "var(--y-ink-3)" }}>Salaire mensuel</div>
            <div className="h-9 rounded-lg px-3 flex items-center text-[12px]" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}>
              450 000 – 600 000 FCFA
            </div>
          </div>
        </div>
        <div className="flex gap-1.5">
          {["CDI", "CDD", "Stage", "Freelance"].map((t) => <Chip key={t} tone={t === "CDI" ? "ink" : "soft"}>{t}</Chip>)}
        </div>
        <div className="rounded-lg p-3" style={{ background: "var(--y-bg-soft)" }}>
          <div className="flex gap-2 mb-2.5 text-[11px] font-semibold" style={{ color: "var(--y-ink-3)" }}>
            <span>B</span><span className="italic">I</span><span className="underline">U</span><span>H2</span><span>•</span>
          </div>
          <div className="text-[11.5px] leading-relaxed" style={{ color: "var(--y-ink-2)" }}>
            Rattaché·e au DAF, vous tenez la comptabilité générale, préparez les déclarations fiscales (DGI) et les clôtures mensuelles…
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10.5px]" style={{ color: "var(--y-ink-3)" }}>Clôture : 31 janvier</span>
          <span className="h-8 px-4 rounded-full text-[10.5px] font-mono uppercase tracking-[0.08em] flex items-center" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>Publier</span>
        </div>
      </div>
    </AppWindow>
  );
}

function ShareMock() {
  return (
    <AppWindow title="Diffusion">
      <div className="p-5 flex flex-col gap-3">
        <div className="rounded-xl p-4" style={{ boxShadow: "inset 0 0 0 1px var(--y-line)" }}>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#0A66C2", color: "#fff" }}><Linkedin size={15} /></span>
            <div className="flex-1">
              <div className="text-[12px] font-medium" style={{ color: "var(--y-ink)" }}>LinkedIn</div>
              <div className="text-[10.5px]" style={{ color: "var(--y-ink-3)" }}>Compte connecté · Aïcha N.</div>
            </div>
            <Chip tone="lime"><Check size={10} /> Publié</Chip>
          </div>
          <div className="mt-3 rounded-lg p-3 text-[11.5px] leading-relaxed" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}>
            🚀 Nous recrutons un·e <b style={{ color: "var(--y-ink)" }}>Comptable confirmé·e</b> à Abidjan (CDI). Postulez directement sur Ylsix 👇
          </div>
        </div>
        <div className="rounded-xl p-4 flex items-center gap-3" style={{ boxShadow: "inset 0 0 0 1px var(--y-line)" }}>
          <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}><Copy size={14} /></span>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] font-medium" style={{ color: "var(--y-ink)" }}>Lien de candidature</div>
            <div className="text-[10.5px] font-mono truncate" style={{ color: "var(--y-ink-3)" }}>ylsix.com/offres/comptable-confirme</div>
          </div>
          <Chip tone="violet">Copié</Chip>
        </div>
        <div className="text-[10.5px]" style={{ color: "var(--y-ink-3)" }}>
          À coller dans vos groupes WhatsApp, sur votre site ou vos réseaux : toutes les candidatures arrivent au même endroit.
        </div>
      </div>
    </AppWindow>
  );
}

function SortMock() {
  const bars = [
    { k: "Compétences", v: 95 },
    { k: "Expérience", v: 88 },
    { k: "Localisation", v: 100 },
  ];
  return (
    <AppWindow title="Candidature · Awa Koné">
      <div className="p-5">
        <div className="flex items-center gap-3">
          <Avatar name="Awa Koné" size={40} />
          <div className="flex-1">
            <div className="text-[13px] font-medium" style={{ color: "var(--y-ink)" }}>Awa Koné</div>
            <div className="text-[10.5px]" style={{ color: "var(--y-ink-3)" }}>6 ans d&apos;expérience · Cocody</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-medium tracking-[-0.04em]" style={{ color: "var(--y-ink)" }}>92%</div>
            <div className="text-[10px]" style={{ color: "var(--y-ink-3)" }}>matching</div>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2.5">
          {bars.map((b) => (
            <div key={b.k}>
              <div className="flex justify-between text-[10.5px] mb-1" style={{ color: "var(--y-ink-2)" }}>
                <span>{b.k}</span><span className="tabular-nums">{b.v}%</span>
              </div>
              <div className="h-1.5 rounded-full" style={{ background: "var(--y-bg-soft)" }}>
                <div className="h-full rounded-full" style={{ width: `${b.v}%`, background: "var(--y-primary)" }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl p-3.5" style={{ background: "var(--y-bg-ink)" }}>
          <div className="flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-[0.08em]" style={{ color: "var(--y-lime)" }}>
            <Sparkles size={11} /> Analyse IA
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed" style={{ color: "rgba(255,255,255,0.85)" }}>
            Maîtrise SYSCOHADA et Sage, expérience des clôtures en cabinet. Point à vérifier en entretien : management d&apos;équipe.
          </p>
        </div>
      </div>
    </AppWindow>
  );
}

function TalkMock() {
  return (
    <AppWindow title="Messagerie">
      <div className="p-5 flex flex-col gap-2.5">
        <div className="self-start max-w-[80%] rounded-2xl rounded-bl-md px-3.5 py-2.5 text-[11.5px]" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}>
          Bonjour Awa, votre profil nous intéresse. Êtes-vous disponible jeudi matin pour un entretien ?
        </div>
        <div className="self-end max-w-[80%] rounded-2xl rounded-br-md px-3.5 py-2.5 text-[11.5px]" style={{ background: "var(--y-primary)", color: "#fff" }}>
          Bonjour, oui avec plaisir. 10 h me convient très bien.
        </div>
        <div className="mt-1 rounded-xl p-3.5 flex items-center gap-3" style={{ boxShadow: "inset 0 0 0 1px var(--y-line)" }}>
          <span className="w-10 h-10 rounded-xl flex flex-col items-center justify-center shrink-0" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
            <span className="text-[8px] font-mono uppercase leading-none">Jeu</span>
            <span className="text-[14px] font-semibold leading-tight">12</span>
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] font-medium" style={{ color: "var(--y-ink)" }}>Entretien · Awa Koné</div>
            <div className="text-[10.5px]" style={{ color: "var(--y-ink-3)" }}>10:00 · Visio · avec Aïcha N.</div>
          </div>
          <Chip tone="violet"><Bell size={10} /> Rappel 24 h avant</Chip>
        </div>
        <div className="flex items-center gap-2 h-9 rounded-full pl-4 pr-1 mt-1" style={{ background: "var(--y-bg-soft)" }}>
          <span className="flex-1 text-[11px]" style={{ color: "var(--y-ink-4)" }}>Écrire un message…</span>
          <span className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "var(--y-bg-ink)", color: "#fff" }}><Send size={12} /></span>
        </div>
      </div>
    </AppWindow>
  );
}

function DecideMock() {
  const cols = [
    { t: "Présélection", n: 6, cards: ["Fatou Sylla", "Yao Brou"] },
    { t: "Entretien", n: 3, cards: ["Moussa Diallo", "Awa Koné"] },
    { t: "Embauché", n: 1, cards: ["Awa Koné"], done: true },
  ];
  return (
    <AppWindow title="Kanban · Comptable confirmé·e">
      <div className="p-4 grid grid-cols-3 gap-2.5">
        {cols.map((c) => (
          <div key={c.t} className="rounded-xl p-2.5 flex flex-col gap-2" style={{ background: c.done ? "rgba(217,255,91,0.35)" : "var(--y-bg-soft)" }}>
            <div className="flex items-center justify-between text-[10.5px] font-medium" style={{ color: "var(--y-ink-2)" }}>
              {c.t}<span className="tabular-nums" style={{ color: "var(--y-ink-3)" }}>{c.n}</span>
            </div>
            {(c.t === "Entretien" ? c.cards : c.cards).filter((n, i) => !(c.t === "Entretien" && i === 1)).map((n, i) => (
              <div key={n + i} className="rounded-lg p-2" style={{ background: "#fff", boxShadow: "var(--y-shadow-sm)" }}>
                <div className="flex items-center gap-1.5">
                  <Avatar name={n} tone={i + (c.done ? 0 : 1)} size={20} />
                  <span className="text-[10.5px] font-medium truncate" style={{ color: "var(--y-ink)" }}>{n}</span>
                </div>
                {c.done && <div className="mt-1.5 text-[9.5px]" style={{ color: "var(--y-ink-3)" }}>« Très bon entretien, références OK » · Koffi</div>}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="px-4 pb-4 flex items-center gap-2 text-[10.5px]" style={{ color: "var(--y-ink-3)" }}>
        <div className="flex -space-x-1.5">
          <Avatar name="Aïcha N" tone={2} size={20} />
          <Avatar name="Koffi A" tone={1} size={20} />
        </div>
        Aïcha et Koffi travaillent sur ce recrutement
      </div>
    </AppWindow>
  );
}

const STEPS = [
  {
    n: "01",
    verb: "Publier",
    title: "Une annonce claire, en quelques minutes",
    text: "Intitulé, lieu, fourchette de salaire en FCFA, type de contrat, date de clôture : l'éditeur vous guide champ par champ. L'offre est en ligne sur Ylsix dès que vous cliquez sur « Publier ».",
    mock: <PublishMock />,
  },
  {
    n: "02",
    verb: "Diffuser",
    title: "Là où sont vos candidats",
    text: "Publiez l'offre sur LinkedIn depuis votre compte connecté, ou copiez son lien pour vos groupes WhatsApp et votre site. Peu importe le canal : chaque candidature revient dans Ylsix.",
    mock: <ShareMock />,
  },
  {
    n: "03",
    verb: "Trier",
    title: "Les meilleurs profils remontent d'eux-mêmes",
    text: "Chaque candidat reçoit un score de matching qui croise compétences, expérience et localisation. Besoin d'un deuxième avis ? L'analyse IA résume le profil et signale les points à creuser en entretien.",
    mock: <SortMock />,
  },
  {
    n: "04",
    verb: "Échanger",
    title: "Fini les CV perdus dans les emails",
    text: "Écrivez au candidat depuis sa fiche, fixez l'entretien dans l'agenda : un rappel part automatiquement par email dans les 24 h qui précèdent. Le candidat suit l'avancement de son côté, sans relancer.",
    mock: <TalkMock />,
  },
  {
    n: "05",
    verb: "Décider",
    title: "Toute l'équipe sur le même tableau",
    text: "Déplacez les candidats d'une colonne à l'autre, laissez vos notes après chaque entretien, invitez vos managers à donner leur avis. La décision se prend sur des faits, pas de mémoire.",
    mock: <DecideMock />,
  },
];

/* ───────────────────────── Maquette mobile candidat ───────────────────────── */

function PhoneMock() {
  const apps = [
    { poste: "Comptable confirmé·e", ent: "Groupe industriel", st: "En révision", tone: "ink" as const },
    { poste: "Contrôleur de gestion", ent: "Banque", st: "En attente", tone: "violet" as const },
    { poste: "Chargé d'audit", ent: "Cabinet", st: "En attente", tone: "soft" as const },
  ];
  return (
    <div className="relative mx-auto w-[280px]">
      <div className="rounded-[44px] p-2.5" style={{ background: "var(--y-bg-ink)", boxShadow: "0 50px 90px -30px rgba(40,20,120,0.55)" }}>
        <div className="rounded-[36px] overflow-hidden" style={{ background: "var(--y-bg)" }}>
          <div className="h-8 flex items-center justify-center">
            <span className="w-20 h-5 rounded-full" style={{ background: "var(--y-bg-ink)" }} />
          </div>
          <div className="px-4 pb-6">
            <div className="text-[10.5px]" style={{ color: "var(--y-ink-3)" }}>Mes candidatures</div>
            <div className="text-lg font-medium tracking-[-0.03em]" style={{ color: "var(--y-ink)" }}>Bonjour Awa</div>

            <div className="mt-3 rounded-2xl p-3 flex items-center gap-2.5" style={{ background: "var(--y-lime)" }}>
              <Calendar size={16} style={{ color: "var(--y-lime-ink)" }} />
              <div className="text-[11px] leading-snug" style={{ color: "var(--y-lime-ink)" }}>
                <b>Entretien demain, 10:00</b><br />Comptable confirmé·e
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-2">
              {apps.map((a) => (
                <div key={a.poste} className="rounded-2xl p-3" style={{ background: "#fff" }}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-medium truncate" style={{ color: "var(--y-ink)" }}>{a.poste}</div>
                      <div className="text-[10px]" style={{ color: "var(--y-ink-3)" }}>{a.ent} · Abidjan</div>
                    </div>
                    <Chip tone={a.tone}>{a.st}</Chip>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-2xl p-3" style={{ background: "var(--y-bg-ink)" }}>
              <div className="flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.08em]" style={{ color: "var(--y-lime)" }}>
                <Heart size={10} /> Pour vous cette semaine
              </div>
              <div className="mt-1 text-[11px]" style={{ color: "#fff" }}>3 nouvelles offres correspondent à votre profil</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── Données textes ───────────────────────────── */

const BEFORE_AFTER = [
  { before: "Des CV reçus par WhatsApp, par email, sur papier", after: "Toutes les candidatures dans une seule boîte" },
  { before: "Un tableur partagé que personne ne met à jour", after: "Un kanban que toute l'équipe voit en temps réel" },
  { before: "Relire 80 CV pour en garder 5", after: "Un score de matching pour commencer par les bons" },
  { before: "Des candidats qui n'ont jamais de réponse", after: "Un suivi visible côté candidat, étape par étape" },
  { before: "Des entretiens oubliés ou déplacés au dernier moment", after: "Un agenda d'entretiens et un rappel automatique 24 h avant" },
];

const CANDIDAT_POINTS = [
  { t: "Un profil qui travaille pour vous", d: "Expériences, formations, compétences et CV déposé une fois : vous postulez ensuite en un clic. Pas encore de CV ? Créez-le sur cv.ylsix.com." },
  { t: "Vous savez où en est chaque candidature", d: "En attente, en révision, acceptée : le statut change dès que le recruteur avance, et vous échangez avec lui depuis la messagerie." },
  { t: "Les bonnes offres viennent à vous", d: "Créez des alertes sur vos critères et recevez chaque semaine par email les offres qui correspondent à votre profil." },
];

const LOCAL = [
  { k: "Prix en FCFA", d: "Pas de conversion, pas de surprise sur la facture." },
  { k: "Mobile Money", d: "Abonnez-vous comme vous payez au quotidien." },
  { k: "Plan gratuit", d: "2 offres actives pour démarrer, sans carte bancaire." },
  { k: "Équipe à Abidjan", d: "Un support qui connaît votre marché et répond en français." },
];

/* ───────────────────────────────── Page ───────────────────────────────── */

export default function FonctionnalitesPage() {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <div style={{ background: "var(--y-bg)" }}>
      {/* ── Héros ── */}
      <PageHero
        eyebrow="Fonctionnalités"
        title="De l'annonce à l'embauche,"
        muted="sans tableur ni WhatsApp."
        description="Ylsix réunit tout votre recrutement au même endroit : vos offres, vos candidats, vos entretiens et votre équipe."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <PillLink href="/auth/recruteur/register" variant="lime">Essayer gratuitement</PillLink>
          <PillLink href="/tarifs" variant="glass">Voir les tarifs</PillLink>
        </div>
        <div className="mt-12 md:mt-16 w-full max-w-5xl">
          <DashboardMock />
        </div>
      </PageHero>

      {/* ── Le parcours en 5 étapes ── */}
      <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Côté recruteur"
            title="Un recrutement,"
            muted="de A à Z"
            description="Suivez le parcours d'une offre de comptable, de sa rédaction jusqu'à l'embauche. Chaque étape correspond à un écran de Ylsix."
            className="mb-10 md:mb-14"
          />

          {/* Onglets étapes */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-5 px-5 md:mx-0 md:px-0 md:grid md:grid-cols-5" role="tablist">
            {STEPS.map((s, i) => {
              const active = i === step;
              return (
                <button
                  key={s.n}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStep(i)}
                  className="group relative shrink-0 text-left rounded-2xl px-4 pt-3 pb-3.5 min-w-[140px] transition-colors"
                  style={{ background: active ? "var(--y-bg-ink)" : "var(--y-bg-soft)" }}
                >
                  <span className="block text-[11px] font-mono" style={{ color: active ? "var(--y-lime)" : "var(--y-ink-3)" }}>{s.n}</span>
                  <span className="block mt-1 text-[17px] font-medium tracking-[-0.03em]" style={{ color: active ? "#fff" : "var(--y-ink)" }}>{s.verb}</span>
                </button>
              );
            })}
          </div>

          {/* Contenu de l'étape */}
          <div className="mt-6 rounded-[32px] p-6 md:p-12 grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-14 items-center" style={{ background: "var(--y-bg-soft)" }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.n}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className="text-[64px] md:text-[96px] leading-none font-medium tracking-[-0.06em]" style={{ color: "var(--y-primary)" }}>{current.n}</div>
                <h3 className="mt-4 text-2xl md:text-[2rem] leading-[1.1] font-medium tracking-[-0.04em]" style={{ color: "var(--y-ink)" }}>
                  {current.title}
                </h3>
                <p className="mt-4 text-[15px] md:text-base leading-relaxed max-w-md" style={{ color: "var(--y-ink-2)" }}>{current.text}</p>
                <div className="mt-8 flex items-center gap-3">
                  <button
                    onClick={() => setStep((step + STEPS.length - 1) % STEPS.length)}
                    className="h-10 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em]"
                    style={{ boxShadow: "inset 0 0 0 1px var(--y-line-2)", color: "var(--y-ink)" }}
                  >
                    ← Précédent
                  </button>
                  <button
                    onClick={() => setStep((step + 1) % STEPS.length)}
                    className="h-10 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em]"
                    style={{ background: "var(--y-bg-ink)", color: "#fff" }}
                  >
                    {step === STEPS.length - 1 ? "Recommencer" : `${STEPS[step + 1].verb} →`}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.n + "-mock"}
                initial={{ opacity: 0, x: 24, rotate: 1 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="w-full max-w-xl mx-auto"
              >
                {current.mock}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ── Avant / avec ── */}
      <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <SectionHeading eyebrow="Avant / après" title="Ce qui change" muted="dès la première offre" className="mb-10 md:mb-14" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div {...reveal()} className="rounded-[32px] p-7 md:p-10" style={{ background: "var(--y-bg-soft)" }}>
              <Eyebrow>Sans Ylsix</Eyebrow>
              <ul className="mt-6 flex flex-col">
                {BEFORE_AFTER.map((r, i) => (
                  <li key={r.before} className="flex items-start gap-3 py-4" style={{ borderTop: i ? "1px solid var(--y-line)" : "none" }}>
                    <span className="mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ background: "rgba(20,18,32,0.08)", color: "var(--y-ink-3)" }}>
                      <X size={11} strokeWidth={3} />
                    </span>
                    <span className="text-[15px]" style={{ color: "var(--y-ink-3)" }}>{r.before}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
            <motion.div {...reveal(0.08)} className="rounded-[32px] p-7 md:p-10" style={{ background: "var(--y-bg-ink)" }}>
              <Eyebrow light>Avec Ylsix</Eyebrow>
              <ul className="mt-6 flex flex-col">
                {BEFORE_AFTER.map((r, i) => (
                  <li key={r.after} className="flex items-start gap-3 py-4" style={{ borderTop: i ? "1px solid rgba(255,255,255,0.1)" : "none" }}>
                    <span className="mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                      <Check size={11} strokeWidth={3} />
                    </span>
                    <span className="text-[15px]" style={{ color: "#fff" }}>{r.after}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Côté candidat ── */}
      <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-2" style={{ background: "linear-gradient(160deg, #efe9ff 0%, #f3efff 50%, #FAF8F5 100%)" }}>
          <div className="p-7 md:p-12 lg:p-14 flex flex-col justify-center">
            <SectionHeading eyebrow="Côté candidat" title="Postuler, puis" muted="savoir où on en est" />
            <div className="mt-8 flex flex-col gap-6">
              {CANDIDAT_POINTS.map((p, i) => (
                <motion.div key={p.t} {...reveal(i * 0.06)} className="flex gap-4">
                  <span className="text-[13px] font-mono pt-0.5" style={{ color: "var(--y-primary-700)" }}>0{i + 1}</span>
                  <div>
                    <div className="text-lg font-medium tracking-[-0.025em]" style={{ color: "var(--y-ink)" }}>{p.t}</div>
                    <p className="mt-1 text-[15px] leading-relaxed" style={{ color: "var(--y-ink-2)" }}>{p.d}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="mt-9">
              <PillLink href="/auth/candidat/register" variant="dark">Créer mon profil</PillLink>
            </div>
          </div>
          <div className="relative p-7 md:p-12 flex items-center justify-center min-h-[560px]">
            <div className="yl-orb" style={{ width: 380, height: 380, background: "rgba(165,144,255,0.35)" }} />
            <motion.div {...reveal(0.1)} className="relative">
              <PhoneMock />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Pensé pour ici ── */}
      <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-start">
          <SectionHeading
            eyebrow="Pensé pour ici"
            title="Conçu à Abidjan,"
            muted="pour l'Afrique francophone"
            description="Ylsix n'est pas un outil étranger traduit en français : il est construit pour la façon dont on recrute ici."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px rounded-[28px] overflow-hidden" style={{ background: "var(--y-line)" }}>
            {LOCAL.map((l, i) => (
              <motion.div key={l.k} {...reveal(i * 0.05)} className="p-6 md:p-7" style={{ background: "var(--y-bg)" }}>
                <div className="text-xl md:text-2xl font-medium tracking-[-0.035em]" style={{ color: "var(--y-ink)" }}>{l.k}</div>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--y-ink-3)" }}>{l.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <CTASection />
    </div>
  );
}
