"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading, PillLink, reveal } from "@/components/public/ui";

const JOBS = [
  "Développeur", "Commercial", "Comptable", "Chef de projet",
  "Community Manager", "Assistant RH", "Data Analyst", "Designer UI/UX",
  "Technicien réseau", "Chargé de clientèle", "Logisticien", "Ingénieur",
];

export function BrowseByJobSection() {
  return (
    <section className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20">
      <div className="max-w-7xl mx-auto rounded-[32px] px-6 py-12 md:px-14 md:py-16" style={{ background: "var(--y-bg-soft)" }}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <SectionHeading eyebrow="Par métier" title="Explorez les offres" muted="par métier" />
          <PillLink href="/offres" variant="outline" className="self-start md:self-auto">Tous les métiers</PillLink>
        </div>

        <div className="flex flex-wrap gap-2.5 md:gap-3">
          {JOBS.map((job, i) => (
            <motion.div key={job} {...reveal((i % 6) * 0.04)}>
              <Link
                href={`/offres?q=${encodeURIComponent(job)}`}
                className="group inline-flex items-center gap-2 h-12 md:h-14 pl-5 pr-2 rounded-full text-sm md:text-[15px] font-medium transition-colors hover:bg-[var(--y-bg-ink)] hover:text-white"
                style={{ background: "var(--y-bg-pure)", color: "var(--y-ink)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
              >
                {job}
                <span className="w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center transition-colors group-hover:bg-[var(--y-lime)] group-hover:text-[var(--y-lime-ink)]" style={{ background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}>
                  <ArrowUpRight size={14} />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
