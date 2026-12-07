"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Code2, ShoppingBag, Landmark, Megaphone, Users, HardHat,
  ShieldCheck, HeartPulse, ArrowUpRight,
} from "lucide-react";
import { SectionHeading, reveal, BENTO_TONES, type BentoTone } from "@/components/public/ui";

const SECTORS: { icon: typeof Code2; name: string; desc: string; tone: BentoTone }[] = [
  { icon: Code2, name: "Informatique & Digital", desc: "Dév, data, cybersécurité, produit", tone: "violet" },
  { icon: ShoppingBag, name: "Commerce & Vente", desc: "Business dev, retail, key account", tone: "white" },
  { icon: Landmark, name: "Finance & Comptabilité", desc: "Compta, contrôle de gestion, audit", tone: "white" },
  { icon: Megaphone, name: "Marketing & Communication", desc: "Growth, social media, contenu", tone: "lime" },
  { icon: Users, name: "Ressources Humaines", desc: "Recrutement, paie, formation", tone: "white" },
  { icon: HardHat, name: "BTP & Ingénierie", desc: "Chantier, bureau d'études, QHSE", tone: "ink" },
  { icon: ShieldCheck, name: "Banque & Assurance", desc: "Conseil, risque, back-office", tone: "white" },
  { icon: HeartPulse, name: "Santé & Social", desc: "Soins, pharma, action sociale", tone: "white" },
];

export function SectorsSection() {
  return (
    <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          align="center"
          eyebrow="Par secteur"
          title="Qui recrute"
          muted="en ce moment ?"
          description="Explorez les offres par domaine et trouvez celles qui correspondent à votre expertise."
          className="mb-12 md:mb-16"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SECTORS.map((s, i) => {
            const t = BENTO_TONES[s.tone];
            const onDark = s.tone === "ink" || s.tone === "violet";
            return (
              <motion.div key={s.name} {...reveal((i % 4) * 0.06)}>
                <Link
                  href={`/offres?q=${encodeURIComponent(s.name.split(" ")[0])}`}
                  className="group flex flex-col h-full min-h-[190px] rounded-3xl p-6 transition-transform duration-200 hover:-translate-y-1"
                  style={{ background: t.bg, boxShadow: s.tone === "white" ? "inset 0 0 0 1px var(--y-line)" : undefined }}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className="w-11 h-11 rounded-full flex items-center justify-center"
                      style={{
                        background: onDark ? "rgba(255,255,255,0.14)" : s.tone === "lime" ? "rgba(19,17,28,0.08)" : "var(--y-primary-50)",
                        color: onDark ? "#fff" : s.tone === "lime" ? "var(--y-lime-ink)" : "var(--y-primary-700)",
                      }}
                    >
                      <s.icon size={19} />
                    </span>
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center transition-transform group-hover:rotate-45"
                      style={{
                        background: onDark ? "var(--y-lime)" : "var(--y-ink)",
                        color: onDark ? "var(--y-lime-ink)" : "#fff",
                      }}
                    >
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                  <h3 className="mt-auto pt-8 text-lg font-medium tracking-[-0.02em]" style={{ color: t.ink }}>
                    {s.name}
                  </h3>
                  <p className="mt-1 text-[13px]" style={{ color: t.sub }}>
                    {s.desc}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
