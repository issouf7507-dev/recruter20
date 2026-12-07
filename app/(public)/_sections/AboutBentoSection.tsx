"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Target, BarChart3, ArrowUpRight } from "lucide-react";

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
  viewport: { once: true },
});

const InlineIcon = ({ bg, color, children }: { bg: string; color: string; children: React.ReactNode }) => (
  <span
    className="inline-flex items-center justify-center align-middle rounded-full mx-1.5 w-9 h-9 md:w-11 md:h-11 -translate-y-0.5"
    style={{ background: bg, color }}
  >
    {children}
  </span>
);

export function AboutBentoSection() {
  return (
    <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
      <div className="max-w-6xl mx-auto">
        {/* En-tête */}
        <motion.div {...reveal()} className="text-center">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] flex items-center justify-center gap-2" style={{ color: "var(--y-ink-2)" }}>
            <span className="w-1 h-1 rounded-full" style={{ background: "var(--y-ink)" }} /> À propos
          </p>
          <h2
            className="mt-5 text-[1.9rem] leading-[1.12] sm:text-4xl md:text-5xl font-medium tracking-[-0.04em] max-w-3xl mx-auto"
            style={{ color: "var(--y-ink)" }}
          >
            Les experts du recrutement <br className="hidden md:block" />
            digital au service
            <InlineIcon bg="var(--y-primary)" color="#fff"><Sparkles size={18} /></InlineIcon>
            des talents <br className="hidden md:block" />
            <span style={{ color: "var(--y-ink-4)" }}>
              et
              <InlineIcon bg="var(--y-lime)" color="var(--y-lime-ink)"><Target size={18} /></InlineIcon>
              des entreprises
            </span>
          </h2>
        </motion.div>

        {/* Bento */}
        <div className="mt-14 md:mt-20 grid grid-cols-1 md:grid-cols-3 gap-4 md:auto-rows-[200px]">
          {/* Photo + chiffre */}
          <motion.div {...reveal(0)} className="relative rounded-3xl overflow-hidden md:row-span-2 min-h-[380px]">
            <Image src="/img/hero-image.jpg" alt="Équipe en réunion de recrutement" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" style={{ objectPosition: "70% 40%" }} />
            <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(74,46,194,0.35) 0%, transparent 40%)" }} />
            <Image src="/img/icon1.png" alt="Ylsix" width={72} height={40} className="absolute top-5 left-5 h-7 w-auto" style={{ filter: "brightness(0) invert(1)", width: "auto" }} />
            <span className="absolute top-4 right-4 w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "#fff", color: "var(--y-ink)" }}>
              <BarChart3 size={16} />
            </span>
            <div className="absolute left-4 right-4 bottom-4 rounded-2xl p-5" style={{ background: "#fff" }}>
              <div className="text-4xl md:text-5xl font-medium tracking-[-0.04em]" style={{ color: "var(--y-ink)" }}>2 100+</div>
              <p className="mt-2 text-sm leading-snug" style={{ color: "var(--y-ink-2)" }}>
                recruteurs partenaires publient et gèrent leurs offres sur Ylsix.
              </p>
            </div>
          </motion.div>

          {/* Carte claire */}
          <motion.div {...reveal(0.08)} className="rounded-3xl p-6 md:p-7 md:row-span-2 flex flex-col min-h-[320px]" style={{ background: "var(--y-bg-soft)" }}>
            <p className="text-sm" style={{ color: "var(--y-ink-2)" }}>Candidats accompagnés</p>
            <div className="mt-3 text-5xl md:text-6xl font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>38 000+</div>
            <div className="mt-8 md:mt-auto">
              <div className="flex -space-x-2 mb-4">
                {["#a590ff", "#7c5cbf", "#13111C", "#C6F23A"].map((c, i) => (
                  <span key={c} className="w-9 h-9 rounded-full ring-2 ring-[var(--y-bg-soft)] flex items-center justify-center text-[11px] font-semibold" style={{ background: c, color: i === 3 ? "var(--y-lime-ink)" : "#fff" }}>
                    {["A", "K", "M", "S"][i]}
                  </span>
                ))}
              </div>
              <p className="text-[15px] leading-relaxed" style={{ color: "var(--y-ink)" }}>
                Profil, CV, suivi des candidatures et messagerie avec les recruteurs : tout le parcours
                du candidat tient dans un seul espace.
              </p>
              <Link href="/offres" className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-mono uppercase tracking-[0.08em] font-medium" style={{ color: "var(--y-primary-700)" }}>
                Voir les offres <ArrowUpRight size={14} />
              </Link>
            </div>
          </motion.div>

          {/* Citron */}
          <motion.div {...reveal(0.16)} className="rounded-3xl p-6 md:p-7 flex flex-col min-h-[200px]" style={{ background: "var(--y-lime)" }}>
            <p className="text-sm" style={{ color: "var(--y-lime-ink)" }}>Multi-diffusion</p>
            <div className="mt-2 text-4xl md:text-5xl font-medium tracking-[-0.04em]" style={{ color: "var(--y-lime-ink)" }}>160+</div>
            <p className="mt-auto text-sm leading-snug" style={{ color: "var(--y-lime-ink)" }}>
              jobboards connectés pour diffuser chaque offre en un clic.
            </p>
          </motion.div>

          {/* Noir */}
          <motion.div {...reveal(0.24)} className="rounded-3xl p-6 md:p-7 flex items-end justify-between min-h-[140px]" style={{ background: "var(--y-bg-ink)" }}>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.75)" }}>d&apos;expertise<br />recrutement</p>
            <div className="text-4xl md:text-5xl font-medium tracking-[-0.04em]" style={{ color: "#fff" }}>10 ans</div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
