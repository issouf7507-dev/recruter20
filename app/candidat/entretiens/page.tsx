"use client";

import { useEffect, useMemo, useState } from "react";
import { CandidatHeader } from "@/components/candidat/CandidatHeader";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useCandidat } from "@/lib/hooks/use-candidat";
import { useCandidatures } from "@/lib/hooks/use-candidatures";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  IconCalendarEvent,
  IconVideo,
  IconPhone,
  IconBuilding,
  IconExternalLink,
  IconTrash,
  IconNotes,
  IconChevronDown,
  IconX,
} from "@tabler/icons-react";
import { toast } from "sonner";

/* eslint-disable @typescript-eslint/no-explicit-any */

type Entretien = { id: string; titre: string; dateHeure: string; type: string; lieu: string | null; statut: string };

const TYPE: Record<string, { label: string; icon: typeof IconVideo }> = {
  VISIO: { label: "Visio", icon: IconVideo },
  TELEPHONE: { label: "Téléphone", icon: IconPhone },
  PRESENTIEL: { label: "Présentiel", icon: IconBuilding },
};
const STATUT: Record<string, { label: string; style: React.CSSProperties }> = {
  PLANIFIE: { label: "Planifié", style: { background: "var(--y-primary-50)", color: "var(--y-primary-700)" } },
  REALISE: { label: "Réalisé", style: { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" } },
  ANNULE: { label: "Annulé", style: { background: "rgba(220,38,38,0.08)", color: "#dc2626" } },
};
const CAND_STATUT: Record<string, string> = { EN_ATTENTE: "En attente", EN_REVISION: "En révision", ACCEPTE: "Acceptée", REFUSE: "Non retenue" };

const fmtDay = (d: Date) => {
  const s = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const fmtTime = (d: Date) => d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

function InterviewCard({ e, offre, upcoming }: { e: Entretien; offre?: { title?: string; company?: string }; upcoming: boolean }) {
  const d = new Date(e.dateHeure);
  const T = TYPE[e.type] ?? { label: e.type, icon: IconCalendarEvent };
  const st = STATUT[e.statut] ?? STATUT.PLANIFIE;
  const isLink = e.lieu?.startsWith("http");
  return (
    <div
      className="rounded-[24px] p-4 md:p-5 flex gap-4 items-start"
      style={upcoming ? { background: "var(--y-bg-ink)" } : { background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
    >
      <div
        className="w-16 shrink-0 rounded-2xl py-2.5 text-center"
        style={upcoming ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-bg-soft)", color: "var(--y-ink-2)" }}
      >
        <div className="text-[10.5px] font-mono uppercase">{d.toLocaleDateString("fr-FR", { month: "short" })}</div>
        <div className="text-2xl font-medium leading-none tracking-[-0.04em] mt-0.5">{d.getDate()}</div>
        <div className="text-[11px] mt-1">{fmtTime(d)}</div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[16px] font-medium tracking-[-0.02em] truncate" style={{ color: upcoming ? "#fff" : "var(--y-ink)" }}>{e.titre}</div>
            <div className="text-[13px] truncate" style={{ color: upcoming ? "var(--y-lime)" : "var(--y-primary-700)" }}>
              {offre?.title}{offre?.company ? ` · ${offre.company}` : ""}
            </div>
          </div>
          {!upcoming && <span className="text-[11px] font-medium px-2.5 py-1 rounded-full shrink-0" style={st.style}>{st.label}</span>}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]" style={{ color: upcoming ? "rgba(255,255,255,0.7)" : "var(--y-ink-3)" }}>
          <span>{fmtDay(d)}</span>
          <span className="inline-flex items-center gap-1.5"><T.icon size={14} />{T.label}</span>
          {e.lieu && !isLink && <span className="truncate">{e.lieu}</span>}
        </div>
        {isLink && (
          <a
            href={e.lieu!}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em]"
            style={upcoming ? { background: "var(--y-lime)", color: "var(--y-lime-ink)" } : { background: "var(--y-bg-ink)", color: "#fff" }}
          >
            <IconExternalLink size={13} /> Rejoindre la réunion
          </a>
        )}
      </div>
    </div>
  );
}

export default function EntretiensPage() {
  const { candidat } = useCandidat();
  const { candidatures = [] } = useCandidatures(candidat?.id);
  const qc = useQueryClient();
  const list = candidatures as any[];

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newNote, setNewNote] = useState("");
  const [entretienDate, setEntretienDate] = useState<Date | undefined>(undefined);
  const [dateOpen, setDateOpen] = useState(false);

  // Tous les entretiens, toutes candidatures confondues
  const { upcoming, past } = useMemo(() => {
    const all = list.flatMap((c) => ((c.entretiens ?? []) as Entretien[]).map((e) => ({ e, offre: c.jobOffer, appId: c.id })));
    const now = Date.now();
    return {
      upcoming: all.filter(({ e }) => e.statut === "PLANIFIE" && new Date(e.dateHeure).getTime() >= now).sort((a, b) => +new Date(a.e.dateHeure) - +new Date(b.e.dateHeure)),
      past: all.filter(({ e }) => !(e.statut === "PLANIFIE" && new Date(e.dateHeure).getTime() >= now)).sort((a, b) => +new Date(b.e.dateHeure) - +new Date(a.e.dateHeure)),
    };
  }, [list]);

  // Sélection par défaut : la candidature du prochain entretien, sinon la plus récente
  useEffect(() => {
    if (!selectedId && list.length > 0) setSelectedId(upcoming[0]?.appId ?? list[0].id);
  }, [selectedId, list, upcoming]);

  const { data: notesData, isLoading: notesLoading } = useQuery({
    queryKey: ["candidature-notes", selectedId],
    queryFn: async () => {
      const res = await fetch(`/api/candidatures/${selectedId}/notes`);
      const json = await res.json();
      return json.data ?? [];
    },
    enabled: !!selectedId,
  });

  const addNote = useMutation({
    mutationFn: async ({ id, content, entretienDate }: { id: string; content: string; entretienDate?: Date }) => {
      const res = await fetch(`/api/candidatures/${id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, entretienDate: entretienDate ? entretienDate.toISOString() : null }),
      });
      if (!res.ok) throw new Error("Erreur");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["candidature-notes", selectedId] });
      setNewNote("");
      setEntretienDate(undefined);
      toast.success("Note ajoutée");
    },
  });

  const deleteNote = useMutation({
    mutationFn: async ({ appId, noteId }: { appId: string; noteId: string }) => {
      await fetch(`/api/candidatures/${appId}/notes?noteId=${noteId}`, { method: "DELETE" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["candidature-notes", selectedId] }),
  });

  const handleAddNote = () => {
    if (!selectedId || !newNote.trim()) return;
    addNote.mutate({ id: selectedId, content: newNote, entretienDate });
  };

  const selected = list.find((c) => c.id === selectedId);

  return (
    <>
      <CandidatHeader title="Entretiens & notes" />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 lg:py-10">
          <h2 className="text-[1.9rem] md:text-[2.4rem] leading-[1.05] font-medium tracking-[-0.045em]" style={{ color: "var(--y-ink)" }}>
            Entretiens & notes
          </h2>
          <p className="mt-2 text-[15px] max-w-xl" style={{ color: "var(--y-ink-2)" }}>
            Les entretiens fixés par les recruteurs, et vos notes personnelles pour vous préparer. Vos notes ne sont visibles que par vous.
          </p>

          {/* ── Entretiens ── */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section>
              <h3 className="text-[11px] font-mono uppercase tracking-[0.16em] mb-3" style={{ color: "var(--y-ink-3)" }}>
                À venir · {upcoming.length}
              </h3>
              {upcoming.length === 0 ? (
                <div className="rounded-[24px] p-6 text-[14px]" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-3)" }}>
                  Aucun entretien prévu pour le moment. Ils apparaissent ici dès qu&apos;un recruteur en planifie un.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {upcoming.map(({ e, offre }) => <InterviewCard key={e.id} e={e} offre={offre} upcoming />)}
                </div>
              )}
            </section>
            <section>
              <h3 className="text-[11px] font-mono uppercase tracking-[0.16em] mb-3" style={{ color: "var(--y-ink-3)" }}>
                Passés · {past.length}
              </h3>
              {past.length === 0 ? (
                <div className="rounded-[24px] p-6 text-[14px]" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-3)" }}>
                  Vos entretiens passés s&apos;afficheront ici.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {past.map(({ e, offre }) => <InterviewCard key={e.id} e={e} offre={offre} upcoming={false} />)}
                </div>
              )}
            </section>
          </div>

          {/* ── Carnet de notes ── */}
          <section className="mt-12">
            <div className="flex items-center gap-2 mb-4">
              <IconNotes size={18} style={{ color: "var(--y-ink)" }} />
              <h3 className="text-xl font-medium tracking-[-0.03em]" style={{ color: "var(--y-ink)" }}>Mon carnet de notes</h3>
            </div>

            {list.length === 0 ? (
              <div className="rounded-[24px] p-6 text-[14px]" style={{ background: "var(--y-bg-soft)", color: "var(--y-ink-3)" }}>
                Postulez à une offre pour pouvoir prendre des notes sur votre candidature.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-3 items-start">
                {/* Candidatures */}
                <div className="flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0">
                  {list.map((c) => {
                    const active = c.id === selectedId;
                    return (
                      <button
                        key={c.id}
                        onClick={() => setSelectedId(c.id)}
                        className="shrink-0 lg:shrink text-left rounded-[20px] p-4 min-w-[220px] lg:min-w-0 transition-colors"
                        style={active ? { background: "var(--y-bg-ink)" } : { background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
                      >
                        <div className="text-[14px] font-medium truncate" style={{ color: active ? "#fff" : "var(--y-ink)" }}>{c.jobOffer?.title ?? "—"}</div>
                        <div className="mt-0.5 flex items-center justify-between gap-2 text-[12px]" style={{ color: active ? "rgba(255,255,255,0.6)" : "var(--y-ink-3)" }}>
                          <span className="truncate">{c.jobOffer?.company ?? ""}</span>
                          <span className="shrink-0">{CAND_STATUT[c.status] ?? c.status}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Notes */}
                <div className="rounded-[28px] p-5 md:p-7" style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}>
                  <div className="text-[13px]" style={{ color: "var(--y-ink-3)" }}>Notes pour</div>
                  <div className="text-lg font-medium tracking-[-0.025em]" style={{ color: "var(--y-ink)" }}>
                    {selected?.jobOffer?.title}
                    {selected?.jobOffer?.company && <span style={{ color: "var(--y-ink-4)" }}> · {selected.jobOffer.company}</span>}
                  </div>

                  {/* Ajout */}
                  <div className="mt-5 rounded-[22px] p-3" style={{ background: "var(--y-bg-soft)" }}>
                    <textarea
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Impressions, questions posées, salaire évoqué, prochaines étapes…"
                      rows={3}
                      className="w-full resize-none bg-transparent px-2 py-1.5 text-[14.5px] leading-relaxed outline-none"
                      style={{ color: "var(--y-ink)" }}
                    />
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <Popover open={dateOpen} onOpenChange={setDateOpen}>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className="h-9 pl-3 pr-2 rounded-full text-[13px] inline-flex items-center gap-1.5"
                            style={{ background: "var(--y-bg-pure)", color: entretienDate ? "var(--y-ink)" : "var(--y-ink-3)" }}
                          >
                            <IconCalendarEvent size={14} />
                            {entretienDate ? `Entretien du ${entretienDate.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}` : "Lier à une date d'entretien"}
                            {entretienDate ? (
                              <span
                                role="button"
                                aria-label="Retirer la date"
                                onClick={(ev) => { ev.stopPropagation(); setEntretienDate(undefined); }}
                                className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-black/5"
                              >
                                <IconX size={12} />
                              </span>
                            ) : (
                              <IconChevronDown size={14} />
                            )}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 rounded-2xl" align="start">
                          <Calendar
                            mode="single"
                            selected={entretienDate}
                            captionLayout="dropdown"
                            onSelect={(date) => {
                              setEntretienDate(date);
                              setDateOpen(false);
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      <button
                        onClick={handleAddNote}
                        disabled={!newNote.trim() || addNote.isPending}
                        className="h-9 px-4 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em] font-medium disabled:opacity-40"
                        style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
                      >
                        {addNote.isPending ? "Ajout…" : "Ajouter la note"}
                      </button>
                    </div>
                  </div>

                  {/* Liste */}
                  <div className="mt-5">
                    {notesLoading ? (
                      <div className="yl-skel h-20" style={{ borderRadius: 20 }} />
                    ) : !notesData || notesData.length === 0 ? (
                      <p className="py-6 text-center text-[14px]" style={{ color: "var(--y-ink-3)" }}>Aucune note pour cette candidature.</p>
                    ) : (
                      <ol className="relative flex flex-col gap-4 pl-6">
                        <span className="absolute left-[7px] top-2 bottom-2 w-px" style={{ background: "var(--y-line-2)" }} aria-hidden="true" />
                        {notesData.map((note: any) => (
                          <li key={note.id} className="relative group">
                            <span className="absolute -left-6 top-1.5 w-[15px] h-[15px] rounded-full" style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 3px var(--y-primary)" }} />
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12px]" style={{ color: "var(--y-ink-3)" }}>
                                {new Date(note.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
                                {note.entretienDate && (
                                  <span className="ml-2 px-2 py-0.5 rounded-full text-[11px]" style={{ background: "var(--y-primary-50)", color: "var(--y-primary-700)" }}>
                                    Entretien du {new Date(note.entretienDate).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
                                  </span>
                                )}
                              </span>
                              <button
                                onClick={() => deleteNote.mutate({ appId: selectedId!, noteId: note.id })}
                                className="w-8 h-8 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-[rgba(220,38,38,0.08)]"
                                style={{ color: "#dc2626" }}
                                aria-label="Supprimer la note"
                              >
                                <IconTrash size={14} />
                              </button>
                            </div>
                            <p className="mt-1 text-[14.5px] leading-relaxed whitespace-pre-wrap" style={{ color: "var(--y-ink)" }}>{note.content}</p>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
