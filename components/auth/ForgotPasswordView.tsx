"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import AuthShell, { AuthHeading, AuthSubmit, AuthTopLink, authInputCls, authInputStyle, type AuthUserType } from "./AuthShell";

/** Demande de lien de réinitialisation — partagé candidat / recruteur. */
export default function ForgotPasswordView({ userType }: { userType: AuthUserType }) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const loginUrl = `/auth/${userType}/login`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Le type n'est transmis que pour les candidats (comportement d'origine de l'API).
        body: JSON.stringify(userType === "candidat" ? { email, userType: "candidat" } : { email }),
      });

      if (!res.ok) {
        const data = await res.json();
        // 403 = compte d'un autre type, message spécifique
        if (res.status === 403) {
          toast.error(data.message || "Accès refusé");
          return;
        }
        throw new Error(data.message);
      }

      setIsSent(true);
      toast.success("Si un compte existe, un email de réinitialisation a été envoyé");
    } catch {
      toast.error("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell userType={userType} topRight={<AuthTopLink href={loginUrl} label="Se connecter" />}>
      {isSent ? (
        <div>
          <div className="w-14 h-14 rounded-full flex items-center justify-center mb-6" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
            <Mail size={24} />
          </div>
          <AuthHeading
            title="Vérifiez vos emails"
            text={
              <>
                Si un compte existe pour <b style={{ color: "var(--y-ink)" }}>{email}</b>, vous allez recevoir un lien pour choisir un nouveau mot de passe.
              </>
            }
          />
          <div className="rounded-2xl p-4 text-[14px] leading-relaxed" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}>
            Rien reçu d&apos;ici quelques minutes ? Regardez dans vos spams, ou{" "}
            <button type="button" onClick={() => setIsSent(false)} className="font-medium underline" style={{ color: "var(--y-ink)" }}>
              réessayez avec une autre adresse
            </button>
            .
          </div>
          <Link
            href={loginUrl}
            className="mt-6 w-full h-12 rounded-full text-[12px] font-mono uppercase tracking-[0.08em] font-medium flex items-center justify-center"
            style={{ background: "var(--y-bg-ink)", color: "#fff" }}
          >
            Retour à la connexion
          </Link>
        </div>
      ) : (
        <>
          <AuthHeading
            eyebrow={userType === "recruteur" ? "Espace recruteur" : "Espace candidat"}
            title="Mot de passe oublié ?"
            text="Indiquez l'email de votre compte : nous vous envoyons un lien pour en choisir un nouveau."
          />
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="block">
              <span className="block text-[13px] mb-1.5" style={{ color: "var(--y-ink-2)" }}>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="vous@exemple.com"
                className={authInputCls}
                style={authInputStyle()}
              />
            </label>
            <div className="mt-2">
              <AuthSubmit loading={isLoading} label="Envoyer le lien" loadingLabel="Envoi en cours…" />
            </div>
          </form>
          <p className="mt-6 text-[14px]" style={{ color: "var(--y-ink-3)" }}>
            Ça vous revient ?{" "}
            <Link href={loginUrl} className="font-medium hover:underline" style={{ color: "var(--y-ink)" }}>
              Se connecter
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
