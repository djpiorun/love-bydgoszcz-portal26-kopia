import { ArrowLeft, Eye, Save, Send, Clock, RotateCcw, CheckCircle, FileText, Archive, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STATUS_OPTIONS } from "@/components/admin/article-editor/config/articleTypes";
import { Id } from "@/convex/_generated/dataModel";

interface EditorTopBarProps {
  title: string;
  slug?: string;
  articleId?: Id<"articles">;
  status: string;
  saving: boolean;
  wordCount: number;
  readTime: number;
  publishedAt?: number;
  isDirty?: boolean;
  onCancel?: () => void;
  onSave: (statusOverride?: string) => void;
}

export default function EditorTopBar({
  title,
  slug,
  articleId,
  status,
  saving,
  wordCount,
  readTime,
  publishedAt,
  isDirty,
  onCancel,
  onSave,
}: EditorTopBarProps) {
  const currentStatus = STATUS_OPTIONS.find(s => s.value === status) ?? STATUS_OPTIONS[0];
  const StatusIcon = currentStatus.icon;
  const isFuture = publishedAt ? publishedAt > Date.now() : false;

  const renderActions = () => {
    if (status === "published") {
      return (
        <>
          <Button type="button" variant="outline" size="sm" onClick={() => onSave("draft")} disabled={saving} className="text-muted-foreground">
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />Cofnij do szkicu
          </Button>
          <Button type="button" size="sm" onClick={() => onSave()} disabled={saving}>
            <Save className="w-3.5 h-3.5 mr-1.5" />Zapisz zmiany
          </Button>
        </>
      );
    }
    if (status === "scheduled" || isFuture) {
      return (
        <>
          <Button type="button" variant="outline" size="sm" onClick={() => onSave("draft")} disabled={saving} className="text-muted-foreground">
            <FileText className="w-3.5 h-3.5 mr-1.5" />Zapisz szkic
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => onSave()} disabled={saving}>
            <Clock className="w-3.5 h-3.5 mr-1.5" />Zapisz zaplanowany
          </Button>
          <Button type="button" size="sm" onClick={() => onSave("published")} disabled={saving}>
            <Send className="w-3.5 h-3.5 mr-1.5" />Opublikuj teraz
          </Button>
        </>
      );
    }
    if (status === "archived") {
      return (
        <>
          <Button type="button" variant="outline" size="sm" onClick={() => onSave("draft")} disabled={saving} className="text-muted-foreground">
            <FileText className="w-3.5 h-3.5 mr-1.5" />Przywróć jako szkic
          </Button>
          <Button type="button" size="sm" onClick={() => onSave("published")} disabled={saving}>
            <Send className="w-3.5 h-3.5 mr-1.5" />Opublikuj teraz
          </Button>
        </>
      );
    }
    return (
      <>
        <Button type="button" variant="outline" size="sm" onClick={() => onSave("draft")} disabled={saving}>
          <Save className="w-3.5 h-3.5 mr-1.5" />Zapisz szkic
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => onSave("archived")} disabled={saving} className="text-muted-foreground">
          <Archive className="w-3.5 h-3.5 mr-1.5" />Archiwizuj
        </Button>
        <Button type="button" size="sm" onClick={() => onSave("published")} disabled={saving}>
          <CheckCircle className="w-3.5 h-3.5 mr-1.5" />Opublikuj teraz
        </Button>
      </>
    );
  };

  return (
    <div className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
      <button
        type="button"
        onClick={onCancel}
        className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate">{title || "Nowy artykuł"}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className={`flex items-center gap-1 font-medium ${currentStatus.color}`}>
            <StatusIcon className="w-3 h-3" />
            <span>{currentStatus.label}</span>
          </span>
          {publishedAt && (
            <span>
              · {isFuture ? "Zaplanowany na" : "Opublikowany"}: {new Date(publishedAt).toLocaleString("pl-PL", { dateStyle: "short", timeStyle: "short" })}
            </span>
          )}
          <span>· {wordCount} słów · {readTime} min</span>
          {isDirty && (
            <span className="flex items-center gap-1 text-amber-600 font-semibold">
              <AlertCircle className="w-3 h-3" />
              niezapisane zmiany
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {articleId && (
          <a
            href={`/${slug || articleId}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Eye className="w-4 h-4" /> Podgląd
          </a>
        )}
        {renderActions()}
      </div>
    </div>
  );
}