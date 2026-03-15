import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { ArrowLeft, Eye, Plus, Save, Send, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import ArticlePoll, { type ArticlePollData } from "@/components/article/ArticlePoll";
import ArticleQuiz, { type ArticleQuizData } from "@/components/article/ArticleQuiz";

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
  { value: "news", label: "Wiadomość" },
  { value: "interview", label: "Wywiad" },
  { value: "analysis", label: "Analiza" },
  { value: "report", label: "Reportaż" },
  { value: "opinion", label: "Opinia" },
  { value: "dialog", label: "Dialog" },
  { value: "press_release", label: "Komunikat" },
  { value: "sponsored", label: "Sponsorowany" },
  { value: "quiz", label: "Quiz" },
];

const STATUS_OPTIONS = [
  { value: "draft", label: "Szkic" },
  { value: "published", label: "Opublikowany" },
  { value: "scheduled", label: "Zaplanowany" },
  { value: "archived", label: "Zarchiwizowany" },
];

const LAYOUTS = [
  { value: "standard", label: "Standardowy" },
  { value: "wide", label: "Szeroki" },
  { value: "fullwidth", label: "Pełna szerokość" },
  { value: "magazine", label: "Magazynowy" },
  { value: "minimal", label: "Minimalny" },
  { value: "hero", label: "Hero" },
];

const GRAPHICS_LAYOUTS = [
  { value: "top", label: "Zdjęcie na górze" },
  { value: "left", label: "Zdjęcie po lewej" },
  { value: "right", label: "Zdjęcie po prawej" },
  { value: "background", label: "Tło nagłówka" },
  { value: "none", label: "Bez zdjęcia" },
];

const CATEGORY_LAYOUTS = [
  { value: "default", label: "Domyślny" },
  { value: "highlight", label: "Wyróżniony" },
  { value: "minimal", label: "Minimalny" },
  { value: "magazine", label: "Magazyn" },
  { value: "grid", label: "Siatka" },
  { value: "list", label: "Lista" },
  { value: "featured", label: "Featured" },
];

const AUTHOR_FOOTER_STYLES = [
  { value: "graphic", label: "Główna" },
  { value: "business", label: "Wizytówkowa" },
  { value: "classic", label: "Klasyczna" },
  { value: "none", label: "Ukryj" },
];

const DEFAULT_ARTICLE_ELEMENTS = [
  { id: "image", label: "Zdjęcie główne", enabled: true, icon: "IMG", locked: false },
  { id: "author", label: "Autor", enabled: true, icon: "AUT", locked: false },
  { id: "excerpt", label: "Lead", enabled: true, icon: "LEAD", locked: false },
  { id: "content", label: "Treść", enabled: true, icon: "TXT", locked: true },
  { id: "source", label: "Źródło", enabled: true, icon: "SRC", locked: false },
  { id: "expert_quote", label: "Cytat eksperta", enabled: true, icon: "Q", locked: false },
  { id: "updates", label: "Aktualizacje", enabled: true, icon: "UPD", locked: false },
  { id: "poll", label: "Ankieta", enabled: false, icon: "POLL", locked: false },
  { id: "patronage", label: "Patronat", enabled: true, icon: "PAT", locked: false },
  { id: "partner", label: "Partner", enabled: true, icon: "PRT", locked: false },
  { id: "tags", label: "Tagi", enabled: true, icon: "TAG", locked: false },
  { id: "bibliography", label: "Bibliografia", enabled: true, icon: "BIB", locked: false },
  { id: "comments", label: "Komentarze", enabled: true, icon: "COM", locked: false },
  { id: "author_footer", label: "Stopka autora", enabled: true, icon: "FOOT", locked: false },
] as const;

const QUIZ_TYPE_OPTIONS = [
  { value: "knowledge", label: "Quiz wiedzy" },
  { value: "personality", label: "Quiz osobowości" },
  { value: "image", label: "Quiz obrazkowy" },
  { value: "quick_pick", label: "Quiz szybkiego wyboru" },
  { value: "true_false", label: "Quiz true / false" },
];

const POLL_TYPE_OPTIONS = [
  { value: "single", label: "Jednokrotnego wyboru" },
  { value: "multiple", label: "Wielokrotnego wyboru" },
  { value: "yes_no", label: "Tak / Nie / Nie mam zdania" },
  { value: "scale", label: "Ocena / Skala" },
];

type ArticleElement = {
  id: string;
  label: string;
  enabled: boolean;
  locked: boolean;
  icon: string;
};

type ArticleType = {
  _id?: Id<"articles">;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl?: string;
  author: string;
  coauthor?: string;
  coauthor2?: string;
  coauthor3?: string;
  corrector?: string;
  publisher?: string;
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
  slug?: string;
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
  label18Plus?: boolean;
  bibliography?: string;
  sources?: string;
  footerInfo?: string;
  sourceFromContact?: string;
  graphicsLayout?: string;
  categoryLayout?: string;
  authorFooterStyle?: "graphic" | "business" | "classic" | "none";
  articleElements?: ArticleElement[];
  poll?: ArticlePollData;
  quiz?: ArticleQuizData;
};

interface ArticleEditorProps {
  article?: ArticleType;
  onSave?: (id: Id<"articles">) => void;
  onCancel?: () => void;
  sessionKey?: number;
}

function createPollOption(text = "") {
  return { id: `option-${Math.random().toString(36).slice(2, 9)}`, text, votes: 0 };
}

function createDefaultPoll(): ArticlePollData {
  return {
    id: `poll-${Date.now().toString(36)}`,
    title: "Nowa ankieta",
    question: "",
    description: "",
    type: "single",
    options: [createPollOption("Odpowiedź 1"), createPollOption("Odpowiedź 2")],
    status: "active",
    isVisible: true,
    isEnabled: true,
    showResults: "after_vote",
    limitVoting: true,
    minChoices: 1,
    maxChoices: 2,
    scaleMin: 1,
    scaleMax: 5,
    totalVotes: 0,
    ratingSum: 0,
    ratingCount: 0,
  };
}

function createQuizAnswer(text = "", extra?: { isCorrect?: boolean; resultTag?: string }) {
  return {
    id: `answer-${Math.random().toString(36).slice(2, 9)}`,
    answerText: text,
    isCorrect: false,
    resultTag: "",
    ...extra,
  };
}

function createQuizQuestion(quizType: ArticleQuizData["quizType"] = "knowledge"): ArticleQuizData["questions"][number] {
  if (quizType === "true_false") {
    return {
      id: `question-${Math.random().toString(36).slice(2, 9)}`,
      questionText: "",
      questionImage: "",
      answers: [
        createQuizAnswer("Prawda", { isCorrect: true }),
        createQuizAnswer("Fałsz", { isCorrect: false }),
      ],
    };
  }

  return {
    id: `question-${Math.random().toString(36).slice(2, 9)}`,
    questionText: "",
    questionImage: "",
    answers: [
      createQuizAnswer("Odpowiedź A"),
      createQuizAnswer("Odpowiedź B"),
      createQuizAnswer("Odpowiedź C"),
      createQuizAnswer("Odpowiedź D"),
    ],
  };
}

function createDefaultQuiz(): ArticleQuizData {
  return {
    quizTitle: "Nowy quiz",
    quizDescription: "Krótki opis quizu.",
    quizType: "knowledge",
    questions: [createQuizQuestion("knowledge")],
  };
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (c) => ({ ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" }[c] ?? c))
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function createInitialForm(article?: ArticleType): ArticleType {
  return {
    title: article?.title ?? "",
    excerpt: article?.excerpt ?? "",
    content: article?.content ?? "",
    category: article?.category ?? "miasto",
    imageUrl: article?.imageUrl ?? "",
    author: article?.author ?? "",
    coauthor: article?.coauthor ?? "",
    coauthor2: article?.coauthor2 ?? "",
    coauthor3: article?.coauthor3 ?? "",
    corrector: article?.corrector ?? "",
    publisher: article?.publisher ?? "",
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
    slug: article?.slug ?? "",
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
    label18Plus: article?.label18Plus ?? false,
    bibliography: article?.bibliography ?? "",
    sources: article?.sources ?? "",
    footerInfo: article?.footerInfo ?? "",
    sourceFromContact: article?.sourceFromContact ?? "",
    graphicsLayout: article?.graphicsLayout ?? "top",
    categoryLayout: article?.categoryLayout ?? "default",
    authorFooterStyle: article?.authorFooterStyle ?? "graphic",
    articleElements: article?.articleElements ?? DEFAULT_ARTICLE_ELEMENTS.map((element) => ({ ...element })),
    poll: article?.poll,
    quiz: article?.quiz,
  };
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-black text-foreground">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function InlineSwitch({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-background px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function AuthorField({
  label,
  value,
  onChange,
  authors,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  authors: Array<{ _id: string; name?: string }> | undefined;
}) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs">{label}</Label>
      <Input list={`authors-${label}`} value={value} onChange={(e) => onChange(e.target.value)} className="h-9 text-sm" />
      <datalist id={`authors-${label}`}>
        {(authors ?? []).map((author) => author.name ? <option key={author._id} value={author.name} /> : null)}
      </datalist>
    </div>
  );
}

export default function ArticleEditorV2({ article, onSave, onCancel, sessionKey }: ArticleEditorProps) {
  const createArticle = useMutation(api.articles.create);
  const updateArticle = useMutation(api.articles.update);
  const addUpdate = useMutation(api.articles.addUpdate);
  const removeUpdate = useMutation(api.articles.removeUpdate);
  const generateUploadUrl = useMutation(api.articles.generateUploadUrl);
  const getFileUrl = useMutation(api.articles.getFileUrl);

  const updates = useQuery(api.articles.getUpdates, article?._id ? { articleId: article._id } : "skip");
  const currentUser = useQuery(api.users.currentUser);
  const authors = useQuery(api.users.getAuthors);

  const [form, setForm] = useState<ArticleType>(() => createInitialForm(article));
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [newUpdateTitle, setNewUpdateTitle] = useState("");
  const [newUpdateContent, setNewUpdateContent] = useState("");
  const [extraSources, setExtraSources] = useState<Array<{ name: string; url: string }>>(
    article?.sourceFromContact ? (() => { try { return JSON.parse(article.sourceFromContact); } catch { return []; } })() : [],
  );

  useEffect(() => {
    const nextForm = createInitialForm(article);
    setForm(nextForm);
    setTagInput("");
    setSaving(false);
    setIsUploading(false);
    setNewUpdateTitle("");
    setNewUpdateContent("");
    setExtraSources(article?.sourceFromContact ? (() => { try { return JSON.parse(article.sourceFromContact); } catch { return []; } })() : []);
  }, [article, sessionKey]);

  useEffect(() => {
    if (!article && currentUser?.name && !form.author) {
      setForm((current) => ({ ...current, author: currentUser.name! }));
    }
  }, [article, currentUser, form.author]);

  useEffect(() => {
    if (form.title && !article?.slug && !form.slug) {
      setForm((current) => ({ ...current, slug: generateSlug(current.title) }));
    }
  }, [form.title, form.slug, article?.slug]);

  useEffect(() => {
    if (form.articleType === "quiz" && !form.quiz) {
      setForm((current) => ({ ...current, quiz: createDefaultQuiz() }));
    }
  }, [form.articleType, form.quiz]);

  const setField = useCallback((key: keyof ArticleType, value: any) => {
    setForm((current) => ({ ...current, [key]: value }));
  }, []);

  const updatePoll = (updater: (poll: ArticlePollData) => ArticlePollData) => {
    setForm((current) => {
      const nextPoll = updater(current.poll ?? createDefaultPoll());
      const articleElements = (current.articleElements ?? DEFAULT_ARTICLE_ELEMENTS.map((element) => ({ ...element }))).map((element) =>
        element.id === "poll" ? { ...element, enabled: nextPoll.isVisible } : element,
      );
      return { ...current, poll: nextPoll, articleElements };
    });
  };

  const updateQuiz = (updater: (quiz: ArticleQuizData) => ArticleQuizData) => {
    setForm((current) => ({ ...current, quiz: updater(current.quiz ?? createDefaultQuiz()) }));
  };

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (!tag) return;
    setForm((current) => ({
      ...current,
      tags: current.tags?.includes(tag) ? current.tags : [...(current.tags ?? []), tag],
    }));
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setForm((current) => ({ ...current, tags: current.tags?.filter((item) => item !== tag) ?? [] }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, { method: "POST", headers: { "Content-Type": file.type }, body: file });
      const { storageId } = await result.json();
      const url = await getFileUrl({ storageId });
      if (url) setField("imageUrl", url);
      toast.success("Zdjęcie przesłane");
    } catch {
      toast.error("Nie udało się przesłać zdjęcia");
    } finally {
      setIsUploading(false);
    }
  };

  const syncExtraSources = (next: Array<{ name: string; url: string }>) => {
    setExtraSources(next);
    setField("sourceFromContact", JSON.stringify(next));
  };

  const handleSave = async (statusOverride?: string) => {
    if (!form.title.trim()) return toast.error("Tytuł jest wymagany");
    if (!form.excerpt.trim()) return toast.error("Lead jest wymagany");
    if (!form.content.trim()) return toast.error("Treść jest wymagana");
    if (!form.author.trim()) return toast.error("Autor jest wymagany");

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
        coauthor2: form.coauthor2 || undefined,
        coauthor3: form.coauthor3 || undefined,
        personName: form.personName || undefined,
        sourceName: form.sourceName || undefined,
        sourceUrl: form.sourceUrl || undefined,
        expertQuote: form.expertQuote || undefined,
        slug: form.slug || undefined,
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
        graphicsLayout: form.graphicsLayout || undefined,
        categoryLayout: form.categoryLayout || undefined,
        authorFooterStyle: form.authorFooterStyle || undefined,
        articleElements: form.articleElements?.length ? form.articleElements : undefined,
        poll: form.poll && form.poll.question.trim() ? form.poll : undefined,
        quiz: form.articleType === "quiz" && form.quiz ? form.quiz : undefined,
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
    } catch (error: any) {
      toast.error(error.message ?? "Nie udało się zapisać artykułu");
    } finally {
      setSaving(false);
    }
  };

  const handleAddUpdate = async () => {
    if (!article?._id || !newUpdateTitle.trim() || !newUpdateContent.trim()) return;
    await addUpdate({ articleId: article._id, title: newUpdateTitle, content: newUpdateContent, author: form.author });
    setNewUpdateTitle("");
    setNewUpdateContent("");
    toast.success("Aktualizacja dodana");
  };

  const wordCount = form.content.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const isQuizArticle = form.articleType === "quiz";

  return (
    <div className="flex h-full min-h-screen flex-col bg-slate-50">
      <div className="sticky top-0 z-30 border-b border-border bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <button onClick={onCancel} className="rounded-xl border border-border bg-background p-2 text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-black text-foreground">{form.title || "Nowy artykuł"}</p>
            <p className="text-xs text-muted-foreground">{wordCount} słów</p>
          </div>
          {article?._id && (
            <a href={`/${form.slug || article._id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted">
              <Eye className="h-4 w-4" />
              Podgląd
            </a>
          )}
          <Select value={form.status ?? "draft"} onValueChange={(value) => setField("status", value)}>
            <SelectTrigger className="h-10 w-40"><SelectValue /></SelectTrigger>
            <SelectContent portal={false}>
              {STATUS_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => handleSave()} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            Zapisz
          </Button>
          <Button onClick={() => handleSave("published")} disabled={saving}>
            <Send className="mr-2 h-4 w-4" />
            Opublikuj
          </Button>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Section title="Treść artykułu" description="Podstawowa treść i struktura publikacji.">
            <div>
              <Label className="mb-1.5 block text-xs">Tytuł</Label>
              <Input value={form.title} onChange={(e) => setField("title", e.target.value)} className="h-11 text-base font-semibold" />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs">Slug / odnośnik</Label>
              <Input value={form.slug ?? ""} onChange={(e) => setField("slug", generateSlug(e.target.value))} className="h-9 text-sm font-mono" />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs">Lead</Label>
              <Textarea value={form.excerpt} onChange={(e) => setField("excerpt", e.target.value)} className="min-h-[100px] text-sm" />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs">Treść artykułu</Label>
              <Textarea value={form.content} onChange={(e) => setField("content", e.target.value)} className="min-h-[360px] text-sm" />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs">Cytat eksperta</Label>
              <Textarea value={form.expertQuote ?? ""} onChange={(e) => setField("expertQuote", e.target.value)} className="min-h-[90px] text-sm" />
            </div>
          </Section>

          <Section title="Media i publikacja" description="Zdjęcie, kategoria, typ, data i sposób publikacji.">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="mb-1.5 block text-xs">URL zdjęcia głównego</Label>
                <Input value={form.imageUrl ?? ""} onChange={(e) => setField("imageUrl", e.target.value)} className="h-9 text-sm" />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Wyślij zdjęcie</Label>
                <Input type="file" accept="image/*" onChange={handleImageUpload} className="h-9 text-sm" />
                {isUploading && <p className="mt-1 text-xs text-muted-foreground">Przesyłanie...</p>}
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Kategoria</Label>
                <Select value={form.category} onValueChange={(value) => setField("category", value)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent portal={false}>
                    {CATEGORIES.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Typ artykułu</Label>
                <Select value={form.articleType ?? "news"} onValueChange={(value) => setField("articleType", value)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent portal={false}>
                    {ARTICLE_TYPES.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Data publikacji</Label>
                <input
                  type="datetime-local"
                  value={new Date(form.publishedAt).toISOString().slice(0, 16)}
                  onChange={(e) => setField("publishedAt", new Date(e.target.value).getTime())}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Układ artykułu</Label>
                <Select value={form.layout ?? "standard"} onValueChange={(value) => setField("layout", value)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent portal={false}>
                    {LAYOUTS.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <InlineSwitch label="Wyróżniony" description="Pokaż jako artykuł wyróżniony." checked={form.featured ?? false} onCheckedChange={(value) => setField("featured", value)} />
              <InlineSwitch label="Patronat" description="Materiał patronacki." checked={form.isPatronage ?? false} onCheckedChange={(value) => setField("isPatronage", value)} />
              <InlineSwitch label="Ukryj w Reels" description="Nie pokazuj w sekcji Reels." checked={form.hideInReels ?? false} onCheckedChange={(value) => setField("hideInReels", value)} />
              <InlineSwitch label="Pomiń stronę główną" description="Nie pokazuj na homepage." checked={form.skipHomepage ?? false} onCheckedChange={(value) => setField("skipHomepage", value)} />
              <InlineSwitch label="Komentarze" description="Zezwól na komentarze." checked={form.allowComments ?? true} onCheckedChange={(value) => setField("allowComments", value)} />
              <InlineSwitch label="Aktualizacje" description="Pokaż sekcję aktualizacji." checked={form.showUpdates ?? false} onCheckedChange={(value) => setField("showUpdates", value)} />
            </div>
          </Section>

          <Section title="Autorzy i redakcja" description="Osoby odpowiedzialne za publikację.">
            <div className="grid gap-4 md:grid-cols-2">
              <AuthorField label="Autor" value={form.author} onChange={(value) => setField("author", value)} authors={authors} />
              <AuthorField label="Współautor" value={form.coauthor ?? ""} onChange={(value) => setField("coauthor", value)} authors={authors} />
              <AuthorField label="Współautor 2" value={form.coauthor2 ?? ""} onChange={(value) => setField("coauthor2", value)} authors={authors} />
              <AuthorField label="Współautor 3" value={form.coauthor3 ?? ""} onChange={(value) => setField("coauthor3", value)} authors={authors} />
              <AuthorField label="Korektor" value={form.corrector ?? ""} onChange={(value) => setField("corrector", value)} authors={authors} />
              <AuthorField label="Wydawca" value={form.publisher ?? ""} onChange={(value) => setField("publisher", value)} authors={authors} />
            </div>
          </Section>

          <Section title="Wyświetlanie i etykiety" description="Elementy widoczne na artykule oraz etykiety redakcyjne.">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <Label className="mb-1.5 block text-xs">Układ grafiki</Label>
                <Select value={form.graphicsLayout ?? "top"} onValueChange={(value) => setField("graphicsLayout", value)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent portal={false}>{GRAPHICS_LAYOUTS.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Układ kategorii</Label>
                <Select value={form.categoryLayout ?? "default"} onValueChange={(value) => setField("categoryLayout", value)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent portal={false}>{CATEGORY_LAYOUTS.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Stopka autora</Label>
                <Select value={form.authorFooterStyle ?? "graphic"} onValueChange={(value) => setField("authorFooterStyle", value)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent portal={false}>{AUTHOR_FOOTER_STYLES.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <InlineSwitch label="PILNE" description="Ważna i pilna wiadomość." checked={form.labelUrgent ?? false} onCheckedChange={(value) => setField("labelUrgent", value)} />
              <InlineSwitch label="WAŻNE" description="Istotna informacja." checked={form.labelImportant ?? false} onCheckedChange={(value) => setField("labelImportant", value)} />
              <InlineSwitch label="NASZA WIADOMOŚĆ" description="Materiał własny redakcji." checked={form.labelOurNews ?? false} onCheckedChange={(value) => setField("labelOurNews", value)} />
              <InlineSwitch label="MUSISZ WIEDZIEĆ" description="Kluczowa wiadomość." checked={form.labelMustKnow ?? false} onCheckedChange={(value) => setField("labelMustKnow", value)} />
              <InlineSwitch label="ARTYKUŁ AUTORA" description="Oznaczenie materiału autorskiego." checked={form.labelAuthorArticle ?? false} onCheckedChange={(value) => setField("labelAuthorArticle", value)} />
              <InlineSwitch label="18+" description="Treść tylko dla dorosłych." checked={form.label18Plus ?? false} onCheckedChange={(value) => setField("label18Plus", value)} />
            </div>

            <div className="space-y-3">
              <Label className="block text-xs">Elementy artykułu</Label>
              <div className="grid gap-2 md:grid-cols-2">
                {(form.articleElements ?? []).map((element) => (
                  <InlineSwitch
                    key={element.id}
                    label={element.label}
                    description={`Widoczność elementu: ${element.label}`}
                    checked={element.enabled}
                    onCheckedChange={(value) =>
                      setField(
                        "articleElements",
                        (form.articleElements ?? []).map((item) => item.id === element.id ? { ...item, enabled: value } : item),
                      )
                    }
                  />
                ))}
              </div>
            </div>
          </Section>

          <Section title="SEO, źródła i stopka" description="Informacje dodatkowe, SEO i źródła publikacji.">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="mb-1.5 block text-xs">SEO title</Label>
                <Input value={form.seoTitle ?? ""} onChange={(e) => setField("seoTitle", e.target.value)} className="h-9 text-sm" />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Nazwa źródła</Label>
                <Input value={form.sourceName ?? ""} onChange={(e) => setField("sourceName", e.target.value)} className="h-9 text-sm" />
              </div>
              <div className="md:col-span-2">
                <Label className="mb-1.5 block text-xs">SEO description</Label>
                <Textarea value={form.seoDescription ?? ""} onChange={(e) => setField("seoDescription", e.target.value)} className="min-h-[80px] text-sm" />
              </div>
              <div className="md:col-span-2">
                <Label className="mb-1.5 block text-xs">URL źródła</Label>
                <Input value={form.sourceUrl ?? ""} onChange={(e) => setField("sourceUrl", e.target.value)} className="h-9 text-sm" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Dodatkowe źródła</Label>
                <Button size="sm" variant="outline" onClick={() => syncExtraSources([...extraSources, { name: "", url: "" }])}>
                  <Plus className="mr-2 h-4 w-4" />
                  Dodaj źródło
                </Button>
              </div>
              {extraSources.map((source, index) => (
                <div key={`${source.url}-${index}`} className="grid gap-2 rounded-2xl border border-border bg-background p-3 md:grid-cols-[1fr_1fr_auto]">
                  <Input value={source.name} onChange={(e) => syncExtraSources(extraSources.map((item, i) => i === index ? { ...item, name: e.target.value } : item))} className="h-8 text-sm" placeholder="Nazwa" />
                  <Input value={source.url} onChange={(e) => syncExtraSources(extraSources.map((item, i) => i === index ? { ...item, url: e.target.value } : item))} className="h-8 text-sm" placeholder="URL" />
                  <button type="button" onClick={() => syncExtraSources(extraSources.filter((_, i) => i !== index))} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-red-100 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid gap-4">
              <Textarea value={form.sources ?? ""} onChange={(e) => setField("sources", e.target.value)} className="min-h-[90px] text-sm" placeholder="Źródła (tekst)" />
              <Textarea value={form.bibliography ?? ""} onChange={(e) => setField("bibliography", e.target.value)} className="min-h-[90px] text-sm" placeholder="Bibliografia" />
              <Textarea value={form.footerInfo ?? ""} onChange={(e) => setField("footerInfo", e.target.value)} className="min-h-[90px] text-sm" placeholder="Informacja stopki" />
            </div>
          </Section>

          <Section title="Tagi, partner i dodatki" description="Tagowanie, partnerzy i elementy specjalne.">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="mb-1.5 block text-xs">Tagi</Label>
                <div className="flex gap-2">
                  <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} className="h-9 text-sm" />
                  <Button type="button" variant="outline" onClick={addTag}>Dodaj</Button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(form.tags ?? []).map((tag) => (
                    <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>#{tag}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Bohater artykułu</Label>
                <Input value={form.personName ?? ""} onChange={(e) => setField("personName", e.target.value)} className="h-9 text-sm" />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Partner</Label>
                <Input value={form.partnerName ?? ""} onChange={(e) => setField("partnerName", e.target.value)} className="h-9 text-sm" />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">URL partnera</Label>
                <Input value={form.partnerUrl ?? ""} onChange={(e) => setField("partnerUrl", e.target.value)} className="h-9 text-sm" />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Logo partnera</Label>
                <Input value={form.partnerLogoUrl ?? ""} onChange={(e) => setField("partnerLogoUrl", e.target.value)} className="h-9 text-sm" />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Etykieta partnera</Label>
                <Input value={form.partnerLabel ?? ""} onChange={(e) => setField("partnerLabel", e.target.value)} className="h-9 text-sm" />
              </div>
            </div>
          </Section>

          <Section title="Ankieta" description="Opcjonalny moduł ankiety w artykule.">
            {!form.poll ? (
              <Button type="button" variant="outline" onClick={() => updatePoll(() => createDefaultPoll())}>
                <Plus className="mr-2 h-4 w-4" />
                Dodaj ankietę
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Input value={form.poll.title} onChange={(e) => updatePoll((poll) => ({ ...poll, title: e.target.value }))} className="h-9 text-sm" placeholder="Tytuł ankiety" />
                  <Select value={form.poll.type} onValueChange={(value) => updatePoll((poll) => ({ ...poll, type: value as ArticlePollData["type"] }))}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent portal={false}>{POLL_TYPE_OPTIONS.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <Input value={form.poll.question} onChange={(e) => updatePoll((poll) => ({ ...poll, question: e.target.value }))} className="h-9 text-sm" placeholder="Pytanie" />
                <Textarea value={form.poll.description ?? ""} onChange={(e) => updatePoll((poll) => ({ ...poll, description: e.target.value }))} className="min-h-[80px] text-sm" placeholder="Opis ankiety" />

                {form.poll.type !== "scale" && (
                  <div className="space-y-2">
                    {form.poll.options.map((option) => (
                      <div key={option.id} className="flex gap-2">
                        <Input value={option.text} onChange={(e) => updatePoll((poll) => ({ ...poll, options: poll.options.map((item) => item.id === option.id ? { ...item, text: e.target.value } : item) }))} className="h-8 text-sm" />
                        <button type="button" onClick={() => updatePoll((poll) => ({ ...poll, options: poll.options.filter((item) => item.id !== option.id) }))} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-red-100 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {form.poll.type !== "yes_no" && (
                      <Button type="button" size="sm" variant="outline" onClick={() => updatePoll((poll) => ({ ...poll, options: [...poll.options, createPollOption(`Odpowiedź ${poll.options.length + 1}`)] }))}>
                        <Plus className="mr-2 h-4 w-4" />
                        Dodaj odpowiedź
                      </Button>
                    )}
                  </div>
                )}

                <div className="grid gap-3 md:grid-cols-2">
                  <InlineSwitch label="Widoczna" description="Pokaż ankietę w artykule." checked={form.poll.isVisible} onCheckedChange={(value) => updatePoll((poll) => ({ ...poll, isVisible: value }))} />
                  <InlineSwitch label="Aktywna" description="Pozwól oddawać głosy." checked={form.poll.isEnabled} onCheckedChange={(value) => updatePoll((poll) => ({ ...poll, isEnabled: value }))} />
                </div>

                <ArticlePoll poll={form.poll} preview={true} />
              </div>
            )}
          </Section>

          {isQuizArticle && (
            <Section title="Quiz" description="Interaktywny quiz publikowany razem z artykułem.">
              {form.quiz && (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Input value={form.quiz.quizTitle} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, quizTitle: e.target.value }))} className="h-9 text-sm" placeholder="Tytuł quizu" />
                    <Select value={form.quiz.quizType} onValueChange={(value) => updateQuiz((quiz) => ({ ...quiz, quizType: value as ArticleQuizData["quizType"] }))}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent portal={false}>{QUIZ_TYPE_OPTIONS.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <Textarea value={form.quiz.quizDescription} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, quizDescription: e.target.value }))} className="min-h-[90px] text-sm" placeholder="Opis quizu" />

                  <div className="space-y-3">
                    {form.quiz.questions.map((question, questionIndex) => (
                      <div key={question.id} className="rounded-2xl border border-border bg-background p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-sm font-bold text-foreground">Pytanie {questionIndex + 1}</p>
                          {form.quiz!.questions.length > 1 && (
                            <button type="button" onClick={() => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.filter((item) => item.id !== question.id) }))} className="rounded-lg p-2 text-muted-foreground hover:bg-red-100 hover:text-red-600">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                        <div className="space-y-3">
                          <Input value={question.questionText} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, questionText: e.target.value } : item) }))} className="h-9 text-sm" placeholder="Treść pytania" />
                          <Input value={question.questionImage ?? ""} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, questionImage: e.target.value } : item) }))} className="h-9 text-sm" placeholder="URL zdjęcia (opcjonalnie)" />
                          <div className="space-y-2">
                            {question.answers.map((answer) => (
                              <div key={answer.id} className="grid gap-2 rounded-xl border border-border bg-muted/20 p-3 md:grid-cols-[1fr_auto_auto]">
                                <Input value={answer.answerText} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, answers: item.answers.map((candidate) => candidate.id === answer.id ? { ...candidate, answerText: e.target.value } : candidate) } : item) }))} className="h-8 text-sm" placeholder="Odpowiedź" />
                                {(form.quiz!.quizType === "knowledge" || form.quiz!.quizType === "image" || form.quiz!.quizType === "true_false") && (
                                  <Button type="button" size="sm" variant={answer.isCorrect ? "default" : "outline"} onClick={() => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, answers: item.answers.map((candidate) => ({ ...candidate, isCorrect: candidate.id === answer.id })) } : item) }))}>
                                    Poprawna
                                  </Button>
                                )}
                                {(form.quiz!.quizType === "personality" || form.quiz!.quizType === "quick_pick") && (
                                  <Input value={answer.resultTag ?? ""} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, answers: item.answers.map((candidate) => candidate.id === answer.id ? { ...candidate, resultTag: e.target.value } : candidate) } : item) }))} className="h-8 text-sm" placeholder="Wynik / typ" />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => updateQuiz((quiz) => ({ ...quiz, questions: [...quiz.questions, createQuizQuestion(quiz.quizType)] }))}>
                      <Plus className="mr-2 h-4 w-4" />
                      Dodaj pytanie
                    </Button>
                  </div>

                  <ArticleQuiz articleTitle={form.title || form.quiz.quizTitle} excerpt={form.excerpt} quiz={form.quiz} preview={true} />
                </div>
              )}
            </Section>
          )}

          {article?._id && (
            <Section title="Aktualizacje artykułu" description="Szybkie zarządzanie wpisami aktualizacji.">
              <div className="space-y-3">
                {(updates ?? []).map((update) => (
                  <div key={update._id} className="flex items-start justify-between rounded-2xl border border-border bg-background p-4">
                    <div>
                      <p className="font-semibold text-foreground">{update.title}</p>
                      <p className="text-sm text-muted-foreground">{update.content}</p>
                    </div>
                    <button type="button" onClick={() => removeUpdate({ id: update._id })} className="rounded-lg p-2 text-muted-foreground hover:bg-red-100 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="grid gap-3">
                <Input value={newUpdateTitle} onChange={(e) => setNewUpdateTitle(e.target.value)} className="h-9 text-sm" placeholder="Tytuł aktualizacji" />
                <Textarea value={newUpdateContent} onChange={(e) => setNewUpdateContent(e.target.value)} className="min-h-[90px] text-sm" placeholder="Treść aktualizacji" />
                <Button type="button" variant="outline" onClick={handleAddUpdate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Dodaj aktualizację
                </Button>
              </div>
            </Section>
          )}
        </div>

        <aside className="space-y-6">
          <Section title="Podsumowanie" description="Szybki podgląd najważniejszych danych.">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Status</span><span className="font-semibold">{STATUS_OPTIONS.find((item) => item.value === form.status)?.label ?? "Szkic"}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Typ</span><span className="font-semibold">{ARTICLE_TYPES.find((item) => item.value === form.articleType)?.label ?? "Wiadomość"}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Kategoria</span><span className="font-semibold">{CATEGORIES.find((item) => item.value === form.category)?.label ?? form.category}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Autor</span><span className="font-semibold">{form.author || "Brak"}</span></div>
            </div>
          </Section>

          <Section title="Etykiety aktywne" description="Szybki przegląd oznaczeń.">
            <div className="flex flex-wrap gap-2">
              {form.labelUrgent && <Badge>PILNE</Badge>}
              {form.labelImportant && <Badge>WAŻNE</Badge>}
              {form.labelOurNews && <Badge>NASZA WIADOMOŚĆ</Badge>}
              {form.labelMustKnow && <Badge>MUSISZ WIEDZIEĆ</Badge>}
              {form.labelAuthorArticle && <Badge>ARTYKUŁ AUTORA</Badge>}
              {form.label18Plus && <Badge>18+</Badge>}
              {form.featured && <Badge>WYRÓŻNIONY</Badge>}
              {form.isPatronage && <Badge>PATRONAT</Badge>}
            </div>
          </Section>

          <Section title="Szybkie akcje" description="Najczęstsze działania pod ręką.">
            <div className="grid gap-3">
              <Button variant="outline" onClick={() => handleSave()} disabled={saving}><Save className="mr-2 h-4 w-4" />Zapisz szkic</Button>
              <Button onClick={() => handleSave("published")} disabled={saving}><Send className="mr-2 h-4 w-4" />Opublikuj</Button>
              <Button variant="outline" onClick={onCancel}><ArrowLeft className="mr-2 h-4 w-4" />Wróć do listy</Button>
            </div>
          </Section>
        </aside>
      </div>
    </div>
  );
}
