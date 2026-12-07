"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { IconMailCheck, IconLoader, IconRefresh } from "@tabler/icons-react";
import AuthShell, { AuthHeading, AuthSubmit, AuthTopLink } from "@/components/auth/AuthShell";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const type = searchParams.get("type") || "candidat";

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const loginUrl = type === "recruteur" ? "/auth/recruteur/login" : "/auth/candidat/login";

  useEffect(() => {
    if (!email) {
      router.push(loginUrl);
      return;
    }
    sendCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const sendCode = async () => {
    if (isSending || countdown > 0) return;
    setIsSending(true);
    try {
      const res = await fetch("/api/auth/send-verification-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'envoi du code");
      } else {
        toast.success("Code envoyé ! Vérifiez votre boîte email.");
        setCountdown(60);
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setIsSending(false);
    }
  };

  const handleInput = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newCode = [...code];
    for (let i = 0; i < pasted.length; i++) newCode[i] = pasted[i];
    setCode(newCode);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async () => {
    const fullCode = code.join("");
    if (fullCode.length !== 6) {
      toast.error("Entrez les 6 chiffres du code");
      return;
    }
    setIsVerifying(true);
    try {
      const res = await fetch("/api/auth/verify-email-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: fullCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Code invalide");
        setCode(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      } else {
        toast.success("Email vérifié ! Vous pouvez vous connecter.");
        setTimeout(() => router.push(loginUrl), 1500);
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setIsVerifying(false);
    }
  };

  const maskedEmail = email
    ? email.replace(/(.{2})(.*)(?=@)/, (_, a, b) => a + "*".repeat(b.length))
    : "";

  const complete = code.join("").length === 6;
  const userType = type === "recruteur" ? "recruteur" : "candidat";

  return (
    <AuthShell userType={userType} topRight={<AuthTopLink href={loginUrl} label="Se connecter" />}>
      <div className="w-14 h-14 rounded-full flex items-center justify-center mb-6" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
        <IconMailCheck size={26} />
      </div>
      <AuthHeading
        eyebrow="Dernière étape"
        title="Vérifiez votre email"
        text={
          <>
            Saisissez le code à 6 chiffres envoyé à <b style={{ color: "var(--y-ink)" }}>{maskedEmail}</b>.
          </>
        }
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleVerify();
        }}
      >
        <div className="grid grid-cols-6 gap-2" onPaste={handlePaste}>
          {code.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Chiffre ${i + 1}`}
              maxLength={1}
              value={digit}
              onChange={(e) => handleInput(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="h-14 md:h-16 w-full rounded-2xl text-center text-2xl font-medium tabular-nums outline-none transition-shadow focus:shadow-[inset_0_0_0_2px_var(--y-ink)]"
              style={{
                background: digit ? "var(--y-bg-pure)" : "var(--y-bg-soft)",
                color: "var(--y-ink)",
                boxShadow: digit ? "inset 0 0 0 1.5px var(--y-line-2)" : undefined,
              }}
            />
          ))}
        </div>

        <div className="mt-6">
          <AuthSubmit loading={isVerifying} disabled={!complete} label="Vérifier mon email" loadingLabel="Vérification…" />
        </div>
      </form>

      <div className="mt-6 rounded-2xl p-4 flex items-center justify-between gap-3" style={{ background: "var(--y-bg-soft)" }}>
        <span className="text-[14px]" style={{ color: "var(--y-ink-2)" }}>Pas reçu le code ?</span>
        <button
          type="button"
          onClick={sendCode}
          disabled={isSending || countdown > 0}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] disabled:opacity-60"
          style={{ background: countdown > 0 ? "transparent" : "var(--y-bg-ink)", color: countdown > 0 ? "var(--y-ink-3)" : "#fff" }}
        >
          {isSending ? <IconLoader size={13} className="animate-spin" /> : <IconRefresh size={13} />}
          {countdown > 0 ? `Renvoyer dans ${countdown} s` : "Renvoyer"}
        </button>
      </div>
      <p className="mt-4 text-[13px]" style={{ color: "var(--y-ink-3)" }}>
        Pensez à regarder dans vos spams. Le code arrive en général en moins d&apos;une minute.
      </p>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailContent />
    </Suspense>
  );
}
