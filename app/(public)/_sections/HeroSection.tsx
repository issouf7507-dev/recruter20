"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, ArrowUpRight } from "lucide-react";
import { HeroOffersCarousel } from "./HeroOffersCarousel";

const SUGGESTIONS = ["Développeur", "Commercial", "Data Analyst", "Comptable", "Marketing"];

export function HeroSection() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const runSearch = (q?: string) => {
    const term = (q ?? query).trim();
    router.push(term ? `/offres?q=${encodeURIComponent(term)}` : "/offres");
  };

  return (
    <div className="p-2 md:p-3" style={{ background: "var(--y-bg)" }}>
      <section className="yl-sky relative overflow-hidden rounded-[24px] md:rounded-[32px]">
        {/* Nuages flous supplémentaires */}
        <div className="yl-cloud" style={{ width: 420, height: 140, left: -80, bottom: 40, opacity: 0.8 }} />
        <div className="yl-cloud" style={{ width: 380, height: 120, right: -60, bottom: 70, opacity: 0.7 }} />
        <div className="yl-cloud" style={{ width: 260, height: 80, left: "38%", bottom: -30, opacity: 0.9 }} />

        <div className="relative z-10 px-5 pt-32 md:pt-40 pb-8 md:pb-10 flex flex-col items-center text-center">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-[2.4rem] leading-[1.05] sm:text-5xl md:text-6xl lg:text-[4.2rem] font-medium tracking-[-0.045em] max-w-4xl"
            style={{ color: "#fff" }}
          >
            Le bon talent, le bon emploi
            <br />
            <span style={{ color: "rgba(255,255,255,0.62)" }}>au même endroit</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: "easeOut" }}
            className="mt-5 text-[15px] md:text-base leading-relaxed max-w-md"
            style={{ color: "rgba(255,255,255,0.85)" }}
          >
            La plateforme de recrutement pensée pour l&apos;Afrique francophone : une seule
            interface pour connecter recruteurs et candidats.
          </motion.p>

          {/* Recherche */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: "easeOut" }}
            onSubmit={(e) => { e.preventDefault(); runSearch(); }}
            className="mt-8 w-full max-w-xl flex items-center gap-2 p-1.5 pl-4 rounded-full"
            style={{ background: "#fff", boxShadow: "0 20px 40px -18px rgba(30,10,100,0.55)" }}
          >
            <Search size={18} className="shrink-0" style={{ color: "var(--y-ink-3)" }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Métier, entreprise, mot-clé…"
              aria-label="Rechercher une offre"
              className="flex-1 min-w-0 h-11 bg-transparent text-sm outline-none"
              style={{ color: "var(--y-ink)" }}
            />
            <button
              type="submit"
              className="h-11 pl-5 pr-1.5 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium flex items-center gap-3 shrink-0 transition-colors hover:brightness-95"
              style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
            >
              <span className="hidden sm:inline">Rechercher</span>
              <span className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "var(--y-lime-ink)", color: "#fff" }}>
                <ArrowUpRight size={15} />
              </span>
            </button>
          </motion.form>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => runSearch(s)}
                className="text-xs px-3 py-1.5 rounded-full transition-colors hover:bg-white/25"
                style={{ background: "rgba(255,255,255,0.14)", color: "#fff", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.22)" }}
              >
                {s}
              </button>
            ))}
          </div>

          <Link
            href="/auth/recruteur/register"
            className="mt-6 h-11 px-5 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] flex items-center gap-2 transition-colors hover:bg-[rgba(20,10,60,0.5)]"
            style={{ background: "rgba(20,10,60,0.32)", color: "#fff", backdropFilter: "blur(8px)" }}
          >
            Vous recrutez ? Créer un compte <ArrowUpRight size={14} />
          </Link>

        </div>

        {/* Carrousel d'offres en arc — pleine largeur */}
        <div className="relative z-10 mt-2 md:mt-6">
          <HeroOffersCarousel />
        </div>

        <div className="relative z-10 px-5 pb-10 md:pb-14 flex flex-col items-center text-center">
          <p className="mt-6 text-xs md:text-[13px]" style={{ color: "var(--y-ink-2)" }}>
            <span className="font-semibold" style={{ color: "var(--y-ink)" }}>38 000+</span> candidats accompagnés ·{" "}
            <span className="font-semibold" style={{ color: "var(--y-ink)" }}>2 100+</span> recruteurs partenaires
          </p>
        </div>
      </section>
    </div>
  );
}
