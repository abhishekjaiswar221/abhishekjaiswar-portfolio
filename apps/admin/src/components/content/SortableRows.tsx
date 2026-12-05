"use client";

/* Rows put in order by dragging them by their handle, with a mouse, a finger or
   the keyboard. The new order shows at once, then is saved. */
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { TableCell } from "@/components/ui/table";
import { reorderEntries } from "@/lib/content/actions";
import { ClickableRow } from "./ClickableRow";
import { Toast } from "./Toast";

export function SortableRows<T extends { id: number; title?: string }>({
  slug,
  rows,
  children,
}: {
  slug: string;
  rows: T[];
  /* draws the table with the rows in the order given */
  children: (ordered: T[]) => React.ReactNode;
}) {
  const [order, showOrder] = useOptimistic(rows.map((row) => row.id));
  const [, startTransition] = useTransition();
  const [problem, setProblem] = useState<{ text: string; turn: number }>();
  const sensors = useSensors(
    /* a few pixels of travel first, so a press is not taken for a drag */
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const ordered = order.flatMap((id) => rows.find((r) => r.id === id) ?? []);

  /* said aloud by screen readers */
  const name = (id: UniqueIdentifier) =>
    rows.find((r) => r.id === id)?.title ?? "the entry";
  const place = (id: UniqueIdentifier) =>
    `place ${order.indexOf(Number(id)) + 1} of ${order.length}`;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${name(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${name(active.id)} is at ${place(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${name(active.id)} dropped at ${place(over.id)}.` : undefined,
    onDragCancel: ({ active }) => `${name(active.id)} was put back.`,
  };

  function drop({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const next = arrayMove(
      order,
      order.indexOf(Number(active.id)),
      order.indexOf(Number(over.id)),
    );
    startTransition(async () => {
      showOrder(next);
      let text: string | undefined;
      try {
        text = (await reorderEntries(slug, next)).problem;
      } catch (error) {
        console.error("The new order could not be saved:", error);
        text = "The new order couldn't be saved. Try again.";
      }
      setProblem((before) =>
        text ? { text, turn: (before?.turn ?? 0) + 1 } : undefined,
      );
    });
  }

  return (
    <>
      <DndContext
        /* a set id, so the server and the browser draw the same attributes */
        id={`sort-${slug}`}
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        accessibility={{ announcements }}
        onDragEnd={drop}
      >
        <SortableContext items={order} strategy={verticalListSortingStrategy}>
          {children(ordered)}
        </SortableContext>
      </DndContext>
      <Toast key={problem?.turn ?? 0} message={problem?.text ?? null} stays />
    </>
  );
}

/* a row of such a list: its handle in the first cell, then its own cells */
export function SortableRow({
  id,
  href,
  title,
  children,
}: {
  id: number;
  href: string;
  title: string;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <ClickableRow
      ref={setNodeRef}
      href={href}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={isDragging ? "bg-card relative z-10 shadow-lg" : ""}
    >
      <TableCell className="px-1">
        {/* moving entries makes no sense in part of a list */}
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${title}`}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 focus-visible:ring-3 group-data-filtering/filter:invisible flex size-11 cursor-grab touch-none items-center justify-center rounded-md outline-none active:cursor-grabbing sm:size-9"
        >
          <GripVerticalIcon aria-hidden="true" className="size-4" />
        </button>
      </TableCell>
      {children}
    </ClickableRow>
  );
}
