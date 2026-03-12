import { useState, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import {
  FileText, Mic, BarChart2, Newspaper, Lightbulb, DollarSign,
  Image, Quote, Minus, Bold, Italic, Link2, List, Hash,
  Eye, Settings, Tag, Globe, MessageSquare, RefreshCw,
  AlertTriangle, Star, Zap, BookOpen, User, Plus, Trash2,
  ChevronDown, ChevronUp, Save, ArrowLeft, Upload, Clock,
  CheckCircle, Archive, Send, LayoutTemplate, Palette,
  AlignLeft, AlignCenter, AlignRight, Type, Code, Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

const CATEGORIES = [
  { value: "miasto", label: "Miasto" },
  { value: "rozrywka", label: "Rozrywka" },
  { value: "kultura", label: "Kultura" },
  { value: "biznes", label: "Biznes" },
  { value: "gastronomia", label: "Gastronomia" },
  { value: "bydgoszczanie", label: "Bydgoszczanie" },
  { value: "medyczna", label: "Medyczna" },
];

const ARTICLE_TYPES = [
  { value: "news", label: "Wiadomość", icon: Newspaper },
  { value: "interview", label: "Wywiad", icon: Mic },
  { value: "analysis", label: "Analiza", icon: BarChart2 },
  { value: "report", label: "Reportaż", icon: FileText },
  { value: "opinion", label: "Opinia", icon: Lightbulb },
  { value: "sponsored", label: "Sponsorowany", icon: DollarSign },
];

const LAYOUTS = [
  { value: "standard", label: "Standardowy" },
  { value: "wide", label: "Szeroki" },
  { value: "fullwidth", label: "Pełna szerokość" },
  { value: "magazine", label: "Magazynowy" },
  { value: "minimal", label: "Minimalny" },
];

const STATUS_OPTIONS = [
  { value: "draft", label: "Szkic", icon: FileText, color: "text-gray-500" },
  { value: "published", label: "Opublikowany", icon: CheckCircle, color: "text-green-500" },
  { value: "scheduled", label: "Zaplanowany", icon: Clock, color: "text-blue-500" },
  { value: "archived", label: "Zarchiwizowany", icon: Archive, color: "text-orange-500" },
];

type ArticleType = {
  _id?: Id<"articles">;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl?: string;
  author: string;
  coauthor?: string;
  publishedAt: number;
  featured?: boolean;
  isPatronage?: boolean;
  tags?: string[];
  hideInReels?: boolean;
  skipHomepage?: boolean;
  personName?: string;
  sourceName?: string;
  sourceUrl?: string;
  expertQuote?: string;
  articleType?: string;
  status?: string;
  layout?: string;
  partnerName?: string;
  partnerUrl?: string;
  partnerLogoUrl?: string;
  partnerLabel?: string;
  seoTitle?: string;
  seoDescription?: string;
  allowComments?: boolean;
  showUpdates?: boolean;
  labelUrgent?: boolean;
  labelImportant?: boolean;
  labelOurNews?: boolean;
  labelMustKnow?: boolean;
  labelAuthorArticle?: boolean;
  bibliography?: string;
  sources?: string;
  footerInfo?: string;
  sourceFromContact?: string;
};

interface ArticleEditorProps {
  article?: ArticleType;
  onSave?: (id: Id<"articles">) => void;
  onCancel?: () => void;
}

// ─── Toolbar Button ───────────────────────────────────────────────────────────
function ToolbarBtn({ icon: Icon, label, onClick }: { icon: any; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      title={label}
      onClick={onClick}
      className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

// ─── Label Toggle ─────────────────────────────────────────────────────────────
function LabelToggle({
  checked, onChange, color, label, description
}: { checked: boolean; onChange: (v: boolean) => void; color: string; label: string; description: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-start gap-3 p-3 rounded-xl border-2 transition-all text-left w-full ${
        checked ? `border-current ${color} bg-current/5` : "border-border text-muted-foreground hover:border-muted-foreground/40"
      }`}
    >
      <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center ${checked ? "border-current bg-current" : "border-current/30"}`}>
        {checked && <div className="w-2 h-2 rounded-full bg-white" />}
      </div>
      <div>
        <div className="text-sm font-bold">{label}</div>
        <div className="text-xs opacity-70">{description}</div>
      </div>
    </button>
  );
}

// ─── Update Item ──────────────────────────────────────────────────────────────
function UpdateItem({ update, onDelete }: { update: any; onDelete: () => void }) {
  return (
    <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-xl border border-border">
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm">{update.title}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{update.content}</div>
        <div className="text-xs text-muted-foreground/60 mt-1">
          {new Date(update.publishedAt).toLocaleString("pl-PL")} · {update.author}
        </div>
      </div>
      <button onClick={onDelete} className="text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0">
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ArticleEditor({ article, onSave, onCancel }: ArticleEditorProps) {
  const createArticle = useMutation(api.articles.create);
  const updateArticle = useMutation(api.articles.update);
  const addUpdate = useMutation(api.articles.addUpdate);
  const removeUpdate = useMutation(api.articles.removeUpdate);
  const generateUploadUrl = useMutation(api.articles.generateUploadUrl);
  const getFileUrl = useMutation(api.articles.getFileUrl);

  const updates = useQuery(
    api.articles.getUpdates,
    article?._id ? { articleId: article._id } : "skip"
  );

  const [form, setForm] = useState<ArticleType>({
    title: article?.title ?? "",
    excerpt: article?.excerpt ?? "",
    content: article?.content ?? "",
    category: article?.category ?? "miasto",
    imageUrl: article?.imageUrl ?? "",
    author: article?.author ?? "",
    coauthor: article?.coauthor ?? "",
    publishedAt: article?.publishedAt ?? Date.now(),
    featured: article?.featured ?? false,
    isPatronage: article?.isPatronage ?? false,
    tags: article?.tags ?? [],
    hideInReels: article?.hideInReels ?? false,
    skipHomepage: article?.skipHomepage ?? false,
    personName: article?.personName ?? "",
    sourceName: article?.sourceName ?? "",
    sourceUrl: article?.sourceUrl ?? "",
    expertQuote: article?.expertQuote ?? "",
    articleType: article?.articleType ?? "news",
    status: article?.status ?? "draft",
    layout: article?.layout ?? "standard",
    partnerName: article?.partnerName ?? "",
    partnerUrl: article?.partnerUrl ?? "",
    partnerLogoUrl: article?.partnerLogoUrl ?? "",
    partnerLabel: article?.partnerLabel ?? "",
    seoTitle: article?.seoTitle ?? "",
    seoDescription: article?.seoDescription ?? "",
    allowComments: article?.allowComments ?? true,
    showUpdates: article?.showUpdates ?? false,
    labelUrgent: article?.labelUrgent ?? false,
    labelImportant: article?.labelImportant ?? false,
    labelOurNews: article?.labelOurNews ?? false,
    labelMustKnow: article?.labelMustKnow ?? false,
    labelAuthorArticle: article?.labelAuthorArticle ?? false,
    bibliography: article?.bibliography ?? "",
    sources: article?.sources ?? "",
    footerInfo: article?.footerInfo ?? "",
    sourceFromContact: article?.sourceFromContact ?? "",
  });

  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("content");
  const [newUpdateTitle, setNewUpdateTitle] = useState("");
  const [newUpdateContent, setNewUpdateContent] = useState("");
  const [addingUpdate, setAddingUpdate] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const set = (key: keyof ArticleType, value: any) => setForm(f => ({ ...f, [key]: value }));

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (tag && !form.tags?.includes(tag)) {
      set("tags", [...(form.tags ?? []), tag]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    set("tags", form.tags?.filter(t => t !== tag) ?? []);
  };

  const insertBlock = (type: string) => {
    const blocks: Record<string, string> = {
      image: "\n\n[ZDJĘCIE: url_zdjęcia | Opis zdjęcia]\n\n",
      quote: "\n\n> Cytat eksperta lub ważna informacja\n\n",
      separator: "\n\n---\n\n",
      video: "\n\n[VIDEO: url_wideo]\n\n",
      bold: "**tekst pogrubiony**",
      italic: "_tekst kursywą_",
      link: "[tekst linku](https://...)",
      list: "\n- Element 1\n- Element 2\n- Element 3\n",
      heading: "\n\n## Nagłówek sekcji\n\n",
      code: "\n\n
</edits_to_apply>