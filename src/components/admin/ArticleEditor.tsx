import { useState, useRef } from "react";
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
  { value: "news", label: "Wiadomosc", icon: Newspaper },
  { value: "interview", label: "Wywiad", icon: Mic },
  { value: "analysis", label: "Analiza", icon: BarChart2 },
  { value: "report", label: "Reportaz", icon: FileText },
  { value: "opinion", label: "Opinia", icon: Lightbulb },
  { value: "sponsored", label: "Sponsorowany", icon: DollarSign },
];

const LAYOUTS = [
  { value: "standard", label: "Standardowy" },
  { value: "wide", label: "Szeroki" },
  { value: "fullwidth", label: "Pelna szerokosc" },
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

function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-4">
      <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">{title}</h3>
      {description && <p className="text-xs text-muted-foreground/70 mt-0.5">{description}</p>}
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
    const codeSnippet = "\n\n```\nkod tutaj\n```\n\n";
    const blocks: Record<string, string> = {
      image: "\n\n[ZDJECIE: url_zdjecia | Opis zdjecia]\n\n",
      quote: "\n\n> Cytat eksperta lub wazna informacja\n\n",
      separator: "\n\n---\n\n",
      video: "\n\n[VIDEO: url_wideo]\n\n",
      bold: "**tekst pogrubiony**",
      italic: "_tekst kursywa_",
      link: "[tekst linku](https://...)",
      list: "\n- Element 1\n- Element 2\n- Element 3\n",
      heading: "\n\n## Naglowek sekcji\n\n",
      code: codeSnippet,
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
      toast.success("Zdjecie przeslane");
    } catch {
      toast.error("Blad przesylania zdjecia");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (statusOverride?: string) => {
    if (!form.title.trim()) { toast.error("Tytul jest wymagany"); return; }
    if (!form.excerpt.trim()) { toast.error("Lead jest wymagany"); return; }
    if (!form.content.trim()) { toast.error("Tresc jest wymagana"); return; }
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
        toast.success("Artykul zaktualizowany");
        onSave?.(article._id);
      } else {
        const id = await createArticle(payload);
        toast.success("Artykul zapisany");
        onSave?.(id);
      }
    } catch (err: any) {
      toast.error(err.message ?? "Blad zapisu");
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
      toast.error("Blad dodawania aktualizacji");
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
          <p className="text-sm font-semibold truncate">{form.title || "Nowy artykul"}</p>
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
                  <span className={`flex items-center gap-2 ${s.color}`}>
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
              placeholder="Tytul artykulu..."
              value={form.title}
              onChange={e => set("title", e.target.value)}
              className="w-full text-3xl font-bold bg-transparent border-none outline-none placeholder:text-muted-foreground/40 resize-none"
            />
          </div>

          {/* Excerpt / Lead */}
          <div className="mb-6">
            <Textarea
              placeholder="Lead / zajawka artykulu..."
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
                    Zmien
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                  <button
                    onClick={() => set("imageUrl", "")}
                    className="bg-red-500/90 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-500 transition-colors"
                  >
                    Usun
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all group">
                {isUploading ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="text-sm">Przesylanie...</span>
                  </div>
                ) : (
                  <>
                    <Image className="w-8 h-8 text-muted-foreground/50 group-hover:text-primary/50 transition-colors mb-2" />
                    <span className="text-sm text-muted-foreground">Kliknij aby dodac zdjecie glowne</span>
                    <span className="text-xs text-muted-foreground/60 mt-1">lub wklej URL ponizej</span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
            <Input
              placeholder="lub wklej URL zdjecia..."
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
            <ToolbarBtn icon={Hash} label="Naglowek" onClick={() => insertBlock("heading")} />
            <ToolbarBtn icon={List} label="Lista" onClick={() => insertBlock("list")} />
            <ToolbarBtn icon={Code} label="Kod" onClick={() => insertBlock("code")} />
            <div className="w-px h-5 bg-border mx-1" />
            <ToolbarBtn icon={Image} label="Zdjecie" onClick={() => insertBlock("image")} />
            <ToolbarBtn icon={Video} label="Video" onClick={() => insertBlock("video")} />
            <ToolbarBtn icon={Quote} label="Cytat" onClick={() => insertBlock("quote")} />
            <ToolbarBtn icon={Minus} label="Separator" onClick={() => insertBlock("separator")} />
          </div>

          {/* Content */}
          <Textarea
            ref={contentRef}
            placeholder="Tresc artykulu... (obsluguje Markdown)"
            value={form.content}
            onChange={e => set("content", e.target.value)}
            className="min-h-[400px] font-mono text-sm resize-none border-border rounded-xl focus-visible:ring-1"
          />

          {/* Expert Quote */}
          <div className="mt-4">
            <Label className="text-xs text-muted-foreground mb-1.5 block">Cytat eksperta (opcjonalnie)</Label>
            <Textarea
              placeholder="Cytat eksperta lub wazna wypowiedz..."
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
                <SectionHeader title="Podstawowe" />
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs mb-1.5 block">Kategoria</Label>
                    <Select value={form.category} onValueChange={v => set("category", v)}>
                      <SelectTrigger className="h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map(c => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs mb-1.5 block">Typ artykulu</Label>
                    <Select value={form.articleType ?? "news"} onValueChange={v => set("articleType", v)}>
                      <SelectTrigger className="h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ARTICLE_TYPES.map(t => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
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
                    <Label className="text-xs mb-1.5 block">Wspolautor (opcjonalnie)</Label>
                    <Input
                      value={form.coauthor ?? ""}
                      onChange={e => set("coauthor", e.target.value)}
                      placeholder="Imie i nazwisko"
                      className="h-9 text-sm"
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
              </div>

              <Separator />

              <div>
                <SectionHeader title="Tagi" />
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
              </div>

              <Separator />

              <div>
                <SectionHeader title="Opcje wyswietlania" />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Wyrozniony</Label>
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
                    <Label className="text-sm">Pomin strone glowna</Label>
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
              </div>

              <Separator />

              <div>
                <SectionHeader title="Layout" />
                <Select value={form.layout ?? "standard"} onValueChange={v => set("layout", v)}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LAYOUTS.map(l => (
                      <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div>
                <SectionHeader title="Osoba / Bohater" description="Dla artykulow o konkretnej osobie" />
                <Input
                  value={form.personName ?? ""}
                  onChange={e => set("personName", e.target.value)}
                  placeholder="Imie i nazwisko osoby"
                  className="h-9 text-sm"
                />
              </div>

              <Separator />

              <div>
                <SectionHeader title="Partner / Sponsor" />
                <div className="space-y-2">
                  <Input value={form.partnerName ?? ""} onChange={e => set("partnerName", e.target.value)} placeholder="Nazwa partnera" className="h-9 text-sm" />
                  <Input value={form.partnerUrl ?? ""} onChange={e => set("partnerUrl", e.target.value)} placeholder="URL partnera" className="h-9 text-sm" />
                  <Input value={form.partnerLogoUrl ?? ""} onChange={e => set("partnerLogoUrl", e.target.value)} placeholder="URL logo partnera" className="h-9 text-sm" />
                  <Input value={form.partnerLabel ?? ""} onChange={e => set("partnerLabel", e.target.value)} placeholder="Etykieta (np. Material partnera)" className="h-9 text-sm" />
                </div>
              </div>
            </TabsContent>

            {/* Labels Tab */}
            <TabsContent value="labels" className="p-4 space-y-3 mt-0">
              <SectionHeader title="Etykiety artykulu" description="Wybierz etykiety widoczne przy artykule" />
              <LabelToggle
                checked={form.labelUrgent ?? false}
                onChange={v => set("labelUrgent", v)}
                color="text-red-600"
                label="PILNE"
                description="Wazna, pilna wiadomosc wymagajaca natychmiastowej uwagi"
              />
              <LabelToggle
                checked={form.labelImportant ?? false}
                onChange={v => set("labelImportant", v)}
                color="text-orange-500"
                label="WAZNE"
                description="Istotna informacja dla mieszkancow Bydgoszczy"
              />
              <LabelToggle
                checked={form.labelOurNews ?? false}
                onChange={v => set("labelOurNews", v)}
                color="text-blue-600"
                label="NASZA WIADOMOSC"
                description="Material wlasny redakcji Love Bydgoszcz"
              />
              <LabelToggle
                checked={form.labelMustKnow ?? false}
                onChange={v => set("labelMustKnow", v)}
                color="text-purple-600"
                label="MUSISZ WIEDZIEC"
                description="Informacja, ktora kazdy mieszkaniec powinien znac"
              />
              <LabelToggle
                checked={form.labelAuthorArticle ?? false}
                onChange={v => set("labelAuthorArticle", v)}
                color="text-teal-600"
                label="ARTYKUL AUTORA"
                description="Artykul napisany przez konkretnego autora portalu"
              />
            </TabsContent>

            {/* SEO Tab */}
            <TabsContent value="seo" className="p-4 space-y-4 mt-0">
              <SectionHeader title="SEO i metadane" />
              <div>
                <Label className="text-xs mb-1.5 block">Tytul SEO</Label>
                <Input
                  value={form.seoTitle ?? ""}
                  onChange={e => set("seoTitle", e.target.value)}
                  placeholder="Tytul dla wyszukiwarek..."
                  className="h-9 text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">{(form.seoTitle ?? form.title).length}/60 znakow</p>
              </div>
              <div>
                <Label className="text-xs mb-1.5 block">Opis SEO</Label>
                <Textarea
                  value={form.seoDescription ?? ""}
                  onChange={e => set("seoDescription", e.target.value)}
                  placeholder="Opis dla wyszukiwarek..."
                  className="min-h-[100px] resize-none text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">{(form.seoDescription ?? form.excerpt).length}/160 znakow</p>
              </div>
              <div>
                <Label className="text-xs mb-1.5 block">Zrodlo (nazwa)</Label>
                <Input
                  value={form.sourceName ?? ""}
                  onChange={e => set("sourceName", e.target.value)}
                  placeholder="np. Urzad Miasta Bydgoszczy"
                  className="h-9 text-sm"
                />
              </div>
              <div>
                <Label className="text-xs mb-1.5 block">Zrodlo (URL)</Label>
                <Input
                  value={form.sourceUrl ?? ""}
                  onChange={e => set("sourceUrl", e.target.value)}
                  placeholder="https://..."
                  className="h-9 text-sm"
                />
              </div>
            </TabsContent>

            {/* More Tab */}
            <TabsContent value="more" className="p-4 space-y-5 mt-0">
              {article?._id && (
                <div>
                  <SectionHeader title="Aktualizacje artykulu" description="Dodaj aktualizacje do istniejacego artykulu" />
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
                      placeholder="Tytul aktualizacji"
                      className="h-8 text-sm"
                    />
                    <Textarea
                      value={newUpdateContent}
                      onChange={e => setNewUpdateContent(e.target.value)}
                      placeholder="Tresc aktualizacji..."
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
                </div>
              )}

              <Separator />

              <div>
                <SectionHeader title="Stopka artykulu" />
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs mb-1.5 block">Bibliografia</Label>
                    <Textarea
                      value={form.bibliography ?? ""}
                      onChange={e => set("bibliography", e.target.value)}
                      placeholder="Lista zrodel bibliograficznych..."
                      className="min-h-[80px] resize-none text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs mb-1.5 block">Zrodla</Label>
                    <Textarea
                      value={form.sources ?? ""}
                      onChange={e => set("sources", e.target.value)}
                      placeholder="Zrodla informacji..."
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
                    <Label className="text-xs mb-1.5 block">Zrodlo z kontaktu</Label>
                    <Input
                      value={form.sourceFromContact ?? ""}
                      onChange={e => set("sourceFromContact", e.target.value)}
                      placeholder="np. Informacja od czytelnika"
                      className="h-9 text-sm"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}