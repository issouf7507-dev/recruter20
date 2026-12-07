"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { ChevronDownIcon, Eye, EyeOff, Check } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import AuthShell, { AuthHeading, AuthSubmit, AuthTopLink, authInputCls, authInputStyle } from "./AuthShell";

// ─── Schemas ──────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z.string().email("L'email n'est pas valide"),
  password: z.string().min(6, "Minimum 6 caractères"),
});

const registerCandidatSchema = z
  .object({
    firstName: z.string().min(1, "Le prénom est requis"),
    lastName: z.string().min(1, "Le nom est requis"),
    email: z.string().email("L'email n'est pas valide"),
    password: z.string().min(6, "Minimum 6 caractères"),
    confirmPassword: z.string().min(1, "Requis"),
    phone: z.string().optional(),
    dateNaissance: z.date().optional(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

const registerRecruteurSchema = z
  .object({
    firstName: z.string().min(1, "Le prénom est requis"),
    lastName: z.string().min(1, "Le nom est requis"),
    email: z.string().email("L'email n'est pas valide"),
    password: z.string().min(6, "Minimum 6 caractères"),
    confirmPassword: z.string().min(1, "Requis"),
    companyName: z.string().min(1, "Le nom de l'entreprise est requis"),
    phone: z.string().optional(),
    typeUser: z.enum(["RECRUTEUR", "COLLABORATEUR", "CANDIDAT"]).optional(),
    dateNaissance: z.date().optional(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

// ─── Force du mot de passe ────────────────────────────────────────────
function getStrength(v: string): { score: number; label: string } {
  let score = 0;
  if (v.length >= 8) score++;
  if (v.length >= 12) score++;
  if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
  if (/[0-9]/.test(v) && /[^A-Za-z0-9]/.test(v)) score++;
  const labels = ["faible", "faible", "moyenne", "forte"];
  return { score, label: score === 0 ? "—" : labels[score - 1] };
}

// ─── Champ ────────────────────────────────────────────────────────────
function Field({ label, hint, error, right, children }: { label: string; hint?: string; error?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between mb-1.5">
        <span className="text-[13px]" style={{ color: "var(--y-ink-2)" }}>
          {label} {hint && <span style={{ color: "var(--y-ink-4)" }}>{hint}</span>}
        </span>
        {right}
      </span>
      {children}
      {error && <span className="block mt-1.5 text-[12px]" style={{ color: "#dc2626" }}>{error}</span>}
    </label>
  );
}

function PasswordInput({ show, onToggle, error, ...rest }: React.ComponentProps<"input"> & { show: boolean; onToggle: () => void; error?: boolean }) {
  return (
    <div className="relative">
      <input {...rest} type={show ? "text" : "password"} className={`${authInputCls} pr-12`} style={authInputStyle(error)} />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5"
        style={{ color: "var(--y-ink-3)" }}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────
interface AuthFormProps {
  type: "login" | "register";
  userType: "candidat" | "recruteur";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export default function AuthForm({ type, userType, onSubmit, isLoading = false }: AuthFormProps) {
  const schema = type === "login" ? loginSchema : userType === "recruteur" ? registerRecruteurSchema : registerCandidatSchema;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<any>({
    resolver: zodResolver(schema),
  });

  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [dateValue, setDateValue] = useState<Date | undefined>(undefined);

  const pwValue: string = watch("password") ?? "";
  const strength = getStrength(pwValue);
  const segColor = (i: number) => {
    if (i >= strength.score) return "var(--y-line-2)";
    return strength.score <= 2 ? "#dc2626" : strength.score === 3 ? "#d97706" : "var(--y-ink)";
  };

  const isLogin = type === "login";
  const isRecruteur = userType === "recruteur";
  const err = (k: string) => errors[k]?.message as string | undefined;
  const action = isLogin ? "login" : "register";

  const notes = isLogin
    ? []
    : isRecruteur
      ? ["Plan Découverte gratuit, sans carte bancaire", "Un code de vérification vous sera envoyé par email"]
      : ["Gratuit pour les candidats", "Un code de vérification vous sera envoyé par email"];

  return (
    <AuthShell
      userType={userType}
      topRight={
        <AuthTopLink
          href={`/auth/${userType}/${isLogin ? "register" : "login"}`}
          hint={isLogin ? "Pas encore de compte ?" : "Déjà un compte ?"}
          label={isLogin ? "Créer un compte" : "Se connecter"}
        />
      }
    >
      {/* Choix candidat / recruteur */}
      <div className="grid grid-cols-2 p-1 rounded-full mb-8" style={{ background: "var(--y-bg-soft)" }} role="tablist" aria-label="Type de compte">
        {(["candidat", "recruteur"] as const).map((t) => {
          const active = t === userType;
          return (
            <Link
              key={t}
              href={`/auth/${t}/${action}`}
              role="tab"
              aria-selected={active}
              className="h-10 rounded-full flex items-center justify-center text-[13px] font-medium transition-colors"
              style={active ? { background: "var(--y-bg-ink)", color: "#fff" } : { color: "var(--y-ink-2)" }}
            >
              {t === "candidat" ? "Je cherche un emploi" : "Je recrute"}
            </Link>
          );
        })}
      </div>

      <AuthHeading
        eyebrow={isRecruteur ? "Espace recruteur" : "Espace candidat"}
        title={isLogin ? "Content de vous revoir" : "Créer votre compte"}
        text={
          isLogin
            ? isRecruteur
              ? "Retrouvez vos offres, vos candidats et votre équipe."
              : "Retrouvez vos candidatures et les offres qui vous correspondent."
            : isRecruteur
              ? "Publiez votre première offre en quelques minutes."
              : "Quelques informations, et vous pourrez postuler en un clic."
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        {!isLogin && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Prénom" error={err("firstName")}>
                <input className={authInputCls} style={authInputStyle(!!err("firstName"))} type="text" placeholder="Aïcha" autoComplete="given-name" {...register("firstName")} />
              </Field>
              <Field label="Nom" error={err("lastName")}>
                <input className={authInputCls} style={authInputStyle(!!err("lastName"))} type="text" placeholder="Koné" autoComplete="family-name" {...register("lastName")} />
              </Field>
            </div>

            {isRecruteur && (
              <Field label="Entreprise" error={err("companyName")}>
                <input className={authInputCls} style={authInputStyle(!!err("companyName"))} type="text" placeholder="Nom de votre entreprise" autoComplete="organization" {...register("companyName")} />
              </Field>
            )}
          </>
        )}

        <Field label={isRecruteur && !isLogin ? "Email professionnel" : "Email"} error={err("email")}>
          <input className={authInputCls} style={authInputStyle(!!err("email"))} type="email" placeholder={isRecruteur ? "vous@entreprise.ci" : "vous@exemple.com"} autoComplete="email" {...register("email")} />
        </Field>

        <Field
          label="Mot de passe"
          error={err("password")}
          right={
            isLogin ? (
              <Link href={`/auth/${userType}/forgot-password`} className="text-[13px] font-medium hover:underline" style={{ color: "var(--y-primary-700)" }}>
                Mot de passe oublié ?
              </Link>
            ) : undefined
          }
        >
          <PasswordInput
            show={showPw}
            onToggle={() => setShowPw(!showPw)}
            error={!!err("password")}
            placeholder={isLogin ? "Votre mot de passe" : "6 caractères minimum"}
            autoComplete={isLogin ? "current-password" : "new-password"}
            {...register("password")}
          />
        </Field>
        {!isLogin && pwValue && (
          <div className="flex items-center gap-1 -mt-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-1 flex-1 rounded-full transition-colors" style={{ background: segColor(i) }} />
            ))}
            <span className="ml-2 text-[12px] whitespace-nowrap" style={{ color: "var(--y-ink-3)" }}>Force {strength.label}</span>
          </div>
        )}

        {!isLogin && (
          <>
            <Field label="Confirmer le mot de passe" error={err("confirmPassword")}>
              <PasswordInput
                show={showConfirm}
                onToggle={() => setShowConfirm(!showConfirm)}
                error={!!err("confirmPassword")}
                placeholder="Le même, une seconde fois"
                autoComplete="new-password"
                {...register("confirmPassword")}
              />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <Field label="Téléphone" hint="(facultatif)" error={err("phone")}>
                <input className={authInputCls} style={authInputStyle(!!err("phone"))} type="tel" placeholder="+225 07 00 00 00 00" autoComplete="tel" {...register("phone")} />
              </Field>
              <div>
                <span className="block text-[13px] mb-1.5 whitespace-nowrap" style={{ color: "var(--y-ink-2)" }}>
                  {isRecruteur ? "Date de création" : "Date de naissance"} <span style={{ color: "var(--y-ink-4)" }}>(facultatif)</span>
                </span>
                <Popover open={dateOpen} onOpenChange={setDateOpen}>
                  <PopoverTrigger asChild>
                    <button type="button" className={`${authInputCls} flex items-center justify-between text-left`} style={{ ...authInputStyle(), color: dateValue ? "var(--y-ink)" : "var(--y-ink-4)" }}>
                      {dateValue ? dateValue.toLocaleDateString("fr-FR") : "jj/mm/aaaa"}
                      <ChevronDownIcon size={15} style={{ color: "var(--y-ink-3)" }} />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto overflow-hidden rounded-2xl" align="start">
                    <Calendar
                      mode="single"
                      selected={dateValue}
                      fromYear={1900}
                      toYear={new Date().getFullYear()}
                      captionLayout="dropdown"
                      {...register("dateNaissance", { valueAsDate: true })}
                      onSelect={(date: Date | undefined) => {
                        if (date) {
                          setDateValue(date);
                          setValue("dateNaissance", date);
                          setDateOpen(false);
                        }
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </>
        )}

        <div className="mt-2">
          <AuthSubmit
            loading={isLoading}
            label={isLogin ? "Se connecter" : "Créer mon compte"}
            loadingLabel={isLogin ? "Connexion…" : "Création…"}
          />
        </div>
      </form>

      {notes.length > 0 && (
        <ul className="mt-6 flex flex-col gap-2">
          {notes.map((n) => (
            <li key={n} className="flex items-center gap-2.5 text-[13px]" style={{ color: "var(--y-ink-3)" }}>
              <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}>
                <Check size={10} strokeWidth={3} />
              </span>
              {n}
            </li>
          ))}
        </ul>
      )}
    </AuthShell>
  );
}
