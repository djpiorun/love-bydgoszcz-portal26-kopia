import { useState } from "react";
import { GripVertical } from "lucide-react";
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
    <div className="space-y-1.5">
      <p className="text-xs text-muted-foreground mb-2">Przeciągnij elementy, aby zmienić kolejność. Kliknij przełącznik, aby włączyć/wyłączyć.</p>
      {elements.map((el, idx) => (
        <div
          key={el.id}
          draggable={!el.locked}
          onDragStart={() => handleDragStart(idx)}
          onDragOver={e => handleDragOver(e, idx)}
          onDrop={() => handleDrop(idx)}
          onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
          className={`flex items-center gap-2 p-2.5 rounded-lg border transition-all ${
            overIdx === idx && dragIdx !== idx ? "border-primary bg-primary/5" : "border-border bg-muted/20"
          } ${dragIdx === idx ? "opacity-40" : ""} ${!el.locked ? "cursor-grab active:cursor-grabbing" : "cursor-default"}`}
        >
          <GripVertical className={`w-4 h-4 flex-shrink-0 ${el.locked ? "text-muted-foreground/30" : "text-muted-foreground"}`} />
          <span className="w-7 h-7 rounded-md bg-muted flex items-center justify-center text-[10px] font-bold flex-shrink-0 font-mono">{el.icon}</span>
          <span className={`flex-1 text-xs font-medium ${!el.enabled ? "line-through text-muted-foreground" : ""}`}>{el.label}</span>
          {el.locked && <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">stały</span>}
          <button
            type="button"
            disabled={el.locked}
            onClick={() => toggleEnabled(el.id)}
            className={`relative w-8 h-4 rounded-full transition-colors flex-shrink-0 ${el.enabled ? "bg-primary" : "bg-muted-foreground/30"} ${el.locked ? "opacity-40 cursor-not-allowed" : ""}`}
          >
            <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform ${el.enabled ? "translate-x-4" : "translate-x-0.5"}`} />
          </button>
        </div>
      ))}
    </div>
  );
}
