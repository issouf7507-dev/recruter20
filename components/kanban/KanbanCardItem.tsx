"use client";

import { RecAvatar, RecStatus } from "@/components/recruteur/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  IconArchive,
  IconCalendar,
  IconCalendarEvent,
  IconCircleCheck,
  IconDots,
  IconEye,
  IconMessageCircle,
  IconPaperclip,
  IconTrash,
} from "@tabler/icons-react";
import type { KanbanCard } from "@/lib/hooks/use-kanban";

const PRIORITY_STYLES: Record<string, { bg: string; fg: string }> = {
  urgent: { bg: "rgba(229,72,77,0.14)", fg: "#e5484d" },
  high: { bg: "rgba(240,138,60,0.16)", fg: "#d9731f" },
  medium: { bg: "var(--y-primary-50)", fg: "var(--y-primary-700)" },
  low: { bg: "var(--y-bg-soft)", fg: "var(--y-ink-3)" },
};

const PRIORITY_LABELS: Record<string, string> = {
  urgent: "Urgent", high: "Haute", medium: "Moyenne", low: "Basse",
};


function formatDate(date: Date | string) {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  } catch {
    return "";
  }
}

function formatEntretienDate(date: Date | string) {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

interface Props {
  card: KanbanCard;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  onClick: () => void;
  onDelete: () => void;
  onArchive: () => void;
}

export function KanbanCardItem({ card, onDragStart, onDragEnd, onClick, onDelete, onArchive }: Props) {
  const app = card.application;
  const isLinked = !!app;

  const candidatName = isLinked
    ? app.candidat?.user?.name ||
      `${app.candidat?.prenom || ""} ${app.candidat?.nom || ""}`.trim() ||
      "Candidat"
    : null;

  const checklistDone = card.checklist?.filter((c) => c.isDone).length ?? 0;
  const checklistTotal = card.checklist?.length ?? 0;

  const upcomingEntretien = app?.entretiens?.find((e) => e.statut === "PLANIFIE");

  const chip = "h-6 px-2 rounded-full text-[11.5px] font-medium inline-flex items-center";
  const meta = "inline-flex items-center gap-1 text-[12px]";

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className="rounded-[18px] p-3.5 flex flex-col gap-2.5 cursor-pointer select-none group transition-shadow hover:shadow-[var(--y-shadow-md)]"
      style={{ background: "var(--y-bg-pure)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
    >
      {isLinked ? (
        <>
          <div className="flex items-center gap-2.5">
            <RecAvatar name={candidatName ?? "?"} image={app.candidat?.user?.image} size={34} />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium leading-tight truncate" style={{ color: "var(--y-ink)" }}>{candidatName}</p>
              <p className="text-[12px] truncate mt-0.5" style={{ color: "var(--y-ink-3)" }}>{app.jobOffer?.title}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            <RecStatus status={app.status} />
            {card.labels?.slice(0, 2).map((lp) => (
              <span key={lp.id} className={chip} style={{ background: lp.label?.color || "var(--y-primary)", color: "#fff" }}>
                {lp.label?.name}
              </span>
            ))}
          </div>
        </>
      ) : (
        <>
          {(card.priority || (card.labels?.length ?? 0) > 0) && (
            <div className="flex flex-wrap gap-1">
              {card.priority && PRIORITY_STYLES[card.priority] && (
                <span className={chip} style={{ background: PRIORITY_STYLES[card.priority].bg, color: PRIORITY_STYLES[card.priority].fg }}>
                  {PRIORITY_LABELS[card.priority] || card.priority}
                </span>
              )}
              {card.labels?.slice(0, 3).map((lp) => (
                <span key={lp.id} className={chip} style={{ background: lp.label?.color || "var(--y-primary)", color: "#fff" }}>
                  {lp.label?.name}
                </span>
              ))}
            </div>
          )}
          <p className="text-[14px] font-medium leading-snug line-clamp-2" style={{ color: "var(--y-ink)" }}>{card.title}</p>
          {card.description && (
            <p className="text-[12.5px] line-clamp-2" style={{ color: "var(--y-ink-3)" }}>{card.description}</p>
          )}
        </>
      )}

      {/* Pied de carte */}
      <div className="flex items-center justify-between gap-2 pt-2.5" style={{ borderTop: "1px solid var(--y-line)" }}>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1" style={{ color: "var(--y-ink-3)" }}>
          {card.members && card.members.length > 0 && (
            <div className="flex -space-x-1.5">
              {card.members.slice(0, 3).map((m) => (
                <span key={m.id} className="rounded-full" style={{ boxShadow: "0 0 0 2px var(--y-bg-pure)" }}>
                  <RecAvatar name={m.user?.name ?? "?"} image={m.user?.image} size={20} neutral />
                </span>
              ))}
            </div>
          )}
          {card.dueDates && card.dueDates.length > 0 && (
            <span className={meta} style={new Date(card.dueDates[0].dueAt) < new Date() ? { color: "#e5484d" } : undefined}>
              <IconCalendar size={12} /> {formatDate(card.dueDates[0].dueAt)}
            </span>
          )}
          {upcomingEntretien && (
            <span className={`${meta} font-medium`} style={{ color: "var(--y-primary-700)" }}>
              <IconCalendarEvent size={12} /> {formatEntretienDate(upcomingEntretien.dateHeure)}
            </span>
          )}
          {card.notes && card.notes.length > 0 && (
            <span className={meta}><IconMessageCircle size={12} /> {card.notes.length}</span>
          )}
          {checklistTotal > 0 && (
            <span className={meta} style={checklistDone === checklistTotal ? { color: "var(--y-ink)" } : undefined}>
              <IconCircleCheck size={12} /> {checklistDone}/{checklistTotal}
            </span>
          )}
          {card.attachments && card.attachments.length > 0 && (
            <span className={meta}><IconPaperclip size={12} /> {card.attachments.length}</span>
          )}
          {!card.members?.length && !card.dueDates?.length && !upcomingEntretien && !card.notes?.length && !checklistTotal && !card.attachments?.length && (
            <span className="text-[12px]">Ouvrir pour ajouter des notes</span>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="w-7 h-7 rounded-full inline-flex items-center justify-center opacity-60 group-hover:opacity-100 transition-opacity hover:bg-[var(--y-bg-soft)]"
              style={{ color: "var(--y-ink-2)" }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Options de la carte"
            >
              <IconDots size={15} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onClick(); }}>
              <IconEye className="h-4 w-4 mr-2" />
              Voir les détails
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onArchive(); }}>
              <IconArchive className="h-4 w-4 mr-2" />
              Archiver
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={(e) => { e.stopPropagation(); onDelete(); }}>
              <IconTrash className="h-4 w-4 mr-2" />
              Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
