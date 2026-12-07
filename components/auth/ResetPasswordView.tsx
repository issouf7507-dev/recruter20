"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Check } from "lucide-react";
import { toast } from "sonner";
import AuthShell, { AuthHeading, AuthSubmit, AuthTopLink, authInputCls, authInputStyle, type AuthUserType } from "./AuthShell";

const RULES = [
  { label: "8 caractères minimum", test: (p: string) => p.length >= 8 },
  { label: "Une majuscule et une minuscule", test: (p: string) => /[A-Z]/.test(p) && /[a-z]/.test(p) },
  { label: "Un chiffre", test: (p: string) => /[0-9]/.test(p) },
  { label: "Un caractère spécial", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

/** Choix d'un nouveau mot de passe via le lien reçu par email — partagé candidat / recruteur. */
export default function ResetPasswordView({ userType }: { userType: AuthUserType }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginUrl = `/auth/${userType}/login`;
  const forgotUrl = `/auth/${userType}/forgot-password`;

  useEffect(() => {
    const tokenParam = searchParams.get("token");
    const error = searchParams.get("error");

    if (error === "INVALID_TOKEN") {
      toast.error("Le lien de réinitialisation est invalide ou a expiré.");
      router.push(forgotUrl);
    } else if (!tokenParam) {
      toast.error("Token manquant");
      router.push(loginUrl);
    } else {
      setToken(tokenParam);
    }
  }, [searchParams, router, forgotUrl, loginUrl]);

  const mismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 8) {
      toast.error("Le mot de passe doit contenir au moins 8 caractères");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas");
      return;
    }
    if (!token) {
      toast.error("Token invalide");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Lien invalide ou expiré");
        if (res.status === 400) setTimeout(() => router.push(forgotUrl), 2000);
        return;
      }

      toast.success("Mot de passe réinitialisé avec succès !");
      setTimeout(() => router.push(loginUrl), 2000);
    } catch {
      toast.error("Erreur lors de la réinitialisation. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell userType={userType} topRight={<AuthTopLink href={loginUrl} label="Se connecter" />}>
      <AuthHeading
        eyebrow={userType === "recruteur" ? "Espace recruteur" : "Espace candidat"}
        title="Nouveau mot de passe"
        text="Choisissez un mot de passe que vous n'utilisez pas ailleurs."
      />
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="block">
          <span className="block text-[13px] mb-1.5" style={{ color: "var(--y-ink-2)" }}>Nouveau mot de passe</span>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="8 caractères minimum"
              className={`${authInputCls} pr-12`}
              style={authInputStyle()}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5"
              style={{ color: "var(--y-ink-3)" }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>

        {/* Critères en direct */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 -mt-1">
          {RULES.map((r) => {
            const ok = r.test(password);
            return (
              <li key={r.label} className="flex items-center gap-2 text-[12.5px]" style={{ color: ok ? "var(--y-ink)" : "var(--y-ink-3)" }}>
                <span
                  className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors"
                  style={ok ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { boxShadow: "inset 0 0 0 1.5px var(--y-line-2)" }}
                >
                  {ok && <Check size={10} strokeWidth={3} />}
                </span>
                {r.label}
              </li>
            );
          })}
        </ul>

        <label className="block">
          <span className="block text-[13px] mb-1.5" style={{ color: "var(--y-ink-2)" }}>Confirmer le mot de passe</span>
          <input
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            placeholder="Le même, une seconde fois"
            className={authInputCls}
            style={authInputStyle(mismatch)}
          />
          {mismatch && <span className="block mt-1.5 text-[12px]" style={{ color: "#dc2626" }}>Les mots de passe ne correspondent pas</span>}
        </label>

        <div className="mt-2">
          <AuthSubmit loading={isLoading} disabled={!token} label="Enregistrer" loadingLabel="Enregistrement…" />
        </div>
      </form>
    </AuthShell>
  );
}
