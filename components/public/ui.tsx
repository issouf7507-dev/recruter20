"use client";

/**
 * Primitives visuelles du site public (refonte inspirée Catalis).
 * Violet YLSIX + accent citron, titres serrés, sur-titres monospace.
 */

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: "easeOut" as const },
  viewport: { once: true },
});

/* ── Sur-titre « • LABEL » ─────────────────────────────────────────────── */
export function Eyebrow({ children, light = false, className = "" }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <p
      className={`text-[11px] font-mono uppercase tracking-[0.18em] inline-flex items-center gap-2 ${className}`}
      style={{ color: light ? "rgba(255,255,255,0.85)" : "var(--y-ink-2)" }}
    >
      <span className="w-1 h-1 rounded-full" style={{ background: light ? "#fff" : "var(--y-ink)" }} />
      {children}
    </p>
  );
}

/* ── Titre de section : ligne principale + ligne atténuée ──────────────── */
export function SectionHeading({
  eyebrow,
  title,
  muted,
  description,
  align = "left",
  light = false,
  className = "",
  as: Tag = "h2",
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  muted?: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
  as?: "h1" | "h2";
}) {
  const center = align === "center";
  return (
    <motion.div {...reveal()} className={`${center ? "text-center mx-auto" : ""} max-w-3xl ${className}`}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <Tag
        className={`${eyebrow ? "mt-4" : ""} text-[2rem] leading-[1.08] sm:text-4xl md:text-5xl font-medium tracking-[-0.04em]`}
        style={{ color: light ? "#fff" : "var(--y-ink)" }}
      >
        {title}
        {muted && (
          <>
            {" "}
            <span style={{ color: light ? "rgba(255,255,255,0.6)" : "var(--y-ink-4)" }}>{muted}</span>
          </>
        )}
      </Tag>
      {description && (
        <p
          className={`mt-5 text-[15px] md:text-base leading-relaxed ${center ? "mx-auto" : ""} max-w-xl`}
          style={{ color: light ? "rgba(255,255,255,0.82)" : "var(--y-ink-2)" }}
        >
          {description}
        </p>
      )}
    </motion.div>
  );
}

/* ── Boutons-liens ─────────────────────────────────────────────────────── */
type PillVariant = "lime" | "dark" | "outline" | "outline-light" | "glass";

const PILL_STYLES: Record<PillVariant, { bg: string; color: string; ring?: string; dot: string; dotColor: string }> = {
  lime: { bg: "var(--y-lime)", color: "var(--y-lime-ink)", dot: "var(--y-lime-ink)", dotColor: "#fff" },
  dark: { bg: "var(--y-bg-ink)", color: "#fff", dot: "var(--y-lime)", dotColor: "var(--y-lime-ink)" },
  outline: { bg: "transparent", color: "var(--y-ink)", ring: "inset 0 0 0 1px var(--y-line-2)", dot: "var(--y-ink)", dotColor: "#fff" },
  "outline-light": { bg: "transparent", color: "#fff", ring: "inset 0 0 0 1px rgba(255,255,255,0.4)", dot: "#fff", dotColor: "var(--y-ink)" },
  glass: { bg: "rgba(20,10,60,0.32)", color: "#fff", dot: "#fff", dotColor: "var(--y-ink)" },
};

export function pillClass(withArrow = true) {
  return `group inline-flex items-center h-11 ${withArrow ? "pl-5 pr-1.5 gap-3" : "px-5"} rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium transition-[filter,transform] hover:brightness-95 hover:-translate-y-0.5 shrink-0`;
}

export function pillStyle(variant: PillVariant) {
  const s = PILL_STYLES[variant];
  return { background: s.bg, color: s.color, boxShadow: s.ring, backdropFilter: variant === "glass" ? "blur(8px)" : undefined };
}

export function PillArrow({ variant }: { variant: PillVariant }) {
  const s = PILL_STYLES[variant];
  return (
    <span className="w-8 h-8 rounded-full flex items-center justify-center transition-transform group-hover:rotate-45" style={{ background: s.dot, color: s.dotColor }}>
      <ArrowUpRight size={14} />
    </span>
  );
}

export function PillLink({
  href,
  children,
  variant = "lime",
  arrow = true,
  className = "",
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: PillVariant;
  arrow?: boolean;
  className?: string;
  external?: boolean;
}) {
  const content = (
    <>
      {children}
      {arrow && <PillArrow variant={variant} />}
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={`${pillClass(arrow)} ${className}`} style={pillStyle(variant)}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={`${pillClass(arrow)} ${className}`} style={pillStyle(variant)}>
      {content}
    </Link>
  );
}

/* ── Bandeau « ciel » des pages intérieures ────────────────────────────── */
export function PageHero({
  eyebrow,
  title,
  muted,
  description,
  children,
  compact = false,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  muted?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className="p-2 md:p-3">
      <section className="yl-sky relative overflow-hidden rounded-[24px] md:rounded-[32px]">
        <div className="yl-cloud" style={{ width: 380, height: 120, left: -80, bottom: 10, opacity: 0.75 }} />
        <div className="yl-cloud" style={{ width: 340, height: 110, right: -60, bottom: 30, opacity: 0.65 }} />
        <div className={`relative z-10 px-5 ${compact ? "pt-32 pb-14 md:pt-36 md:pb-16" : "pt-32 pb-16 md:pt-40 md:pb-24"} flex flex-col items-center text-center`}>
          {eyebrow && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Eyebrow light>{eyebrow}</Eyebrow>
            </motion.div>
          )}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: "easeOut" }}
            className="mt-5 text-[2.3rem] leading-[1.05] sm:text-5xl md:text-6xl font-medium tracking-[-0.045em] max-w-4xl"
            style={{ color: "#fff" }}
          >
            {title}
            {muted && (
              <>
                <br />
                <span style={{ color: "rgba(255,255,255,0.62)" }}>{muted}</span>
              </>
            )}
          </motion.h1>
          {description && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: "easeOut" }}
              className="mt-5 text-[15px] md:text-base leading-relaxed max-w-xl"
              style={{ color: "rgba(255,255,255,0.85)" }}
            >
              {description}
            </motion.p>
          )}
          {children && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: "easeOut" }}
              className="mt-8 w-full flex flex-col items-center"
            >
              {children}
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}

/* ── Carte « bento » ───────────────────────────────────────────────────── */
export type BentoTone = "white" | "soft" | "lime" | "ink" | "violet";

export const BENTO_TONES: Record<BentoTone, { bg: string; ink: string; sub: string }> = {
  white: { bg: "var(--y-bg-pure)", ink: "var(--y-ink)", sub: "var(--y-ink-3)" },
  soft: { bg: "var(--y-bg-soft)", ink: "var(--y-ink)", sub: "var(--y-ink-2)" },
  lime: { bg: "var(--y-lime)", ink: "var(--y-lime-ink)", sub: "rgba(19,17,28,0.72)" },
  ink: { bg: "var(--y-bg-ink)", ink: "#fff", sub: "rgba(255,255,255,0.65)" },
  violet: { bg: "linear-gradient(160deg, #8c74ff 0%, #5b3fd6 100%)", ink: "#fff", sub: "rgba(255,255,255,0.78)" },
};

/* ── Bloc d'appel à l'action « ciel » ──────────────────────────────────── */
export function SkyCTA({
  eyebrow,
  title,
  muted,
  description,
  children,
  className = "",
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  muted?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`px-2 md:px-3 ${className}`}>
      <div className="yl-sky relative overflow-hidden rounded-[24px] md:rounded-[32px]">
        <div className="yl-cloud" style={{ width: 420, height: 130, left: -60, bottom: 0, opacity: 0.8 }} />
        <div className="yl-cloud" style={{ width: 360, height: 120, right: -40, bottom: 20, opacity: 0.7 }} />
        <motion.div {...reveal()} className="relative z-10 px-5 py-20 md:py-28 flex flex-col items-center text-center">
          {eyebrow && <Eyebrow light>{eyebrow}</Eyebrow>}
          <h2 className="mt-5 text-[2.2rem] leading-[1.06] sm:text-5xl md:text-6xl font-medium tracking-[-0.045em] max-w-3xl" style={{ color: "#fff" }}>
            {title}
            {muted && (
              <>
                <br />
                <span style={{ color: "rgba(255,255,255,0.62)" }}>{muted}</span>
              </>
            )}
          </h2>
          {description && (
            <p className="mt-5 text-[15px] md:text-base max-w-md" style={{ color: "rgba(255,255,255,0.85)" }}>
              {description}
            </p>
          )}
          {children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}
        </motion.div>
      </div>
    </section>
  );
}
