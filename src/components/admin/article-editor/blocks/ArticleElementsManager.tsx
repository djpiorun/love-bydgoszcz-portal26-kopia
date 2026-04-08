import { useState } from "react";
import { GripVertical, Eye, EyeOff, Lock, ChevronUp, ChevronDown } from "lucide-react";
import type { ArticleElement } from "@/components/admin/article-editor/types/articleEditorTypes";

// Visual mini-preview for each element type
function ElementPreview({ id }: { id: string }) {
  switch (id) {
    case "image":
      return (
        <div className="w-full h-10 rounded-md bg-muted/60 border border-border flex items-center justify-center overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-muted to-muted/40 flex items-center justify-center">
            <div className="w-6 h-4 rounded bg-muted-foreground/20 flex items-center justify-center">
              <div className="w-3 h-2 rounded-sm bg-muted-foreground/30" />
            </div>
          </div>
        </div>
      );
    case "author":
      return (
        <div className="w-full rounded-md border border-border bg-card px-2 py-1.5 flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-primary/20 flex-shrink-0" />
          <div className="flex-1 space-y-0.5">
            <div className="h-1.5 bg-foreground/20 rounded w-16" />
            <div className="h-1 bg-muted-foreground/20 rounded w-10" />
          </div>
        </div>
      );
    case "excerpt":
      return (
        <div className="w-full rounded-md border-l-2 border-primary/40 bg-muted/30 px-2 py-1.5">
          <div className="space-y-1">
            <div className="h-1.5 bg-foreground/20 rounded w-full" />
            <div className="h-1.5 bg-foreground/15 rounded w-4/5" />
            <div className="h-1.5 bg-foreground/10 rounded w-3/5" />
          </div>
        </div>
      );
    case "content":
      return (
        <div className="w-full rounded-md border border-border bg-background px-2 py-1.5">
          <div className="space-y-1">
            <div className="h-1.5 bg-foreground/20 rounded w-full" />
            <div className="h-1.5 bg-foreground/15 rounded w-full" />
            <div className="h-1.5 bg-foreground/15 rounded w-4/5" />
            <div className="h-1.5 bg-foreground/10 rounded w-full" />
            <div className="h-1.5 bg-foreground/10 rounded w-3/4" />
          </div>
        </div>
      );
    case "source":
      return (
        <div className="w-full rounded-md border border-border/50 bg-muted/20 px-2 py-1 flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-muted-foreground/30 flex-shrink-0" />
          <div className="h-1.5 bg-muted-foreground/20 rounded w-20" />
        </div>
      );
    case "expert_quote":
      return (
        <div className="w-full rounded-md border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/20 px-2 py-1.5">
          <div className="flex gap-1.5">
            <div className="text-teal-400 text-xs font-bold leading-none mt-0.5">❝</div>
            <div className="flex-1 space-y-1">
              <div className="h-1.5 bg-teal-400/30 rounded w-full" />
              <div className="h-1.5 bg-teal-400/20 rounded w-3/4" />
              <div className="h-1 bg-teal-400/20 rounded w-1/2 mt-0.5" />
            </div>
          </div>
        </div>
      );
    case "updates":
      return (
        <div className="w-full rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20 px-2 py-1.5">
          <div className="flex items-center gap-1.5 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            <div className="h-1.5 bg-blue-400/40 rounded w-12" />
          </div>
          <div className="space-y-0.5 pl-3">
            <div className="h-1 bg-blue-400/20 rounded w-full" />
            <div className="h-1 bg-blue-400/15 rounded w-4/5" />
          </div>
        </div>
      );
    case "patronage":
      return (
        <div className="w-full rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 px-2 py-1.5 flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-amber-200/60 dark:bg-amber-800/40 flex-shrink-0" />
          <div className="flex-1 space-y-0.5">
            <div className="h-1 bg-amber-400/30 rounded w-10" />
            <div className="h-1.5 bg-amber-400/20 rounded w-16" />
          </div>
        </div>
      );
    case "partner":
      return (
        <div className="w-full rounded-md border border-border bg-card px-2 py-1.5 flex items-center gap-2">
          <div className="w-8 h-5 rounded bg-muted/60 flex-shrink-0" />
          <div className="flex-1 space-y-0.5">
            <div className="h-1 bg-muted-foreground/20 rounded w-8" />
            <div className="h-1.5 bg-foreground/15 rounded w-14" />
          </div>
        </div>
      );
    case "tags":
      return (
        <div className="w-full flex gap-1 flex-wrap">
          {["#tag1", "#tag2", "#tag3"].map(t => (
            <div key={t} className="px-1.5 py-0.5 rounded-full bg-muted border border-border text-[8px] text-muted-foreground font-medium">{t}</div>
          ))}
        </div>
      );
    case "bibliography":
      return (
        <div className="w-full rounded-md border border-border/50 bg-muted/10 px-2 py-1.5">
          <div className="h-1 bg-muted-foreground/30 rounded w-16 mb-1" />
          <div className="space-y-0.5">
            <div className="h-1 bg-muted-foreground/15 rounded w-full" />
            <div className="h-1 bg-muted-foreground/10 rounded w-4/5" />
          </div>
        </div>
      );
    case "comments":
      return (
        <div className="w-full rounded-md border border-border bg-card px-2 py-1.5">
          <div className="flex items-center gap-1.5 mb-1">
            <div className="w-3 h-3 rounded-full bg-muted/60" />
            <div className="h-1.5 bg-foreground/15 rounded w-12" />
          </div>
          <div className="h-6 rounded bg-muted/30 border border-border/50" />
        </div>
      );
    default:
      return (
        <div className="w-full h-6 rounded-md bg-muted/30 border border-border/50" />
      );
  }
}

export default function ArticleElementsManager({ elements, onChange }: { elements: ArticleElement[]; onChange: (els: ArticleElement[]) => void }) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleDragStart = (idx: number) => setDragIdx(idx);
  const handleDragOver = (e: React.DragEvent, idx: number) => { e.preventDefault(); setOverIdx(idx); };
  const handleDrop = (idx: number) => {
    if (dragIdx === null || dragIdx === idx) { setDragIdx(null); setOverIdx(null); return; }
    const next = [...elements];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(idx, 0, moved);
    onChange(next);
    setDragIdx(null);
    setOverIdx(null);
  };
  const toggleEnabled = (id: string) => {
    onChange(elements.map(el => el.id === id && !el.locked ? { ...el, enabled: !el.enabled } : el));
  };
  const moveUp = (idx: number) => {
    if (idx === 0) return;
    const next = [...elements];
    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    onChange(next);
  };
  const moveDown = (idx: number) => {
    if (idx === elements.length - 1) return;
    const next = [...elements];
    [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
    onChange(next);
  };

  return (
    <div className="space-y-1.5">
      <p className="text-[11px] text-muted-foreground mb-3 leading-relaxed">
        Przeciągnij elementy lub użyj strzałek, aby zmienić kolejność. Kliknij oko, aby włączyć lub wyłączyć element. Kliknij element, aby zobaczyć podgląd.
      </p>
      {elements.map((el, idx) => (
        <div
          key={el.id}
          draggable={!el.locked}
          onDragStart={() => handleDragStart(idx)}
          onDragOver={e => handleDragOver(e, idx)}
          onDrop={() => handleDrop(idx)}
          onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
          className={`rounded-xl border transition-all overflow-hidden ${
            overIdx === idx && dragIdx !== idx
              ? "border-primary/50 bg-primary/5 shadow-sm"
              : el.enabled
                ? "border-border bg-background hover:border-border/80 hover:shadow-sm"
                : "border-border/40 bg-muted/10"
          } ${dragIdx === idx ? "opacity-30 scale-95" : ""}`}
        >
          {/* Header row */}
          <div className={`flex items-center gap-2 px-2.5 py-2 ${!el.locked ? "cursor-grab active:cursor-grabbing" : "cursor-default"}`}>
            <GripVertical className={`w-3.5 h-3.5 flex-shrink-0 ${el.locked ? "text-muted-foreground/20" : "text-muted-foreground/50"}`} />
            <span className={`w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-bold flex-shrink-0 font-mono tracking-tight ${
              el.enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground/50"
            }`}>{el.icon}</span>
            <button
              type="button"
              onClick={() => setExpandedId(expandedId === el.id ? null : el.id)}
              className={`flex-1 text-xs font-medium text-left transition-colors ${!el.enabled ? "text-muted-foreground/50" : "text-foreground hover:text-primary"}`}
            >
              {el.label}
            </button>
            {/* Move up/down buttons */}
            {!el.locked && (
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  onClick={() => moveUp(idx)}
                  disabled={idx === 0}
                  className="p-0.5 rounded hover:bg-muted text-muted-foreground/50 hover:text-muted-foreground disabled:opacity-20 transition-colors"
                  title="Przesuń wyżej"
                >
                  <ChevronUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => moveDown(idx)}
                  disabled={idx === elements.length - 1}
                  className="p-0.5 rounded hover:bg-muted text-muted-foreground/50 hover:text-muted-foreground disabled:opacity-20 transition-colors"
                  title="Przesuń niżej"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>
            )}
            {el.locked ? (
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground/50">
                <Lock className="w-3 h-3" />
              </span>
            ) : (
              <button
                type="button"
                onClick={() => toggleEnabled(el.id)}
                title={el.enabled ? "Ukryj element" : "Pokaż element"}
                className={`p-1 rounded-md transition-colors ${
                  el.enabled
                    ? "text-primary hover:bg-primary/10"
                    : "text-muted-foreground/40 hover:bg-muted hover:text-muted-foreground"
                }`}
              >
                {el.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
          {/* Expanded preview */}
          {expandedId === el.id && (
            <div className="px-3 pb-3 pt-0 border-t border-border/50 bg-muted/10">
              <p className="text-[10px] text-muted-foreground mb-1.5 mt-2 font-medium uppercase tracking-wide">Podgląd elementu</p>
              <ElementPreview id={el.id} />
              <p className="text-[10px] text-muted-foreground mt-1.5">
                {el.enabled ? "Element jest widoczny w artykule" : "Element jest ukryty"}
                {el.locked ? " · Zablokowany (wymagany)" : ""}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}