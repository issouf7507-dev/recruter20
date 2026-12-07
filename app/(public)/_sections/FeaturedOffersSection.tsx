"use client";

import { motion } from "framer-motion";
import { SectionHeading, PillLink } from "@/components/public/ui";
import { useOffers } from "@/lib/hooks/use-offers";
import { OffreCard } from "@/components/public/OffreCard";

export function FeaturedOffersSection() {
  const { data, isLoading } = useOffers({ page: 1, limit: 6, etat: "active" });

  const offers = (data?.items ?? [])
    .filter((o) => o.etat === "active")
    .slice(0, 6);

  return (
    <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <SectionHeading eyebrow="Offres du moment" title="Les offres qui recrutent" muted="en ce moment" />
          <PillLink href="/offres" variant="outline" className="self-start md:self-auto">Toutes les offres</PillLink>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl h-44 animate-pulse"
                style={{ background: "var(--y-bg-soft)" }}
              />
            ))}
          </div>
        ) : offers.length === 0 ? (
          <div
            className="rounded-3xl p-10 text-center"
            style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
          >
            <p className="text-base font-medium" style={{ color: "var(--y-ink)" }}>
              De nouvelles offres arrivent très bientôt.
            </p>
            <p className="mt-1 text-sm" style={{ color: "var(--y-ink-3)" }}>
              Créez une alerte pour être prévenu dès leur publication.
            </p>
            <PillLink href="/offres" variant="lime" className="mt-5">Explorer les offres</PillLink>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {offers.map((offre, index) => (
              <motion.div
                key={offre.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: (index % 3) * 0.08 }}
                viewport={{ once: true }}
              >
                <OffreCard offre={offre} index={index} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
