"use client";

import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  IconDots, IconEdit, IconPlus, IconTrash,
} from "@tabler/icons-react";
import type { KanbanCard, KanbanColumn as KanbanColumnType } from "@/lib/hooks/use-kanban";
import { KanbanCardItem } from "./KanbanCardItem";

/** Les couleurs de colonne sont stockées en classes Tailwind : on en tire une pastille. */
const COLUMN_DOTS: Record<string, string> = {
  gray: "#9893A8", blue: "#5B8DEF", green: "#3FB984", yellow: "#E8B931",
  red: "#e5484d", purple: "#a590ff", pink: "#E86BA8", orange: "#F08A3C",
};
const columnDot = (cls?: string) => COLUMN_DOTS[/bg-(\w+)-/.exec(cls ?? "")?.[1] ?? "gray"] ?? COLUMN_DOTS.gray;

const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  EN_REVISION: "En révision",
  ACCEPTE: "Accepté",
  REFUSE: "Refusé",
};

interface Props {
  column: KanbanColumnType & { titre: string; couleur: string };
  index: number;
  draggedCard: { id: string; fromColonne: string } | null;
  draggedColumn: { id: string; index: number } | null;
  onCardDragStart: (e: React.DragEvent, cardId: string, columnId: string) => void;
  onCardDragEnd: () => void;
  onCardDrop: (e: React.DragEvent, columnId: string) => void;
  onCardClick: (card: KanbanCard, columnId: string) => void;
  onCardDelete: (card: KanbanCard) => void;
  onCardArchive: (card: KanbanCard) => void;
  onColumnDragStart: (e: React.DragEvent, columnId: string, index: number) => void;
  onColumnDragEnd: () => void;
  onColumnDrop: (e: React.DragEvent, targetIndex: number) => void;
  onEditColumn: (column: KanbanColumnType) => void;
  onDeleteColumn: (column: KanbanColumnType) => void;
  onAddCard: (columnId: string) => void;
}

export function KanbanColumn({
  column, index, draggedCard, draggedColumn,
  onCardDragStart, onCardDragEnd, onCardDrop,
  onCardClick, onCardDelete, onCardArchive,
  onColumnDragStart, onColumnDragEnd, onColumnDrop,
  onEditColumn, onDeleteColumn, onAddCard,
}: Props) {
  const isDraggingOver = !!draggedCard && draggedCard.fromColonne !== column.id;
  const isBeingDragged = draggedColumn?.id === column.id;
  const isDropTarget = !!draggedColumn && draggedColumn.index !== index;
  const cardCount = column.cards?.length ?? 0;
  const isOverLimit = !!column.maxCards && cardCount > column.maxCards;

  const dot = columnDot(column.couleur);
  const iconBtn = "w-7 h-7 rounded-full inline-flex items-center justify-center transition-colors hover:bg-[var(--y-bg-pure)]";

  return (
    <div
      className={`flex flex-col gap-2.5 rounded-[24px] p-2.5 w-[300px] min-w-[300px] transition-all duration-150 ${isBeingDragged ? "opacity-50 scale-95" : ""}`}
      style={{
        background: "var(--y-bg-soft)",
        boxShadow: isDraggingOver || isDropTarget ? "inset 0 0 0 2px var(--y-primary)" : "none",
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
      }}
      onDrop={(e) => {
        onCardDrop(e, column.id);
        onColumnDrop(e, index);
      }}
    >
      {/* En-tête de colonne */}
      <div
        className="flex items-center justify-between gap-2 pl-2.5 pr-1 pt-1.5 cursor-grab active:cursor-grabbing"
        draggable
        onDragStart={(e) => onColumnDragStart(e, column.id, index)}
        onDragEnd={onColumnDragEnd}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: dot }} />
          <span className="text-[14px] font-medium truncate" style={{ color: "var(--y-ink)" }}>{column.titre}</span>
          <span
            className="h-5 min-w-5 px-1.5 rounded-full text-[11px] tabular-nums inline-flex items-center justify-center shrink-0"
            style={isOverLimit ? { background: "#e5484d", color: "#fff" } : { background: "var(--y-bg-pure)", color: "var(--y-ink-3)" }}
            title={column.maxCards ? `Limite : ${column.maxCards} cartes` : undefined}
          >
            {column.maxCards ? `${cardCount}/${column.maxCards}` : cardCount}
          </span>
        </div>
        <div className="flex items-center shrink-0" style={{ color: "var(--y-ink-3)" }}>
          <button onClick={() => onAddCard(column.id)} className={iconBtn} aria-label="Ajouter une carte" title="Ajouter une carte">
            <IconPlus size={15} />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={iconBtn} onClick={(e) => e.stopPropagation()} aria-label="Options de la colonne">
                <IconDots size={15} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onAddCard(column.id)}>
                <IconPlus className="h-4 w-4 mr-2" /> Ajouter une carte
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEditColumn(column)}>
                <IconEdit className="h-4 w-4 mr-2" /> Modifier
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => onDeleteColumn(column)}>
                <IconTrash className="h-4 w-4 mr-2" /> Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {column.mappedStatus && (
        <p className="px-2.5 -mt-1 text-[11.5px]" style={{ color: "var(--y-ink-3)" }}>
          Statut appliqué : {STATUS_LABELS[column.mappedStatus] || column.mappedStatus}
        </p>
      )}

      {/* Cartes */}
      <div className="flex flex-col gap-2 flex-1 min-h-[60px]">
        {column.cards && column.cards.length > 0 ? (
          column.cards.map((card) => (
            <KanbanCardItem
              key={card.id}
              card={card}
              onDragStart={(e) => onCardDragStart(e, card.id, column.id)}
              onDragEnd={onCardDragEnd}
              onClick={() => onCardClick(card, column.id)}
              onDelete={() => onCardDelete(card)}
              onArchive={() => onCardArchive(card)}
            />
          ))
        ) : (
          <div
            className="rounded-[18px] p-4 text-center text-[13px] min-h-[72px] flex items-center justify-center"
            style={{ border: "1.5px dashed var(--y-line-2)", color: "var(--y-ink-3)" }}
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => onCardDrop(e, column.id)}
          >
            {isDraggingOver ? "Déposer ici" : "Glissez une carte ici"}
          </div>
        )}
      </div>

      <button
        className="h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-[12.5px] transition-colors hover:bg-[var(--y-bg-pure)]"
        style={{ color: "var(--y-ink-3)" }}
        onClick={() => onAddCard(column.id)}
      >
        <IconPlus size={14} /> Ajouter une carte
      </button>
    </div>
  );
}
