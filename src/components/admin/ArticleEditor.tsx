import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import {
  FileText, Mic, BarChart2, Newspaper, Lightbulb, DollarSign,
  Image, Quote, Minus, Bold, Italic, Link2, List, Hash,
  Settings, Tag, Globe, BookOpen, Plus, Trash2,
  Save, ArrowLeft, Upload, Clock,
  CheckCircle, Archive, Send, Code, Video, User,
  Eye, EyeOff, Palette, AlignLeft, Users, RefreshCw,
  AlertTriangle, Info, Star, Zap, PenTool, ChevronDown, ChevronUp,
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
  { value: "miasto", label: "Miasto", color: "bg-blue-500" },
  { value: "rozrywka", label: "Rozrywka", color: "bg-purple-500" },
  { value: "kultura", label: "Kultura", color: "bg-amber-500" },
  { value: "biznes", label: "Biznes", color: "bg-emerald-500" },
  { value: "gastronomia", label: "Gastronomia", color: "bg-orange-500" },
  { value: "bydgoszczanie", label: "Bydgoszczanie", color: "bg-rose-500" },
  { value: "medyczna", label: "Medyczna", color: "bg-teal-500" },
];

const ARTICLE_TYPES = [
  { value: "news", label: "Wiadomość", icon: Newspaper, desc: "Standardowa wiadomość" },
  { value: "interview", label: "Wywiad", icon: Mic, desc: "Rozmowa z osobą" },
  { value: "analysis", label: "Analiza", icon: BarChart2, desc: "Pogłębiona analiza" },
  { value: "report", label: "Reportaż", icon: FileText, desc: "Reportaż dziennikarski" },
  { value: "opinion", label: "Opinia", icon: Lightbulb, desc: "Komentarz / opinia" },
  { value: "dialog", label: "Dialog", icon: Users, desc: "Rozmowa / debata" },
  { value: "press_release", label: "Komunikat", icon: Send, desc: "Komunikat prasowy" },
  { value: "sponsored", label: "Sponsorowany", icon: DollarSign, desc: "Materiał sponsorowany" },
];

const LAYOUTS = [
  { value: "standard", label: "Standardowy", desc: "Klasyczny układ artykułu" },
  { value: "wide", label: "Szeroki", desc: "Szerszy obszar treści" },
  { value: "fullwidth", label: "Pełna szerokość", desc: "Bez bocznych marginesów" },
  { value: "magazine", label: "Magazynowy", desc: "Styl magazynu" },
  { value: "minimal", label: "Minimalny", desc: "Uproszczony wygląd" },
];

const STATUS_OPTIONS = [
  { value: "draft", label: "Szkic", icon: FileText, color: "text-gray-500", bg: "bg-gray-100 dark:bg-gray-800" },
  { value: "published", label: "Opublikowany", icon: CheckCircle, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
  { value: "scheduled", label: "Zaplanowany", icon: Clock, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
  { value: "archived", label: "Zarchiwizowany", icon: Archive, color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-900/20" },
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

function AuthorAutocomplete({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const authors = useQuery(api.users.getAuthors);
  const [open, setOpen] = useState(false);
  const [inputVal, setInputVal] = useState(value);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync inputVal when value prop changes externally (e.g. loading existing article)
  const prevValueRef = useRef(value);
  if (prevValueRef.current !== value && !open) {
    prevValueRef.current = value;
    // Schedule state update outside render
  }

  const filtered = (authors ?? []).filter(
    (u) =>
      u.name &&
      u.name.toLowerCase().includes(inputVal.toLowerCase()) &&
      inputVal.length > 0
  );

  const handleSelect = (name: string) => {
    setInputVal(name);
    onChange(name);
    setOpen(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputVal(e.target.value);
    onChange(e.target.value);
    setOpen(true);
  };

  const handleBlur = () => {
    setTimeout(() => setOpen(false), 150);
  };

  return (
    <div ref={containerRef} className="relative">
      <Input
        value={inputVal}
        onChange={handleChange}
        onFocus={() => inputVal.length > 0 && setOpen(true)}
        onBlur={handleBlur}
        placeholder={placeholder ?? "Imię i nazwisko autora"}
        className="h-9 text-sm"
      />
      {open && filtered.length > 0 && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-popover border border-border rounded-xl shadow-lg overflow-hidden">
          {filtered.slice(0, 6).map((u) => (
            <button
              key={u._id}
              type="button"
              onMouseDown={() => handleSelect(u.name!)}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted transition-colors text-left"
            >
              {u.image ? (
                <img src={u.image} alt="" className="w-6 h-6 rounded-full object-cover flex-shrink-0" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <User className="w-3 h-3 text-muted-foreground" />
                </div>
              )}
              <span className="font-medium">{u.name}</span>
              {u.subtitle && <span className="text-muted-foreground text-xs ml-auto">{u.subtitle}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ToolbarBtn({ icon: Icon, label, onClick, active }: { icon: any; label: string; onClick: () => void; active?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      onClick={onClick}
      className={`p-1.5 rounded-lg transition-colors text-xs flex flex-col items-center gap-0.5 min-w-[36px] ${
        active ? "bg-primary/10 text-primary" : "hover:bg-muted text-muted-foreground hover:text-foreground"
      }`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

function LabelToggle({
  checked, onChange, color, label, description, icon: Icon
}: { checked: boolean; onChange: (v: boolean) => void; color: string; label: string; description: string; icon?: any }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left w-full ${
        checked ? `border-current ${color} bg-current/5` : "border-border text-muted-foreground hover:border-muted-foreground/40"
      }`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${checked ? "bg-current/20" : "bg-muted"}`}>
        {Icon && <Icon className="w-4 h-4" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-bold">{label}</div>
        <div className="text-xs opacity-70 truncate">{description}</div>
      </div>
      <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${checked ? "border-current bg-current" : "border-current/30"}`}>
        {checked && <div className="w-2 h-2 rounded-full bg-white" />}
      </div>
    </button>
  );
}

function UpdateItem({ update, onDelete }: { update: any; onDelete: () => void }) {
  return (
    <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-xl border border-border">
      <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm">{update.title}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{update.content}</div>
        <div className="text-xs text-muted-foreground/60 mt-1">
          {new Date(update.publishedAt).toLocaleString("pl-PL")} · {update.author}
        </div>
      </div>
      <button onClick={onDelete} className="text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0 mt-0.5">
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

function SectionCard({ title, description, children, defaultOpen = true }: { title: string; description?: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
      >
        <div>
          <div className="text-sm font-bold">{title}</div>
          {description && <div className="text-xs text-muted-foreground">{description}</div>}
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>
      {open && <div className="p-4 space-y-3">{children}</div>}
    </div>
  );
}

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
  const [showImageUrl, setShowImageUrl] = useState(false);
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
      image: "\n\n[ZDJECIE: url_zdjecia | Opis zdjecia]\n\n",
      quote: "\n\n> Cytat eksperta lub ważna informacja\n\n",
      separator: "\n\n---\n\n",
      video: "\n\n[VIDEO: url_wideo]\n\n",
      bold: "**tekst pogrubiony**",
      italic: "_tekst kursywa_",
      link: "[tekst linku](https://...)",
      list: "\n- Element 1\n- Element 2\n- Element 3\n",
      heading: "\n\n## Nagłówek sekcji\n\n",
      code: "\n\n```\nkod tutaj\n```\n\n",
    };
    const block = blocks[type] ?? "";
    if (!contentRef.current) return;
    const el = contentRef.current;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const newContent = form.content.slice(0, start) + block + form.content.slice(end);
    set("content", newContent);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + block.length, start + block.length);
    }, 0);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();
      const url = await getFileUrl({ storageId });
      if (url) set("imageUrl", url);
      toast.success("Zdjęcie przeslane");
    } catch {
      toast.error("Błąd przesyłania zdjęcia");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (statusOverride?: string) => {
    if (!form.title.trim()) { toast.error("Tytuł jest wymagany"); return; }
    if (!form.excerpt.trim()) { toast.error("Lead jest wymagany"); return; }
    if (!form.content.trim()) { toast.error("Treść jest wymagana"); return; }
    if (!form.author.trim()) { toast.error("Autor jest wymagany"); return; }

    setSaving(true);
    try {
      const payload = {
        ...form,
        status: (statusOverride ?? form.status ?? "draft") as any,
        category: form.category as any,
        articleType: form.articleType as any,
        layout: form.layout as any,
        imageUrl: form.imageUrl || undefined,
        coauthor: form.coauthor || undefined,
        personName: form.personName || undefined,
        sourceName: form.sourceName || undefined,
        sourceUrl: form.sourceUrl || undefined,
        expertQuote: form.expertQuote || undefined,
        partnerName: form.partnerName || undefined,
        partnerUrl: form.partnerUrl || undefined,
        partnerLogoUrl: form.partnerLogoUrl || undefined,
        partnerLabel: form.partnerLabel || undefined,
        seoTitle: form.seoTitle || undefined,
        seoDescription: form.seoDescription || undefined,
        bibliography: form.bibliography || undefined,
        sources: form.sources || undefined,
        footerInfo: form.footerInfo || undefined,
        sourceFromContact: form.sourceFromContact || undefined,
      };

      if (article?._id) {
        await updateArticle({ id: article._id, ...payload });
        toast.success("Artykuł zaktualizowany");
        onSave?.(article._id);
      } else {
        const id = await createArticle(payload);
        toast.success("Artykuł zapisany");
        onSave?.(id);
      }
    } catch (err: any) {
      toast.error(err.message ?? "Błąd zapisu");
    } finally {
      setSaving(false);
    }
  };

  const handleAddUpdate = async () => {
    if (!article?._id || !newUpdateTitle.trim() || !newUpdateContent.trim()) return;
    setAddingUpdate(true);
    try {
      await addUpdate({
        articleId: article._id,
        title: newUpdateTitle,
        content: newUpdateContent,
        author: form.author,
      });
      setNewUpdateTitle("");
      setNewUpdateContent("");
      toast.success("Aktualizacja dodana");
    } catch {
      toast.error("Błąd dodawania aktualizacji");
    } finally {
      setAddingUpdate(false);
    }
  };

  const currentStatus = STATUS_OPTIONS.find(s => s.value === form.status) ?? STATUS_OPTIONS[0];
  const StatusIcon = currentStatus.icon;

  return (
    <div className="flex flex-col h-full min-h-screen bg-background">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <button
          onClick={onCancel}
          className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{form.title || "Nowy artykuł"}</p>
          <div className={`flex items-center gap-1 text-xs ${currentStatus.color}`}>
            <StatusIcon className="w-3 h-3" />
            <span>{currentStatus.label}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={form.status ?? "draft"} onValueChange={v => set("status", v)}>
            <SelectTrigger className="w-36 h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map(s => (
                <SelectItem key={s.value} value={s.value}>
                  <span className={`flex items-center gap-2 ${s.bg}`}>
                    <s.icon className="w-3.5 h-3.5" />
                    {s.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => handleSave()} disabled={saving}>
            <Save className="w-4 h-4 mr-1.5" />
            Zapisz
          </Button>
          <Button size="sm" onClick={() => handleSave("published")} disabled={saving}>
            <Send className="w-4 h-4 mr-1.5" />
            Opublikuj
          </Button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 max-w-3xl mx-auto w-full">
          {/* Title */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Tytuł artykułu..."
              value={form.title}
              onChange={e => set("title", e.target.value)}
              className="w-full text-3xl font-bold bg-transparent border-none outline-none placeholder:text-muted-foreground/40 resize-none"
            />
          </div>

          {/* Excerpt / Lead */}
          <div className="mb-6">
            <Textarea
              placeholder="Lead / zajawka artykułu..."
              value={form.excerpt}
              onChange={e => set("excerpt", e.target.value)}
              className="text-lg border-none bg-muted/30 rounded-xl resize-none min-h-[80px] focus-visible:ring-1"
            />
          </div>

          {/* Hero Image */}
          <div className="mb-6">
            {form.imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden group">
                <img src={form.imageUrl} alt="" className="w-full h-56 object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <label className="cursor-pointer bg-white/90 text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-white transition-colors">
                    <Upload className="w-4 h-4 inline mr-1.5" />
                    Zmień
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                  <button
                    onClick={() => set("imageUrl", "")}
                    className="bg-red-500/90 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-500 transition-colors"
                  >
                    Usuń
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all group">
                {isUploading ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="text-sm">Przesyłanie...</span>
                  </div>
                ) : (
                  <>
                    <Image className="w-8 h-8 text-muted-foreground/50 group-hover:text-primary/50 transition-colors mb-2" />
                    <span className="text-sm text-muted-foreground">Kliknij aby dodać zdjęcie główne</span>
                    <span className="text-xs text-muted-foreground/60 mt-1">lub wklej URL ponizej</span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
            <Input
              placeholder="lub wklej URL zdjęcia..."
              value={form.imageUrl ?? ""}
              onChange={e => set("imageUrl", e.target.value)}
              className="mt-2 text-sm"
            />
          </div>

          {/* Content Toolbar */}
          <div className="flex items-center gap-0.5 p-2 bg-muted/50 rounded-xl border border-border mb-2 flex-wrap">
            <ToolbarBtn icon={Bold} label="Pogrubienie" onClick={() => insertBlock("bold")} />
            <ToolbarBtn icon={Italic} label="Kursywa" onClick={() => insertBlock("italic")} />
            <ToolbarBtn icon={Link2} label="Link" onClick={() => insertBlock("link")} />
            <div className="w-px h-5 bg-border mx-1" />
            <ToolbarBtn icon={Hash} label="Nagłówek" onClick={() => insertBlock("heading")} />
            <ToolbarBtn icon={List} label="Lista" onClick={() => insertBlock("list")} />
            <ToolbarBtn icon={Code} label="Kod" onClick={() => insertBlock("code")} />
            <div className="w-px h-5 bg-border mx-1" />
            <ToolbarBtn icon={Image} label="Zdjęcie" onClick={() => insertBlock("image")} />
            <ToolbarBtn icon={Video} label="Video" onClick={() => insertBlock("video")} />
            <ToolbarBtn icon={Quote} label="Cytat" onClick={() => insertBlock("quote")} />
            <ToolbarBtn icon={Minus} label="Separator" onClick={() => insertBlock("separator")} />
          </div>

          {/* Content */}
          <Textarea
            ref={contentRef}
            placeholder="Treść artykułu... (obsługuje Markdown)"
            value={form.content}
            onChange={e => set("content", e.target.value)}
            className="min-h-[400px] font-mono text-sm resize-none border-border rounded-xl focus-visible:ring-1"
          />

          {/* Expert Quote */}
          <div className="mt-4">
            <Label className="text-xs text-muted-foreground mb-1.5 block">Cytat eksperta (opcjonalnie)</Label>
            <Textarea
              placeholder="Cytat eksperta lub ważna wypowiedź..."
              value={form.expertQuote ?? ""}
              onChange={e => set("expertQuote", e.target.value)}
              className="min-h-[80px] resize-none text-sm"
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 border-l border-border overflow-y-auto bg-muted/10 flex-shrink-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <TabsList className="w-full rounded-none border-b border-border bg-background h-auto p-0 grid grid-cols-4">
              <TabsTrigger value="content" className="rounded-none py-3 text-xs data-[state=active]:border-b-2 data-[state=active]:border-primary">
                <Settings className="w-3.5 h-3.5" />
              </TabsTrigger>
              <TabsTrigger value="labels" className="rounded-none py-3 text-xs data-[state=active]:border-b-2 data-[state=active]:border-primary">
                <Tag className="w-3.5 h-3.5" />
              </TabsTrigger>
              <TabsTrigger value="seo" className="rounded-none py-3 text-xs data-[state=active]:border-b-2 data-[state=active]:border-primary">
                <Globe className="w-3.5 h-3.5" />
              </TabsTrigger>
              <TabsTrigger value="more" className="rounded-none py-3 text-xs data-[state=active]:border-b-2 data-[state=active]:border-primary">
                <BookOpen className="w-3.5 h-3.5" />
              </TabsTrigger>
            </TabsList>

            {/* Settings Tab */}
            <TabsContent value="content" className="p-4 space-y-5 mt-0">
              <div>
                <SectionCard title="Podstawowe" description="Podstawowe informacje o artykule" defaultOpen={true}>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs mb-1.5 block">Kategoria</Label>
                      <Select value={form.category} onValueChange={v => set("category", v)}>
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map(c => (
                            <SelectItem key={c.value} value={c.value} className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full ${c.color} mr-2`} />
                              {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs mb-1.5 block">Typ artykułu</Label>
                      <Select value={form.articleType ?? "news"} onValueChange={v => set("articleType", v)}>
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ARTICLE_TYPES.map(t => (
                            <SelectItem key={t.value} value={t.value} className="flex items-center gap-2">
                              <t.icon className="w-3.5 h-3.5" />
                              {t.label}
                              <div className="text-xs text-muted-foreground ml-2">{t.desc}</div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs mb-1.5 block">Autor</Label>
                      <AuthorAutocomplete
                        value={form.author}
                        onChange={v => set("author", v)}
                      />
                    </div>
                    <div>
                      <Label className="text-xs mb-1.5 block">Współautor (opcjonalnie)</Label>
                      <AuthorAutocomplete
                        value={form.coauthor ?? ""}
                        onChange={v => set("coauthor", v)}
                      />
                    </div>
                    <div>
                      <Label className="text-xs mb-1.5 block">Data publikacji</Label>
                      <Input
                        type="datetime-local"
                        value={new Date(form.publishedAt).toISOString().slice(0, 16)}
                        onChange={e => set("publishedAt", new Date(e.target.value).getTime())}
                        className="h-9 text-sm"
                      />
                    </div>
                  </div>
                </SectionCard>
              </div>

              <Separator />

              <div>
                <SectionCard title="Tagi" description="Dodaj i zarządzaj tagami" defaultOpen={true}>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTag())}
                      placeholder="Dodaj tag..."
                      className="h-8 text-sm flex-1"
                    />
                    <Button size="sm" variant="outline" onClick={addTag} className="h-8 px-2">
                      <Plus className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {form.tags?.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs gap-1 cursor-pointer" onClick={() => removeTag(tag)}>
                        #{tag}
                        <span className="text-muted-foreground hover:text-foreground">x</span>
                      </Badge>
                    ))}
                  </div>
                </SectionCard>
              </div>

              <Separator />

              <div>
                <SectionCard title="Opcje wyświetlania" description="Ustawienia wyświetlania artykułu" defaultOpen={true}>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Wyróżniony</Label>
                      <Switch checked={form.featured ?? false} onCheckedChange={v => set("featured", v)} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Patronat</Label>
                      <Switch checked={form.isPatronage ?? false} onCheckedChange={v => set("isPatronage", v)} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Ukryj w Reels</Label>
                      <Switch checked={form.hideInReels ?? false} onCheckedChange={v => set("hideInReels", v)} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Pomin strona główna</Label>
                      <Switch checked={form.skipHomepage ?? false} onCheckedChange={v => set("skipHomepage", v)} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Komentarze</Label>
                      <Switch checked={form.allowComments ?? true} onCheckedChange={v => set("allowComments", v)} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Pokaz aktualizacje</Label>
                      <Switch checked={form.showUpdates ?? false} onCheckedChange={v => set("showUpdates", v)} />
                    </div>
                  </div>
                </SectionCard>
              </div>

              <Separator />

              <div>
                <SectionCard title="Layout" description="Układ artykułu" defaultOpen={true}>
                  <Select value={form.layout ?? "standard"} onValueChange={v => set("layout", v)}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LAYOUTS.map(l => (
                        <SelectItem key={l.value} value={l.value} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-muted mr-2" />
                          {l.label}
                          <div className="text-xs text-muted-foreground ml-2">{l.desc}</div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </SectionCard>
              </div>

              <Separator />

              <div>
                <SectionCard title="Osoba / Bohater" description="Dla artykułów o konkretnej osobie" defaultOpen={true}>
                  <Input
                    value={form.personName ?? ""}
                    onChange={e => set("personName", e.target.value)}
                    placeholder="Imię i nazwisko osoby"
                    className="h-9 text-sm"
                  />
                </SectionCard>
              </div>

              <Separator />

              <div>
                <SectionCard title="Partner / Sponsor" description="Informacje o partnerze" defaultOpen={true}>
                  <div className="space-y-2">
                    <Input value={form.partnerName ?? ""} onChange={e => set("partnerName", e.target.value)} placeholder="Nazwa partnera" className="h-9 text-sm" />
                    <Input value={form.partnerUrl ?? ""} onChange={e => set("partnerUrl", e.target.value)} placeholder="URL partnera" className="h-9 text-sm" />
                    <Input value={form.partnerLogoUrl ?? ""} onChange={e => set("partnerLogoUrl", e.target.value)} placeholder="URL logo partnera" className="h-9 text-sm" />
                    <Input value={form.partnerLabel ?? ""} onChange={e => set("partnerLabel", e.target.value)} placeholder="Etykieta (np. Material partnera)" className="h-9 text-sm" />
                  </div>
                </SectionCard>
              </div>
            </TabsContent>

            {/* Labels Tab */}
            <TabsContent value="labels" className="p-4 space-y-3 mt-0">
              <SectionCard title="Etykiety artykułu" description="Wybierz etykiety widoczne przy artykule" defaultOpen={true}>
                <LabelToggle
                  checked={form.labelUrgent ?? false}
                  onChange={v => set("labelUrgent", v)}
                  color="text-red-600"
                  label="PILNE"
                  description="Ważna, pilna wiadomość wymagająca natychmiastowej uwagi"
                  icon={AlertTriangle}
                />
                <LabelToggle
                  checked={form.labelImportant ?? false}
                  onChange={v => set("labelImportant", v)}
                  color="text-orange-500"
                  label="WAZNE"
                  description="Istotna informacja dla mieszkanców Bydgoszczy"
                  icon={Info}
                />
                <LabelToggle
                  checked={form.labelOurNews ?? false}
                  onChange={v => set("labelOurNews", v)}
                  color="text-blue-600"
                  label="NASZA WIADOMOŚĆ"
                  description="Material własny redakcji Love Bydgoszcz"
                  icon={Star}
                />
                <LabelToggle
                  checked={form.labelMustKnow ?? false}
                  onChange={v => set("labelMustKnow", v)}
                  color="text-purple-600"
                  label="MUSISZ WIEDZIEC"
                  description="Informacja, która każdy mieszkaniec powinien znać"
                  icon={Zap}
                />
                <LabelToggle
                  checked={form.labelAuthorArticle ?? false}
                  onChange={v => set("labelAuthorArticle", v)}
                  color="text-teal-600"
                  label="ARTYKUL AUTORA"
                  description="Artykuł napisany przez konkretnego autora portalu"
                  icon={PenTool}
                />
              </SectionCard>
            </TabsContent>

            {/* SEO Tab */}
            <TabsContent value="seo" className="p-4 space-y-4 mt-0">
              <SectionCard title="SEO i metadane" description="Ustawienia SEO dla artykułu" defaultOpen={true}>
                <div>
                  <Label className="text-xs mb-1.5 block">Tytuł SEO</Label>
                  <Input
                    value={form.seoTitle ?? ""}
                    onChange={e => set("seoTitle", e.target.value)}
                    placeholder="Tytuł dla wyszukiwarek..."
                    className="h-9 text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">{(form.seoTitle ?? form.title).length}/60 znaków</p>
                </div>
                <div>
                  <Label className="text-xs mb-1.5 block">Opis SEO</Label>
                  <Textarea
                    value={form.seoDescription ?? ""}
                    onChange={e => set("seoDescription", e.target.value)}
                    placeholder="Opis dla wyszukiwarek..."
                    className="min-h-[100px] resize-none text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">{(form.seoDescription ?? form.excerpt).length}/160 znaków</p>
                </div>
                <div>
                  <Label className="text-xs mb-1.5 block">Źródło (nazwa)</Label>
                  <Input
                    value={form.sourceName ?? ""}
                    onChange={e => set("sourceName", e.target.value)}
                    placeholder="np. Urząd Miasta Bydgoszczy"
                    className="h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs mb-1.5 block">Źródło (URL)</Label>
                  <Input
                    value={form.sourceUrl ?? ""}
                    onChange={e => set("sourceUrl", e.target.value)}
                    placeholder="https://..."
                    className="h-9 text-sm"
                  />
                </div>
              </SectionCard>
            </TabsContent>

            {/* More Tab */}
            <TabsContent value="more" className="p-4 space-y-5 mt-0">
              {article?._id && (
                <div>
                  <SectionCard title="Aktualizacje artykułu" description="Dodaj aktualizacje do istniejącego artykułu" defaultOpen={true}>
                    <div className="space-y-2 mb-3">
                      {updates?.map(u => (
                        <UpdateItem
                          key={u._id}
                          update={u}
                          onDelete={() => removeUpdate({ id: u._id })}
                        />
                      ))}
                      {updates?.length === 0 && (
                        <p className="text-xs text-muted-foreground text-center py-3">Brak aktualizacji</p>
                      )}
                    </div>
                    <div className="space-y-2 p-3 bg-muted/30 rounded-xl border border-border">
                      <Input
                        value={newUpdateTitle}
                        onChange={e => setNewUpdateTitle(e.target.value)}
                        placeholder="Tytuł aktualizacji"
                        className="h-8 text-sm"
                      />
                      <Textarea
                        value={newUpdateContent}
                        onChange={e => setNewUpdateContent(e.target.value)}
                        placeholder="Treść aktualizacji..."
                        className="min-h-[60px] resize-none text-sm"
                      />
                      <Button
                        size="sm"
                        onClick={handleAddUpdate}
                        disabled={addingUpdate || !newUpdateTitle.trim() || !newUpdateContent.trim()}
                        className="w-full h-8 text-xs"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Dodaj aktualizacje
                      </Button>
                    </div>
                  </SectionCard>
                </div>
              )}

              <Separator />

              <div>
                <SectionCard title="Stopka artykułu" description="Informacje w stopce" defaultOpen={true}>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs mb-1.5 block">Bibliografia</Label>
                      <Textarea
                        value={form.bibliography ?? ""}
                        onChange={e => set("bibliography", e.target.value)}
                        placeholder="Lista źródeł bibliograficznych..."
                        className="min-h-[80px] resize-none text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs mb-1.5 block">Źródła</Label>
                      <Textarea
                        value={form.sources ?? ""}
                        onChange={e => set("sources", e.target.value)}
                        placeholder="Źródła informacji..."
                        className="min-h-[60px] resize-none text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs mb-1.5 block">Informacja stopki</Label>
                      <Textarea
                        value={form.footerInfo ?? ""}
                        onChange={e => set("footerInfo", e.target.value)}
                        placeholder="Dodatkowe informacje w stopce..."
                        className="min-h-[60px] resize-none text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs mb-1.5 block">Źródło z kontaktu</Label>
                      <Input
                        value={form.sourceFromContact ?? ""}
                        onChange={e => set("sourceFromContact", e.target.value)}
                        placeholder="np. Informacja od czytelnika"
                        className="h-9 text-sm"
                      />
                    </div>
                  </div>
                </SectionCard>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}