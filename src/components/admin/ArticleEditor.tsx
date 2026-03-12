import { useState, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import {
  FileText, Mic, BarChart2, Newspaper, Lightbulb, DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
  seoTitle?: string;
  seoDescription?: string;
  allowComments?: boolean;
  showUpdates?: boolean;
};

interface ArticleEditorProps {
  article?: ArticleType;
  onSave?: (id: Id<"articles">) => void;
  onCancel?: () => void;
}

export default function ArticleEditor({ article, onSave, onCancel }: ArticleEditorProps) {
  const createArticle = useMutation(api.articles.create);
  const updateArticle = useMutation(api.articles.update);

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
    seoTitle: article?.seoTitle ?? "",
    seoDescription: article?.seoDescription ?? "",
    allowComments: article?.allowComments ?? true,
    showUpdates: article?.showUpdates ?? false,
  });

  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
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
    };
    const blockText = blocks[type] || "\n\n";
    if (contentRef.current) {
      const start = contentRef.current.selectionStart;
      const end = contentRef.current.selectionEnd;
      const current = form.content;
      const newContent = current.substring(0, start) + blockText + current.substring(end);
      set("content", newContent);
    }
  };

  const saveArticle = async () => {
    setSaving(true);
    try {
      if (article?._id) {
        await updateArticle({
          id: article._id,
          title: form.title,
          excerpt: form.excerpt,
          content: form.content,
          category: form.category as any,
          imageUrl: form.imageUrl || undefined,
          author: form.author,
          coauthor: form.coauthor || undefined,
          publishedAt: form.publishedAt,
          featured: form.featured,
          isPatronage: form.isPatronage,
          tags: form.tags,
          hideInReels: form.hideInReels,
          personName: form.personName || undefined,
          sourceName: form.sourceName || undefined,
          sourceUrl: form.sourceUrl || undefined,
          expertQuote: form.expertQuote || undefined,
          articleType: form.articleType as any || undefined,
          status: form.status as any || undefined,
          layout: form.layout as any || undefined,
          partnerName: form.partnerName || undefined,
          partnerUrl: form.partnerUrl || undefined,
          partnerLogoUrl: form.partnerLogoUrl || undefined,
          seoTitle: form.seoTitle || undefined,
          seoDescription: form.seoDescription || undefined,
          allowComments: form.allowComments,
          showUpdates: form.showUpdates,
        });
        toast.success("Artykuł zaktualizowany!");
        onSave?.(article._id);
      } else {
        const id = await createArticle({
          title: form.title,
          excerpt: form.excerpt,
          content: form.content,
          category: form.category as any,
          imageUrl: form.imageUrl || undefined,
          author: form.author,
          coauthor: form.coauthor || undefined,
          publishedAt: form.publishedAt,
          featured: form.featured,
          isPatronage: form.isPatronage,
          tags: form.tags,
          hideInReels: form.hideInReels,
          personName: form.personName || undefined,
          sourceName: form.sourceName || undefined,
          sourceUrl: form.sourceUrl || undefined,
          expertQuote: form.expertQuote || undefined,
          articleType: form.articleType as any || undefined,
          status: form.status as any || undefined,
          layout: form.layout as any || undefined,
          partnerName: form.partnerName || undefined,
          partnerUrl: form.partnerUrl || undefined,
          partnerLogoUrl: form.partnerLogoUrl || undefined,
          seoTitle: form.seoTitle || undefined,
          seoDescription: form.seoDescription || undefined,
          allowComments: form.allowComments,
          showUpdates: form.showUpdates,
        });
        toast.success("Artykuł zapisany!");
        onSave?.(id);
      }
    } catch (error: any) {
      toast.error(error?.message ?? "Wystąpił błąd podczas zapisu artykułu");
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    if (onCancel) onCancel();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Edytuj artykuł</h1>
        <div className="flex space-x-2">
          <Button onClick={saveArticle} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
            {saving ? "Zapisywanie..." : "Zapisz"}
          </Button>
          <Button onClick={cancel} variant="outline">
            Anuluj
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Tytuł</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="Wpisz tytuł artykułu"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="category">Kategoria</Label>
                <Select
                  value={form.category}
                  onValueChange={(value) => set("category", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Wybierz kategorię" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="excerpt">Wykaz</Label>
              <Textarea
                id="excerpt"
                value={form.excerpt}
                onChange={(e) => set("excerpt", e.target.value)}
                placeholder="Wpisz wykaz artykułu"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="content">Treść</Label>
              <Textarea
                id="content"
                value={form.content}
                onChange={(e) => set("content", e.target.value)}
                placeholder="Wpisz treść artykułu"
                className="mt-1"
                ref={contentRef}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="author">Autor</Label>
                <Input
                  id="author"
                  value={form.author}
                  onChange={(e) => set("author", e.target.value)}
                  placeholder="Wpisz imię i nazwisko autora"
                />
              </div>
              <div>
                <Label htmlFor="coauthor">Kolega</Label>
                <Input
                  id="coauthor"
                  value={form.coauthor}
                  onChange={(e) => set("coauthor", e.target.value)}
                  placeholder="Wpisz imię i nazwisko kolegi"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="publishedAt">Data publikacji</Label>
                <Input
                  id="publishedAt"
                  type="datetime-local"
                  value={new Date(form.publishedAt).toISOString().slice(0, 16)}
                  onChange={(e) => set("publishedAt", new Date(e.target.value).getTime())}
                />
              </div>
              <div>
                <Label htmlFor="featured">Wyróżniony</Label>
                <Switch
                  id="featured"
                  checked={form.featured}
                  onCheckedChange={(checked) => set("featured", checked)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="isPatronage">Patronat</Label>
                <Switch
                  id="isPatronage"
                  checked={form.isPatronage}
                  onCheckedChange={(checked) => set("isPatronage", checked)}
                />
              </div>
              <div>
                <Label htmlFor="layout">Layout</Label>
                <Select
                  value={form.layout}
                  onValueChange={(value) => set("layout", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Wybierz layout" />
                  </SelectTrigger>
                  <SelectContent>
                    {LAYOUTS.map((layout) => (
                      <SelectItem key={layout.value} value={layout.value}>
                        {layout.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="partnerName">Partner</Label>
                <Input
                  id="partnerName"
                  value={form.partnerName}
                  onChange={(e) => set("partnerName", e.target.value)}
                  placeholder="Wpisz nazwę partnera"
                />
              </div>
              <div>
                <Label htmlFor="partnerUrl">URL partnera</Label>
                <Input
                  id="partnerUrl"
                  value={form.partnerUrl}
                  onChange={(e) => set("partnerUrl", e.target.value)}
                  placeholder="Wpisz URL partnera"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="seoTitle">SEO tytuł</Label>
                <Input
                  id="seoTitle"
                  value={form.seoTitle}
                  onChange={(e) => set("seoTitle", e.target.value)}
                  placeholder="Wpisz SEO tytuł"
                />
              </div>
              <div>
                <Label htmlFor="seoDescription">SEO opis</Label>
                <Textarea
                  id="seoDescription"
                  value={form.seoDescription}
                  onChange={(e) => set("seoDescription", e.target.value)}
                  placeholder="Wpisz SEO opis"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="allowComments">Komentarze</Label>
                <Switch
                  id="allowComments"
                  checked={form.allowComments}
                  onCheckedChange={(checked) => set("allowComments", checked)}
                />
              </div>
              <div>
                <Label htmlFor="showUpdates">Aktualizacje</Label>
                <Switch
                  id="showUpdates"
                  checked={form.showUpdates}
                  onCheckedChange={(checked) => set("showUpdates", checked)}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="tags">Tagi</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.tags?.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      className="text-xs hover:text-red-500"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
                <Input
                  id="tagInput"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="Nowy tag"
                  className="flex-1"
                />
                <Button onClick={addTag} className="ml-2">
                  Dodaj
                </Button>
              </div>
            </div>

            <div>
              <Label htmlFor="articleType">Typ artykułu</Label>
              <Select
                value={form.articleType}
                onValueChange={(value) => set("articleType", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Wybierz typ" />
                </SelectTrigger>
                <SelectContent>
                  {ARTICLE_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Zdjęcie</h2>
              <Button variant="outline" size="sm" onClick={() => set("imageUrl", "")}>
                Usuń
              </Button>
            </div>
            <Input
              value={form.imageUrl}
              onChange={(e) => set("imageUrl", e.target.value)}
              placeholder="URL zdjęcia"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Źródło</h2>
              <Button variant="outline" size="sm" onClick={() => set("sourceUrl", "")}>
                Usuń
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                value={form.sourceName}
                onChange={(e) => set("sourceName", e.target.value)}
                placeholder="Nazwa źródła"
              />
              <Input
                value={form.sourceUrl}
                onChange={(e) => set("sourceUrl", e.target.value)}
                placeholder="URL źródła"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Cytat</h2>
              <Button variant="outline" size="sm" onClick={() => set("expertQuote", "")}>
                Usuń
              </Button>
            </div>
            <Textarea
              value={form.expertQuote}
              onChange={(e) => set("expertQuote", e.target.value)}
              placeholder="Cytat eksperta"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Status</h2>
              <Button variant="outline" size="sm" onClick={() => set("status", "draft")}>
                Rzeczywisty
              </Button>
            </div>
            <Select
              value={form.status}
              onValueChange={(value) => set("status", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Wybierz status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Rzeczywisty</SelectItem>
                <SelectItem value="published">Opublikowany</SelectItem>
                <SelectItem value="archived">Zarchiwizowany</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}