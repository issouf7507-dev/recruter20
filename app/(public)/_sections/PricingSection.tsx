"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, BookOpen, Users, Megaphone, ArrowUpRight } from "lucide-react";
import { PaymentButton } from "@/components/shared/PaymentButton";
import { PLAN_LIST, type PlanId } from "@/lib/plans";
import { SectionHeading, PillLink, reveal } from "@/components/public/ui";

// Les trois autres offres, détaillées sur /tarifs (onglet ouvert via ?tab=)
const OTHER_PILLARS = [
  { icon: BookOpen, title: "CVthèque Premium", description: "Accédez à la base de talents panafricaine.", from: "Dès 10 000 FCFA / mois", href: "/tarifs?tab=cvtheque" },
  { icon: Users, title: "Recrutement à succès", description: "Notre équipe recrute pour vous, paiement à la réussite.", from: "Dès 150 000 FCFA", href: "/tarifs?tab=recrutement" },
  { icon: Megaphone, title: "Publicité RH", description: "Offres sponsorisées, bannières, newsletter RH.", from: "Dès 10 000 FCFA", href: "/tarifs?tab=publicite" },
];

const btnBase =
  "w-full h-11 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium flex items-center justify-center gap-2 transition-[filter,transform] hover:brightness-95 hover:-translate-y-0.5 disabled:opacity-60";

export function PricingSection() {
  return (
    <section id="tarifs" className="mt-24 md:mt-32 px-5 md:px-12 lg:px-20 scroll-mt-28">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <SectionHeading
            eyebrow="Tarifs"
            title="Des tarifs simples,"
            muted="en FCFA"
            description="Commencez gratuitement, passez à la formule supérieure quand vous en avez besoin. Paiement par Mobile Money ou carte."
          />
          <PillLink href="/tarifs" variant="outline" className="self-start md:self-auto">Tous les tarifs</PillLink>
        </div>

        {/* Formules ATS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {PLAN_LIST.map((plan, i) => {
            const dark = !!plan.popular;
            const ink = dark ? "#fff" : "var(--y-ink)";
            const sub = dark ? "rgba(255,255,255,0.65)" : "var(--y-ink-3)";
            return (
              <motion.div
                key={plan.id}
                {...reveal(i * 0.06)}
                className="relative flex flex-col rounded-3xl p-7"
                style={{
                  background: dark ? "var(--y-bg-ink)" : "var(--y-bg-pure)",
                  boxShadow: dark ? "var(--y-shadow-lg)" : "inset 0 0 0 1px var(--y-line)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl font-medium tracking-[-0.03em]" style={{ color: ink }}>{plan.name}</h3>
                  {plan.popular && (
                    <span className="text-[10px] font-mono uppercase tracking-[0.1em] font-medium px-2.5 py-1 rounded-full" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                      Populaire
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm min-h-[40px]" style={{ color: sub }}>{plan.description}</p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-medium tracking-[-0.045em]" style={{ color: ink }}>
                    {plan.price === 0 ? "Gratuit" : plan.price.toLocaleString("fr-FR")}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-sm" style={{ color: sub }}>FCFA / {plan.period}</span>
                  )}
                </div>

                <ul className="mt-6 pt-6 flex flex-col gap-3 flex-1" style={{ borderTop: `1px solid ${dark ? "rgba(255,255,255,0.12)" : "var(--y-line)"}` }}>
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <span
                        className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                        style={{ background: dark ? "var(--y-lime)" : "var(--y-primary-50)", color: dark ? "var(--y-lime-ink)" : "var(--y-primary-700)" }}
                      >
                        <Check size={10} strokeWidth={3} />
                      </span>
                      <span className="text-[13px]" style={{ color: dark ? "rgba(255,255,255,0.85)" : "var(--y-ink-2)" }}>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  {plan.id === "decouverte" ? (
                    <Link href="/auth/recruteur/register" className={btnBase} style={{ background: "var(--y-bg-soft)", color: "var(--y-ink)" }}>
                      Commencer gratuitement
                    </Link>
                  ) : (
                    <PaymentButton
                      planId={plan.id as Exclude<PlanId, "decouverte">}
                      className={btnBase}
                      style={dark ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-bg-soft)", color: "var(--y-ink)" }}
                    >
                      S&apos;abonner
                    </PaymentButton>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Autres offres */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {OTHER_PILLARS.map((p, i) => (
            <motion.div key={p.title} {...reveal(i * 0.06)}>
              <Link
                href={p.href}
                className="group flex items-center gap-4 h-full rounded-3xl p-5 transition-transform hover:-translate-y-0.5"
                style={{ background: "var(--y-bg-soft)" }}
              >
                <span className="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--y-bg-pure)", color: "var(--y-primary-700)" }}>
                  <p.icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-medium tracking-[-0.02em]" style={{ color: "var(--y-ink)" }}>{p.title}</div>
                  <div className="text-[13px] mt-0.5" style={{ color: "var(--y-ink-3)" }}>{p.description}</div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.08em] mt-1.5" style={{ color: "var(--y-primary-700)" }}>{p.from}</div>
                </div>
                <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:rotate-45" style={{ background: "var(--y-ink)", color: "#fff" }}>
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
