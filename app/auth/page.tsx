"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Briefcase, Building2 } from "lucide-react";
import AuthShell, { AuthHeading, AuthTopLink } from "@/components/auth/AuthShell";

const CHOICES = [
  {
    type: "candidat" as const,
    icon: Briefcase,
    label: "Je cherche un emploi",
    sub: "Postulez en un clic et suivez vos candidatures.",
  },
  {
    type: "recruteur" as const,
    icon: Building2,
    label: "Je recrute",
    sub: "Publiez vos offres et gérez vos candidats en équipe.",
  },
];

function AuthContent() {
  const searchParams = useSearchParams();
  const action = (searchParams.get("action") ?? "login") as "login" | "register";
  const isLogin = action === "login";

  return (
    <AuthShell
      topRight={
        <AuthTopLink
          href={`/auth?action=${isLogin ? "register" : "login"}`}
          hint={isLogin ? "Pas encore de compte ?" : "Déjà un compte ?"}
          label={isLogin ? "Créer un compte" : "Se connecter"}
        />
      }
    >
      <AuthHeading
        title={isLogin ? "Content de vous revoir" : "Créer votre compte"}
        text={isLogin ? "Choisissez votre espace pour vous connecter." : "Pour commencer, dites-nous ce qui vous amène."}
      />

      <div className="flex flex-col gap-2.5">
        {CHOICES.map((c, i) => (
          <Link
            key={c.type}
            href={`/auth/${c.type}/${action}`}
            className="group flex items-center gap-4 rounded-3xl p-5 transition-transform hover:-translate-y-0.5"
            style={{ background: i === 0 ? "var(--y-bg-ink)" : "var(--y-bg-soft)" }}
          >
            <span
              className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
              style={i === 0 ? { background: "rgba(217,255,91,0.14)", color: "var(--y-lime)" } : { background: "var(--y-bg-pure)", color: "var(--y-primary-700)" }}
            >
              <c.icon size={20} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-lg font-medium tracking-[-0.025em]" style={{ color: i === 0 ? "#fff" : "var(--y-ink)" }}>{c.label}</span>
              <span className="block mt-0.5 text-[13.5px]" style={{ color: i === 0 ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>{c.sub}</span>
            </span>
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:rotate-45"
              style={i === 0 ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-bg-ink)", color: "#fff" }}
            >
              <ArrowUpRight size={16} />
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-8 text-[14px]" style={{ color: "var(--y-ink-3)" }}>
        {isLogin ? "Pas encore de compte ? " : "Déjà inscrit ? "}
        <Link href={`/auth?action=${isLogin ? "register" : "login"}`} className="font-medium hover:underline" style={{ color: "var(--y-ink)" }}>
          {isLogin ? "Créez-le gratuitement" : "Connectez-vous"}
        </Link>
      </p>
    </AuthShell>
  );
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthContent />
    </Suspense>
  );
}
