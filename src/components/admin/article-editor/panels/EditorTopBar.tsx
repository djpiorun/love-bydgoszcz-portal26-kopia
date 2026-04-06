import { ArrowLeft, Eye, Save, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  onCancel?: () => void;
  onSave: (statusOverride?: string) => void;
  onStatusChange: (status: string) => void;
}

export default function EditorTopBar({
  title,
  slug,
  articleId,
  status,
  saving,
  wordCount,
  readTime,
  onCancel,
  onSave,
  onStatusChange,
}: EditorTopBarProps) {
  const currentStatus = STATUS_OPTIONS.find(s => s.value === status) ?? STATUS_OPTIONS[0];
  const StatusIcon = currentStatus.icon;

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
        <div className={`flex items-center gap-1 text-xs ${currentStatus.color}`}>
          <StatusIcon className="w-3 h-3" />
          <span>{currentStatus.label}</span>
          <span className="text-muted-foreground ml-2">{wordCount} słów · {readTime} min czytania</span>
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
        <Select value={status ?? "draft"} onValueChange={onStatusChange}>
          <SelectTrigger className="w-36 h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map(s => (
              <SelectItem key={s.value} value={s.value}>
                <span className="flex items-center gap-2"><s.icon className="w-3.5 h-3.5" />{s.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="button" variant="outline" size="sm" onClick={() => onSave()} disabled={saving}>
          <Save className="w-4 h-4 mr-1.5" />Zapisz
        </Button>
        <Button type="button" size="sm" onClick={() => onSave("published")} disabled={saving}>
          <Send className="w-4 h-4 mr-1.5" />Opublikuj
        </Button>
      </div>
    </div>
  );
}
