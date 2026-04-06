import { useState } from "react";
import { GripVertical, Eye, EyeOff, Lock } from "lucide-react";
import type { ArticleElement } from "@/components/admin/article-editor/types/articleEditorTypes";

export default function ArticleElementsManager({ elements, onChange }: { elements: ArticleElement[]; onChange: (els: ArticleElement[]) => void }) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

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

  return (
    <div className="space-y-1">
      <p className="text-[11px] text-muted-foreground mb-2.5 leading-relaxed">
        Przeciągnij elementy, aby zmienić kolejność. Kliknij oko, aby włączyć lub wyłączyć element.
      </p>
      {elements.map((el, idx) => (
        <div
          key={el.id}
          draggable={!el.locked}
          onDragStart={() => handleDragStart(idx)}
          onDragOver={e => handleDragOver(e, idx)}
          onDrop={() => handleDrop(idx)}
          onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
          className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border transition-all ${
            overIdx === idx && dragIdx !== idx
              ? "border-primary/50 bg-primary/5 shadow-sm"
              : el.enabled
                ? "border-border bg-background hover:border-border/80 hover:bg-muted/20"
                : "border-border/50 bg-muted/10"
          } ${dragIdx === idx ? "opacity-30 scale-95" : ""} ${!el.locked ? "cursor-grab active:cursor-grabbing" : "cursor-default"}`}
        >
          <GripVertical className={`w-3.5 h-3.5 flex-shrink-0 ${el.locked ? "text-muted-foreground/20" : "text-muted-foreground/50"}`} />
          <span className={`w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-bold flex-shrink-0 font-mono tracking-tight ${
            el.enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground/50"
          }`}>{el.icon}</span>
          <span className={`flex-1 text-xs font-medium ${!el.enabled ? "text-muted-foreground/50" : "text-foreground"}`}>{el.label}</span>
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
      ))}
    </div>
  );
}