"use client";

import { useState } from "react";
import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { ProfilSection, STATUTS_DISPONIBILITE, DONNEES_PREDEFINIES } from "@/components/public/candidat-sections/ProfilSection";
import { profilPct } from "@/components/candidat/ProfilCompletion";
import { useCandidat } from "@/lib/hooks/use-candidat";
import { IconShare, IconPrinter, IconExternalLink, IconMapPin, IconCheck } from "@tabler/icons-react";
import { toast } from "sonner";

export default function CandidatProfilPage() {
  const { candidat } = useCandidat();
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    if (!candidat?.id) return;
    const url = `${window.location.origin}/profil/${candidat.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Lien copié dans le presse-papiers");
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => window.print();

  const nom = [candidat?.prenom, candidat?.nom].filter(Boolean).join(" ") || "Votre profil";
  const initiales = ((candidat?.prenom?.[0] ?? "") + (candidat?.nom?.[0] ?? "")).toUpperCase() || "?";
  const domaine = DONNEES_PREDEFINIES.find((d) => d.value === candidat?.domaine)?.label ?? candidat?.domaine;
  const statut = STATUTS_DISPONIBILITE.find((s) => s.value === candidat?.statut)?.label;
  const lieu = [candidat?.ville, candidat?.pays].filter(Boolean).join(", ");
  const pct = candidat ? profilPct(candidat) : 0;

  const actionCls = "h-10 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors";

  return (
    <>
      <CandidatHeader title="Mon profil" />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          {/* ── Carte d'identité ── */}
          <section className="rounded-[32px] p-6 md:p-8 relative overflow-hidden print:hidden" style={{ background: "var(--y-bg-ink)" }}>
            <div className="yl-orb" style={{ width: 360, height: 360, top: -180, right: -100, background: "rgba(165,144,255,0.3)" }} />
            <div className="relative flex flex-col md:flex-row md:items-center gap-6">
              {candidat?.image ? (
                <img src={candidat.image} alt="" className="w-24 h-24 rounded-full object-cover shrink-0" style={{ boxShadow: "0 0 0 4px var(--y-lime)" }} />
              ) : (
                <span className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-medium shrink-0" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                  {initiales}
                </span>
              )}
              <div className="flex-1 min-w-0">
                <h2 className="text-[2rem] md:text-[2.4rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "#fff" }}>{nom}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {domaine && <span className="text-[13px] px-3 py-1 rounded-full" style={{ background: "rgba(255,255,255,0.1)", color: "#fff" }}>{domaine}</span>}
                  {lieu && (
                    <span className="inline-flex items-center gap-1 text-[13px] px-3 py-1 rounded-full" style={{ background: "rgba(255,255,255,0.1)", color: "#fff" }}>
                      <IconMapPin size={13} /> {lieu}
                    </span>
                  )}
                  {statut && (
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium px-3 py-1 rounded-full" style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--y-lime-ink)" }} /> {statut}
                    </span>
                  )}
                </div>
              </div>
              <div className="md:text-right shrink-0">
                <div className="text-[11px] font-mono uppercase tracking-[0.14em]" style={{ color: "rgba(255,255,255,0.55)" }}>Profil complété</div>
                <div className="mt-1 text-4xl font-medium tracking-[-0.045em]" style={{ color: pct === 100 ? "var(--y-lime)" : "#fff" }}>{pct}%</div>
                <div className="mt-2 h-1.5 w-40 md:ml-auto rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.12)" }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--y-lime)" }} />
                </div>
              </div>
            </div>

            <div className="relative mt-6 pt-6 flex flex-wrap gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
              <button onClick={handleShare} className={actionCls} style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}>
                {copied ? <IconCheck size={14} /> : <IconShare size={14} />}
                {copied ? "Lien copié" : "Partager mon profil"}
              </button>
              {candidat?.id && (
                <a href={`/profil/${candidat.id}`} target="_blank" rel="noopener noreferrer" className={`${actionCls} hover:bg-white/10`} style={{ color: "#fff", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.3)" }}>
                  <IconExternalLink size={14} /> Version publique
                </a>
              )}
              <button onClick={handlePrint} className={`${actionCls} hover:bg-white/10`} style={{ color: "#fff", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.3)" }}>
                <IconPrinter size={14} /> Exporter en PDF
              </button>
            </div>
          </section>

          <div className="mt-4 flex flex-col gap-4">
            <ProfilSection candidat={candidat} />
          </div>
        </div>
      </div>
    </>
  );
}
