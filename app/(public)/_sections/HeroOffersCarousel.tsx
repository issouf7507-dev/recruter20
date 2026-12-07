"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MapPin, ArrowUpRight, Briefcase } from "lucide-react";
import { useOffers } from "@/lib/hooks/use-offers";

type CarouselOffer = {
  id?: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary?: string;
};

// Exemples affichés tant qu'il n'y a pas assez d'offres actives en base.
const SAMPLE_OFFERS: CarouselOffer[] = [
  { title: "Développeur Full-stack", company: "Fintech", location: "Abidjan", type: "CDI", salary: "800k XOF" },
  { title: "Data Analyst", company: "Banque", location: "Abidjan", type: "CDI", salary: "650k XOF" },
  { title: "Chef de projet digital", company: "Agence digitale", location: "Dakar", type: "CDI", salary: "1,2M XOF" },
  { title: "Comptable", company: "Groupe industriel", location: "Abidjan", type: "CDD", salary: "450k XOF" },
  { title: "Community Manager", company: "E-commerce", location: "Lomé", type: "Stage", salary: "350k XOF" },
  { title: "Ingénieur DevOps", company: "Télécoms", location: "Abidjan", type: "CDI", salary: "1M XOF" },
  { title: "Chargé de recrutement", company: "Cabinet RH", location: "Cotonou", type: "CDI", salary: "500k XOF" },
  { title: "Designer UI/UX", company: "Startup SaaS", location: "Dakar", type: "Freelance", salary: "700k XOF" },
];

const GRADIENTS = [
  "linear-gradient(135deg, #a590ff, #7c5cbf)",
  "linear-gradient(135deg, #13111C, #3A3748)",
  "linear-gradient(135deg, #8c74ff, #4a2ec2)",
];

const formatSalary = (min?: number, max?: number, cur = "XOF") => {
  const k = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(".0", "").replace(".", ",")}M` : `${Math.round(n / 1000)}k`);
  if (min && max) return `${k(min)} – ${k(max)} ${cur}`;
  if (min) return `${k(min)} ${cur}`;
  return undefined;
};

const CARD_W = 210;
const GAP = 18;
const SPEED = 26; // px / seconde — défilement lent
const MIN_CARDS = 16;

function OfferCardView({ offer, index }: { offer: CarouselOffer; index: number }) {
  const featured = index % 4 === 1;
  return (
    <div
      className="h-full rounded-2xl p-4 flex flex-col text-left"
      style={
        featured
          ? { background: "var(--y-bg-ink)", boxShadow: "0 28px 56px -22px rgba(20,10,60,0.6)" }
          : { background: "#fff", boxShadow: "0 24px 48px -22px rgba(40,20,120,0.45)" }
      }
    >
      <div className="flex items-center gap-2.5">
        <span
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-semibold shrink-0"
          style={{ background: featured ? "var(--y-lime)" : GRADIENTS[index % GRADIENTS.length], color: featured ? "var(--y-lime-ink)" : "#fff" }}
        >
          {offer.company.charAt(0).toUpperCase()}
        </span>
        <span className="text-[11px] truncate" style={{ color: featured ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>
          {offer.company}
        </span>
      </div>

      <div className="mt-3 text-[15px] font-medium leading-snug line-clamp-2" style={{ color: featured ? "#fff" : "var(--y-ink)" }}>
        {offer.title}
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <span
          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full"
          style={featured ? { background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.8)" } : { background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}
        >
          <Briefcase size={9} /> {offer.type}
        </span>
        <span
          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full"
          style={featured ? { background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.8)" } : { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}
        >
          <MapPin size={9} /> {offer.location}
        </span>
      </div>

      <div className="mt-auto pt-3 flex items-center justify-between">
        <span className="text-[13px] font-semibold tabular-nums" style={{ color: featured ? "var(--y-lime)" : "var(--y-ink)" }}>
          {offer.salary ?? "Salaire à négocier"}
        </span>
        <span
          className="w-7 h-7 rounded-full flex items-center justify-center"
          style={{ background: featured ? "var(--y-lime)" : "var(--y-ink)", color: featured ? "var(--y-lime-ink)" : "#fff" }}
        >
          <ArrowUpRight size={13} />
        </span>
      </div>
    </div>
  );
}

/**
 * Carrousel d'offres en arc : les cartes défilent lentement sur un cylindre
 * virtuel — celles du centre sont de face, celles des bords pivotent et s'éloignent.
 * Les transformations sont écrites directement dans le DOM (pas de re-render React).
 */
export function HeroOffersCarousel() {
  const { data } = useOffers({ page: 1, limit: 6, etat: "active" });

  const offers = useMemo<CarouselOffer[]>(() => {
    const real: CarouselOffer[] = (data?.items ?? [])
      .filter((o) => o.etat === "active")
      .map((o) => ({
        id: o.id,
        title: o.title,
        company: o.company || o.recruteur?.companyName || "Entreprise",
        location: o.location || "Afrique francophone",
        type: o.type || "CDI",
        salary: formatSalary(o.salaryMin, o.salaryMax, o.salaryCurrency || "XOF"),
      }));
    const base = real.length >= 6 ? real : [...real, ...SAMPLE_OFFERS].slice(0, Math.max(8, real.length));
    // On répète la liste pour toujours couvrir la largeur de l'arc.
    const out: CarouselOffer[] = [];
    while (out.length < MIN_CARDS) out.push(...base);
    return out;
  }, [data]);

  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = CARD_W + GAP;
    const total = offers.length * step;
    let offset = 0;
    let last = performance.now();
    let raf = 0;

    const layout = () => {
      const width = container.clientWidth;
      // Rayon du cylindre : plus l'écran est étroit, plus l'arc est prononcé.
      const radius = Math.max(width * 0.74, 440);
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        // Position de la carte le long de l'arc, centrée sur 0 et bouclée sur [-total/2, total/2)
        let s = (i * step - offset) % total;
        if (s < -total / 2) s += total;
        if (s >= total / 2) s -= total;
        const theta = s / radius; // angle en radians
        const visible = Math.abs(theta) < 1.45;
        if (!visible) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          return;
        }
        const x = radius * Math.sin(theta);
        const z = radius * (Math.cos(theta) - 1);
        const fade = Math.min(1, Math.max(0, (1.45 - Math.abs(theta)) / 0.45));
        el.style.visibility = "visible";
        el.style.opacity = String(fade);
        el.style.zIndex = String(1000 - Math.round(Math.abs(s)));
        el.style.transform = `translate3d(${x - CARD_W / 2}px, 0, ${z}px) rotateY(${(theta * 180) / Math.PI}deg)`;
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      if (!pausedRef.current && !reduceMotion) offset = (offset + SPEED * dt) % total;
      layout();
      raf = requestAnimationFrame(tick);
    };

    layout();
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [offers]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[250px]"
      style={{ perspective: 1100, perspectiveOrigin: "50% 40%" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Offres d'emploi à la une"
    >
      <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
        {offers.map((offer, i) => (
          <div
            key={i}
            ref={(el) => { cardRefs.current[i] = el; }}
            className="absolute top-2 left-1/2 will-change-transform"
            style={{ width: CARD_W, height: 226, opacity: 0 }}
          >
            <Link href={offer.id ? `/offres/${offer.id}` : "/offres"} className="block h-full transition-transform hover:-translate-y-1" tabIndex={i < offers.length / 2 ? 0 : -1}>
              <OfferCardView offer={offer} index={i} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
