"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, MessagesSquare, PenLine, Compass, ArrowUpRight } from "lucide-react";
import { SectionHeading, reveal, BENTO_TONES, type BentoTone } from "@/components/public/ui";

const KEYS: { icon: typeof FileText; title: string; desc: string; href: string; tone: BentoTone; span: string }[] = [
  { icon: FileText, title: "Rédiger un CV percutant", desc: "Modèles, exemples et conseils pour un CV qui capte l'attention des recruteurs.", href: "/ressources#cv", tone: "ink", span: "lg:col-span-2" },
  { icon: MessagesSquare, title: "Réussir vos entretiens", desc: "Les questions les plus fréquentes par métier et comment y répondre avec assurance.", href: "/ressources#entretien", tone: "soft", span: "" },
  { icon: PenLine, title: "La lettre de motivation", desc: "Structurez une lettre claire et convaincante en quelques minutes.", href: "/ressources#lettre", tone: "lime", span: "" },
  { icon: Compass, title: "Conseils carrière", desc: "Orientation, négociation salariale, reconversion : nos guides pour avancer.", href: "/ressources#carriere", tone: "violet", span: "lg:col-span-2" },
];

export function ResourcesKeysSection() {
  return (
    <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          eyebrow="Ressources candidats"
          title="On vous donne les clés"
          muted="pour décrocher le poste"
          description="Des guides concrets, des modèles prêts à l'emploi et des stratégies éprouvées pour chaque étape de votre recherche."
          className="mb-12"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {KEYS.map((k, i) => {
            const t = BENTO_TONES[k.tone];
            const onDark = k.tone === "ink" || k.tone === "violet";
            return (
              <motion.div key={k.title} {...reveal((i % 3) * 0.07)} className={k.span}>
                <Link
                  href={k.href}
                  className="group flex flex-col h-full min-h-[240px] rounded-3xl p-7 transition-transform duration-200 hover:-translate-y-1"
                  style={{ background: t.bg }}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className="w-12 h-12 rounded-full flex items-center justify-center"
                      style={{
                        background: onDark ? "rgba(255,255,255,0.14)" : k.tone === "lime" ? "rgba(19,17,28,0.08)" : "var(--y-bg-pure)",
                        color: onDark ? "#fff" : "var(--y-ink)",
                      }}
                    >
                      <k.icon size={20} />
                    </span>
                    <span
                      className="w-9 h-9 rounded-full flex items-center justify-center transition-transform group-hover:rotate-45"
                      style={{ background: onDark ? "var(--y-lime)" : "var(--y-ink)", color: onDark ? "var(--y-lime-ink)" : "#fff" }}
                    >
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                  <h3 className="mt-auto pt-10 text-xl md:text-2xl font-medium tracking-[-0.03em]" style={{ color: t.ink }}>
                    {k.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed max-w-md" style={{ color: t.sub }}>
                    {k.desc}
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
