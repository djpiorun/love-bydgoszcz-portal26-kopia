import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { ArrowLeft, Check, Copy, Eye, GripVertical, Heading2, Heading3, Image as ImageIcon, Link2, List, ListOrdered, Minus, MoveDown, MoveUp, Plus, Quote, Save, Send, Trash2 } from "lucide-react";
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

const CONTENT_BLOCKS = [
  { label: "H2", snippet: "<h2>Nagłówek sekcji</h2>" },
  { label: "H3", snippet: "<h3>Podnagłówek</h3>" },
  { label: "Cytat", snippet: "<blockquote><p>Wpisz cytat...</p></blockquote>" },
  { label: "Lista", snippet: "<ul><li>Punkt 1</li><li>Punkt 2</li></ul>" },
  { label: "Lista numerowana", snippet: "<ol><li>Punkt 1</li><li>Punkt 2</li></ol>" },
  { label: "Separator", snippet: "<hr />" },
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

function LabelCard({
  checked,
  onChange,
  color,
  bgColor,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  color: string;
  bgColor: string;
  label: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`w-full rounded-2xl border p-4 text-left transition-all ${
        checked ? `${bgColor} ${color} border-current shadow-sm` : "border-border bg-background hover:border-border/80 hover:bg-muted/30"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-black uppercase tracking-[0.18em]">{label}</p>
          <p className={`mt-1 text-sm ${checked ? "text-current/80" : "text-muted-foreground"}`}>{description}</p>
        </div>
        <div className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border ${checked ? "border-current bg-current text-white" : "border-border bg-background"}`}>
          {checked && <Check className="h-3.5 w-3.5" />}
        </div>
      </div>
    </button>
  );
}

function ArticleElementsManager({ elements, onChange }: { elements: ArticleElement[]; onChange: (next: ArticleElement[]) => void }) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const toggleEnabled = (id: string) => {
    onChange(elements.map((item) => item.id === id && !item.locked ? { ...item, enabled: !item.enabled } : item));
  };

  const move = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || from >= elements.length || to >= elements.length) return;
    const next = [...elements];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {elements.map((item, index) => (
        <div
          key={item.id}
          draggable={!item.locked}
          onDragStart={() => setDragIdx(index)}
          onDragOver={(e) => {
            e.preventDefault();
            setOverIdx(index);
          }}
          onDrop={() => {
            if (dragIdx !== null) move(dragIdx, index);
            setDragIdx(null);
            setOverIdx(null);
          }}
          onDragEnd={() => {
            setDragIdx(null);
            setOverIdx(null);
          }}
          className={`flex items-center gap-3 rounded-2xl border p-3 transition-colors ${
            overIdx === index && dragIdx !== index ? "border-primary bg-primary/5" : "border-border bg-background"
          } ${dragIdx === index ? "opacity-40" : ""}`}
        >
          <GripVertical className={`h-4 w-4 flex-shrink-0 ${item.locked ? "text-muted-foreground/30" : "text-muted-foreground"}`} />
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted font-mono text-[10px] font-black text-muted-foreground">{item.icon}</div>
          <div className="min-w-0 flex-1">
            <p className={`text-sm font-semibold ${item.enabled ? "text-foreground" : "text-muted-foreground line-through"}`}>{item.label}</p>
            <p className="text-xs text-muted-foreground">{item.locked ? "Element stały" : "Możesz zmienić widoczność i kolejność."}</p>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" disabled={item.locked || index === 0} onClick={() => move(index, index - 1)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30">
              <MoveUp className="h-4 w-4" />
            </button>
            <button type="button" disabled={item.locked || index === elements.length - 1} onClick={() => move(index, index + 1)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30">
              <MoveDown className="h-4 w-4" />
            </button>
          </div>
          <Switch checked={item.enabled} disabled={item.locked} onCheckedChange={() => toggleEnabled(item.id)} />
        </div>
      ))}
    </div>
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
  const [slugCopied, setSlugCopied] = useState(false);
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
    if (typeof window === "undefined") return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [sessionKey]);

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

  const setPressReleaseLabel = useCallback((checked: boolean) => {
    setForm((current) => ({
      ...current,
      articleType: checked ? "press_release" : current.articleType === "press_release" ? "news" : current.articleType,
    }));
  }, []);

  const copySlugUrl = useCallback(async () => {
    const path = `/${form.slug || article?._id || ""}`;
    if (!path || path === "/") return;
    const fullUrl = typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setSlugCopied(true);
      window.setTimeout(() => setSlugCopied(false), 1800);
      toast.success("Link skopiowany");
    } catch {
      toast.error("Nie udało się skopiować linku");
    }
  }, [article?._id, form.slug]);

  const insertContentBlock = useCallback((snippet: string) => {
    setField("content", `${form.content.trimEnd()}\n\n${snippet}`.trim());
  }, [form.content, setField]);

  const normalizePollForType = useCallback((poll: ArticlePollData, nextType: ArticlePollData["type"]): ArticlePollData => {
    if (nextType === "yes_no") {
      return {
        ...poll,
        type: nextType,
        options: [
          createPollOption("Tak"),
          createPollOption("Nie"),
          createPollOption("Nie mam zdania"),
        ],
        minChoices: 1,
        maxChoices: 1,
      };
    }
    if (nextType === "scale") {
      return {
        ...poll,
        type: nextType,
        options: [],
        scaleMin: poll.scaleMin ?? 1,
        scaleMax: poll.scaleMax ?? 5,
        ratingSum: poll.ratingSum ?? 0,
        ratingCount: poll.ratingCount ?? 0,
      };
    }
    return {
      ...poll,
      type: nextType,
      options: poll.options.length ? poll.options : [createPollOption("Odpowiedź 1"), createPollOption("Odpowiedź 2")],
      minChoices: nextType === "multiple" ? Math.max(1, poll.minChoices ?? 1) : 1,
      maxChoices: nextType === "multiple" ? Math.max(2, poll.maxChoices ?? 2) : 1,
    };
  }, []);

  const normalizeQuizForType = useCallback((quiz: ArticleQuizData, nextType: ArticleQuizData["quizType"]): ArticleQuizData => {
    return {
      ...quiz,
      quizType: nextType,
      questions: quiz.questions.length
        ? quiz.questions.map((question) => {
            if (nextType === "true_false") {
              return {
                ...question,
                answers: [
                  createQuizAnswer("Prawda", { isCorrect: true }),
                  createQuizAnswer("Fałsz", { isCorrect: false }),
                ],
              };
            }
            if ((nextType === "knowledge" || nextType === "image") && question.answers.length < 4) {
              return {
                ...question,
                answers: [
                  ...question.answers,
                  ...Array.from({ length: 4 - question.answers.length }, (_, index) =>
                    createQuizAnswer(`Odpowiedź ${question.answers.length + index + 1}`),
                  ),
                ],
              };
            }
            return question;
          })
        : [createQuizQuestion(nextType)],
    };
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

  const updateArticleElements = (updater: (items: ArticleElement[]) => ArticleElement[]) => {
    setForm((current) => ({
      ...current,
      articleElements: updater(current.articleElements ?? DEFAULT_ARTICLE_ELEMENTS.map((item) => ({ ...item }))),
    }));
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
    if (form.articleType === "quiz") {
      if (!form.quiz) return toast.error("Artykuł typu quiz wymaga modułu quizu");
      if (!form.quiz.quizTitle.trim()) return toast.error("Tytuł quizu jest wymagany");
      if (form.quiz.questions.length === 0) return toast.error("Dodaj co najmniej jedno pytanie w quizie");
      const hasInvalidQuestion = form.quiz.questions.some((question) =>
        !question.questionText.trim() ||
        question.answers.length < 2 ||
        question.answers.some((answer) => !answer.answerText.trim()),
      );
      if (hasInvalidQuestion) return toast.error("Uzupełnij wszystkie pytania i odpowiedzi quizu");
    }
    if (form.poll?.question && form.poll.type !== "scale") {
      const hasInvalidOption = form.poll.options.length < 2 || form.poll.options.some((option) => !option.text.trim());
      if (hasInvalidOption) return toast.error("Uzupełnij odpowiedzi ankiety");
    }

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
        quiz: form.articleType === "quiz" && form.quiz && form.quiz.questions.length > 0 ? form.quiz : undefined,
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
  const articleElements = form.articleElements ?? DEFAULT_ARTICLE_ELEMENTS.map((item) => ({ ...item }));
  const activeLabels = [
    form.articleType === "press_release" ? "INFORMACJA PRASOWA" : null,
    form.labelUrgent ? "PILNE" : null,
    form.labelImportant ? "WAŻNE" : null,
    form.labelOurNews ? "NASZA WIADOMOŚĆ" : null,
    form.labelMustKnow ? "MUSISZ WIEDZIEĆ" : null,
    form.labelAuthorArticle ? "ARTYKUŁ AUTORA" : null,
    form.label18Plus ? "18+" : null,
    form.featured ? "WYRÓŻNIONY" : null,
    form.isPatronage ? "PATRONAT" : null,
  ].filter(Boolean) as string[];
  const sectionLinks = [
    { id: "content", label: "Treść" },
    { id: "publication", label: "Publikacja" },
    { id: "authors", label: "Autorzy" },
    { id: "display", label: "Wygląd i etykiety" },
    { id: "seo", label: "SEO i źródła" },
    { id: "extras", label: "Dodatki" },
    { id: "poll", label: "Ankieta" },
    ...(isQuizArticle ? [{ id: "quiz", label: "Quiz" }] : []),
    ...(article?._id ? [{ id: "updates", label: "Aktualizacje" }] : []),
  ];

  return (
    <div className="flex min-h-full flex-col bg-slate-50">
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
          <div id="content" className="scroll-mt-24">
            <Section title="Treść artykułu" description="Najważniejsze pola redakcyjne i budowanie struktury publikacji.">
              <div className="rounded-[28px] border border-slate-200 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(248,250,252,0.98),rgba(239,246,255,0.96))] p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.22em] text-sky-700">Studio redakcyjne</p>
                    <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-900">Nowa kompozycja artykułu</h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                      Zachowuje pełną funkcjonalność poprzedniego panelu, ale grupuje decyzje redakcyjne w prostsze sekcje:
                      treść, publikacja, wygląd, dodatki i moduły interaktywne.
                    </p>
                  </div>
                  <div className="grid min-w-[220px] gap-2 rounded-2xl border border-white/70 bg-white/75 p-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Słowa</span>
                      <span className="font-black text-slate-900">{wordCount}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Status</span>
                      <span className="font-semibold text-slate-900">{STATUS_OPTIONS.find((item) => item.value === form.status)?.label ?? "Szkic"}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Typ</span>
                      <span className="font-semibold text-slate-900">{ARTICLE_TYPES.find((item) => item.value === form.articleType)?.label ?? "Wiadomość"}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs">Tytuł</Label>
                <Input value={form.title} onChange={(e) => setField("title", e.target.value)} className="h-12 text-lg font-semibold" placeholder="Wpisz tytuł artykułu" />
              </div>

              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
                <div>
                  <Label className="mb-1.5 block text-xs">Lead</Label>
                  <Textarea value={form.excerpt} onChange={(e) => setField("excerpt", e.target.value)} className="min-h-[120px] text-sm" placeholder="Krótki lead widoczny przy tytule i na listach artykułów." />
                </div>
                <div className="rounded-2xl border border-border bg-background p-4">
                  <Label className="mb-1.5 block text-xs">Slug / odnośnik</Label>
                  <Input value={form.slug ?? ""} onChange={(e) => setField("slug", generateSlug(e.target.value))} className="h-9 text-sm font-mono" />
                  <div className="mt-3 rounded-xl bg-muted/40 px-3 py-2 font-mono text-xs text-muted-foreground break-all">/{form.slug || "slug-artykulu"}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={copySlugUrl}>
                      {slugCopied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                      Kopiuj link
                    </Button>
                    {article?._id && (
                      <a href={`/${form.slug || article._id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted">
                        <Eye className="h-4 w-4" />
                        Podgląd
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Label className="block text-xs">Narzędzia treści</Label>
                    <p className="mt-1 text-xs text-muted-foreground">Szybkie wstawianie podstawowych bloków do treści HTML.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {CONTENT_BLOCKS.map((block) => (
                      <Button key={block.label} type="button" size="sm" variant="outline" onClick={() => insertContentBlock(block.snippet)} className="gap-2">
                        {block.label === "H2" && <Heading2 className="h-4 w-4" />}
                        {block.label === "H3" && <Heading3 className="h-4 w-4" />}
                        {block.label === "Cytat" && <Quote className="h-4 w-4" />}
                        {block.label === "Lista" && <List className="h-4 w-4" />}
                        {block.label === "Lista numerowana" && <ListOrdered className="h-4 w-4" />}
                        {block.label === "Separator" && <Minus className="h-4 w-4" />}
                        {block.label}
                      </Button>
                    ))}
                    <Button type="button" size="sm" variant="outline" onClick={() => insertContentBlock('<img src="https://..." alt="" />')} className="gap-2">
                      <ImageIcon className="h-4 w-4" />
                      Obraz
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => insertContentBlock('<a href="https://...">Link</a>')} className="gap-2">
                      <Link2 className="h-4 w-4" />
                      Link
                    </Button>
                  </div>
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs">Treść artykułu</Label>
                <Textarea value={form.content} onChange={(e) => setField("content", e.target.value)} className="min-h-[420px] text-sm font-mono" placeholder="Treść HTML lub prosty tekst artykułu." />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Cytat eksperta</Label>
                <Textarea value={form.expertQuote ?? ""} onChange={(e) => setField("expertQuote", e.target.value)} className="min-h-[90px] text-sm" placeholder="Opcjonalny cytat eksperta widoczny w artykule." />
              </div>
            </Section>
          </div>

          <div id="publication" className="scroll-mt-24">
          <Section title="Media i publikacja" description="Zdjęcie, kategoria, typ, data, status i kluczowe decyzje publikacyjne.">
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
          </div>

          <div id="authors" className="scroll-mt-24">
          <Section title="Autorzy i redakcja" description="Autor główny, współautorzy oraz role redakcyjne publikacji.">
            <div className="grid gap-4 md:grid-cols-2">
              <AuthorField label="Autor" value={form.author} onChange={(value) => setField("author", value)} authors={authors} />
              <AuthorField label="Współautor" value={form.coauthor ?? ""} onChange={(value) => setField("coauthor", value)} authors={authors} />
              <AuthorField label="Współautor 2" value={form.coauthor2 ?? ""} onChange={(value) => setField("coauthor2", value)} authors={authors} />
              <AuthorField label="Współautor 3" value={form.coauthor3 ?? ""} onChange={(value) => setField("coauthor3", value)} authors={authors} />
              <AuthorField label="Korektor" value={form.corrector ?? ""} onChange={(value) => setField("corrector", value)} authors={authors} />
              <AuthorField label="Wydawca" value={form.publisher ?? ""} onChange={(value) => setField("publisher", value)} authors={authors} />
            </div>
            {form.author && (form.authorFooterStyle ?? "graphic") !== "none" && (
              <div className="rounded-2xl border border-border bg-muted/20 p-4">
                <p className="mb-3 text-xs font-black uppercase tracking-[0.22em] text-muted-foreground">Podgląd stopki autora</p>
                <div className="rounded-[24px] border border-border bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 p-4 text-white shadow-sm">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-sm font-black ring-1 ring-white/30">
                      {form.author.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white/70">
                        {[form.author, form.coauthor, form.coauthor2, form.coauthor3].filter(Boolean).length > 1 ? "Autorzy artykułu" : "Autor artykułu"}
                      </p>
                      <p className="mt-1 text-lg font-black leading-tight">{form.author}</p>
                      <p className="text-sm text-white/80">
                        {form.coauthor ? `Współautorzy: ${[form.coauthor, form.coauthor2, form.coauthor3].filter(Boolean).join(", ")}` : "Podgląd uproszczony dla panelu admina."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Section>
          </div>

          <div id="display" className="scroll-mt-24">
          <Section title="Wygląd, etykiety i elementy" description="Układ wizualny artykułu, etykiety redakcyjne i kontrola widoczności modułów.">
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
              <LabelCard checked={form.articleType === "press_release"} onChange={setPressReleaseLabel} color="text-cyan-700" bgColor="bg-cyan-50" label="INFORMACJA PRASOWA" description="Ustawia typ artykułu na komunikat prasowy." />
              <LabelCard checked={form.labelUrgent ?? false} onChange={(value) => setField("labelUrgent", value)} color="text-red-600" bgColor="bg-red-50" label="PILNE" description="Ważna i pilna wiadomość." />
              <LabelCard checked={form.labelImportant ?? false} onChange={(value) => setField("labelImportant", value)} color="text-orange-600" bgColor="bg-orange-50" label="WAŻNE" description="Istotna informacja dla mieszkańców." />
              <LabelCard checked={form.labelOurNews ?? false} onChange={(value) => setField("labelOurNews", value)} color="text-blue-600" bgColor="bg-blue-50" label="NASZA WIADOMOŚĆ" description="Materiał własny redakcji." />
              <LabelCard checked={form.labelMustKnow ?? false} onChange={(value) => setField("labelMustKnow", value)} color="text-violet-700" bgColor="bg-violet-50" label="MUSISZ WIEDZIEĆ" description="Kluczowa wiadomość dla czytelnika." />
              <LabelCard checked={form.labelAuthorArticle ?? false} onChange={(value) => setField("labelAuthorArticle", value)} color="text-teal-700" bgColor="bg-teal-50" label="ARTYKUŁ AUTORA" description="Materiał źródłowy autora portalu." />
              <LabelCard checked={form.label18Plus ?? false} onChange={(value) => setField("label18Plus", value)} color="text-rose-700" bgColor="bg-rose-50" label="18+" description="Treść tylko dla dorosłych z bramką wiekową." />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <Label className="block text-xs">Elementy artykułu</Label>
                <Button type="button" size="sm" variant="outline" onClick={() => setField("articleElements", DEFAULT_ARTICLE_ELEMENTS.map((item) => ({ ...item })))}>
                  Przywróć domyślne
                </Button>
              </div>
              <ArticleElementsManager elements={articleElements} onChange={(next) => setField("articleElements", next)} />
            </div>
          </Section>
          </div>

          <div id="seo" className="scroll-mt-24">
          <Section title="SEO, źródła i stopka" description="Meta dane, źródła, bibliografia i informacje dodatkowe pod artykułem.">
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
          </div>

          <div id="extras" className="scroll-mt-24">
          <Section title="Tagi, partner i dodatki" description="Tagowanie, bohater artykułu, partner i dane towarzyszące publikacji.">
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
          </div>

          <div id="poll" className="scroll-mt-24">
          <Section title="Ankieta" description="Interaktywny moduł osadzony w artykule z pełnymi ustawieniami publikacji i wyników.">
            {!form.poll ? (
              <Button type="button" variant="outline" onClick={() => updatePoll(() => createDefaultPoll())}>
                <Plus className="mr-2 h-4 w-4" />
                Dodaj ankietę
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/20 p-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Moduł ankiety jest aktywny</p>
                    <p className="mt-1 text-xs text-muted-foreground">Ankieta pojawi się jako osobny blok w artykule, jeśli pozostanie widoczna.</p>
                  </div>
                  <Button type="button" size="sm" variant="outline" onClick={() => setField("poll", undefined)} className="text-red-600 hover:text-red-700">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Usuń ankietę
                  </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <Input value={form.poll.title} onChange={(e) => updatePoll((poll) => ({ ...poll, title: e.target.value }))} className="h-9 text-sm" placeholder="Tytuł ankiety" />
                  <Select value={form.poll.type} onValueChange={(value) => updatePoll((poll) => normalizePollForType(poll, value as ArticlePollData["type"]))}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent portal={false}>{POLL_TYPE_OPTIONS.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <Input value={form.poll.question} onChange={(e) => updatePoll((poll) => ({ ...poll, question: e.target.value }))} className="h-9 text-sm" placeholder="Pytanie" />
                <Textarea value={form.poll.description ?? ""} onChange={(e) => updatePoll((poll) => ({ ...poll, description: e.target.value }))} className="min-h-[80px] text-sm" placeholder="Opis ankiety" />

                {form.poll.type === "scale" ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <Label className="mb-1.5 block text-xs">Początek skali</Label>
                      <Input type="number" min={1} max={9} value={form.poll.scaleMin ?? 1} onChange={(e) => updatePoll((poll) => ({ ...poll, scaleMin: Number(e.target.value || 1), scaleMax: Math.max(Number(e.target.value || 1) + 1, poll.scaleMax ?? 5) }))} className="h-9 text-sm" />
                    </div>
                    <div>
                      <Label className="mb-1.5 block text-xs">Koniec skali</Label>
                      <Input type="number" min={(form.poll.scaleMin ?? 1) + 1} max={10} value={form.poll.scaleMax ?? 5} onChange={(e) => updatePoll((poll) => ({ ...poll, scaleMax: Math.max((poll.scaleMin ?? 1) + 1, Number(e.target.value || 5)) }))} className="h-9 text-sm" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label className="text-xs">Odpowiedzi</Label>
                      {form.poll.type !== "yes_no" && (
                      <Button type="button" size="sm" variant="outline" onClick={() => updatePoll((poll) => ({ ...poll, options: [...poll.options, createPollOption(`Odpowiedź ${poll.options.length + 1}`)] }))}>
                        <Plus className="mr-2 h-4 w-4" />
                        Dodaj odpowiedź
                      </Button>
                    )}
                    </div>
                    {form.poll.options.map((option, index) => (
                      <div key={option.id} className="flex gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">{index + 1}</div>
                        <Input value={option.text} onChange={(e) => updatePoll((poll) => ({ ...poll, options: poll.options.map((item) => item.id === option.id ? { ...item, text: e.target.value } : item) }))} className="h-8 text-sm" />
                        {form.poll!.type !== "yes_no" && form.poll!.options.length > 2 && (
                          <button type="button" onClick={() => updatePoll((poll) => ({ ...poll, options: poll.options.filter((item) => item.id !== option.id) }))} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-red-100 hover:text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {form.poll.type === "multiple" && (
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <Label className="mb-1.5 block text-xs">Minimalna liczba wyborów</Label>
                      <Input type="number" min={1} max={Math.max(1, form.poll.options.length)} value={form.poll.minChoices ?? 1} onChange={(e) => updatePoll((poll) => ({ ...poll, minChoices: Math.max(1, Number(e.target.value || 1)), maxChoices: Math.max(Math.max(1, Number(e.target.value || 1)), poll.maxChoices ?? poll.options.length) }))} className="h-9 text-sm" />
                    </div>
                    <div>
                      <Label className="mb-1.5 block text-xs">Maksymalna liczba wyborów</Label>
                      <Input type="number" min={form.poll.minChoices ?? 1} max={Math.max(form.poll.minChoices ?? 1, form.poll.options.length)} value={form.poll.maxChoices ?? form.poll.options.length} onChange={(e) => updatePoll((poll) => ({ ...poll, maxChoices: Math.max(poll.minChoices ?? 1, Number(e.target.value || poll.options.length)) }))} className="h-9 text-sm" />
                    </div>
                  </div>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-3 rounded-2xl border border-border bg-background p-4">
                    <p className="text-xs font-black uppercase tracking-[0.22em] text-muted-foreground">Status i widoczność</p>
                    <div>
                      <Label className="mb-1.5 block text-xs">Status ankiety</Label>
                      <Select value={form.poll.status} onValueChange={(value) => updatePoll((poll) => ({ ...poll, status: value as ArticlePollData["status"] }))}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent portal={false}>
                          <SelectItem value="active">Aktywna</SelectItem>
                          <SelectItem value="ended">Zakończona</SelectItem>
                          <SelectItem value="hidden">Ukryta</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <InlineSwitch label="Widoczna" description="Pokaż ankietę w artykule." checked={form.poll.isVisible} onCheckedChange={(value) => updatePoll((poll) => ({ ...poll, isVisible: value }))} />
                    <InlineSwitch label="Aktywna" description="Pozwól oddawać głosy." checked={form.poll.isEnabled} onCheckedChange={(value) => updatePoll((poll) => ({ ...poll, isEnabled: value }))} />
                  </div>
                  <div className="space-y-3 rounded-2xl border border-border bg-background p-4">
                    <p className="text-xs font-black uppercase tracking-[0.22em] text-muted-foreground">Wyniki i głosy</p>
                    <div>
                      <Label className="mb-1.5 block text-xs">Pokazuj wyniki</Label>
                      <Select value={form.poll.showResults} onValueChange={(value) => updatePoll((poll) => ({ ...poll, showResults: value as ArticlePollData["showResults"] }))}>
                        <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent portal={false}>
                          <SelectItem value="after_vote">Po oddaniu głosu</SelectItem>
                          <SelectItem value="always">Od razu</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <InlineSwitch label="Blokuj wielokrotne głosowanie" description="Jeden głos na użytkownika lub urządzenie." checked={form.poll.limitVoting} onCheckedChange={(value) => updatePoll((poll) => ({ ...poll, limitVoting: value }))} />
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <Label className="mb-1.5 block text-xs">Data rozpoczęcia</Label>
                    <input type="datetime-local" value={form.poll.startsAt ? new Date(form.poll.startsAt).toISOString().slice(0, 16) : ""} onChange={(e) => updatePoll((poll) => ({ ...poll, startsAt: e.target.value ? new Date(e.target.value).getTime() : undefined }))} className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm" />
                  </div>
                  <div>
                    <Label className="mb-1.5 block text-xs">Data zakończenia</Label>
                    <input type="datetime-local" value={form.poll.endsAt ? new Date(form.poll.endsAt).toISOString().slice(0, 16) : ""} onChange={(e) => updatePoll((poll) => ({ ...poll, endsAt: e.target.value ? new Date(e.target.value).getTime() : undefined }))} className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm" />
                  </div>
                </div>

                <ArticlePoll poll={form.poll} preview={true} />
              </div>
            )}
          </Section>
          </div>

          {isQuizArticle && (
            <div id="quiz" className="scroll-mt-24">
            <Section title="Quiz" description="Moduł lifestyle i rozrywkowy publikowany jako interaktywny artykuł typu QUIZ.">
              {form.quiz && (
                <div className="space-y-4">
                  <div className="rounded-[28px] border border-rose-200 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(255,241,242,0.98),rgba(255,247,237,0.98))] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-black uppercase tracking-[0.22em] text-rose-600">QUIZ</p>
                        <h3 className="mt-2 text-xl font-black text-slate-900">{form.quiz.quizTitle || "Nowy quiz"}</h3>
                        <p className="mt-2 text-sm text-slate-600">Ustaw typ quizu, pytania, odpowiedzi, zdjęcia i wynik końcowy. Front artykułu korzysta z tego samego modułu.</p>
                      </div>
                      <div className="rounded-2xl bg-white/80 px-4 py-3 text-center">
                        <p className="text-[11px] font-black uppercase tracking-[0.18em] text-rose-600">Pytania</p>
                        <p className="mt-1 text-3xl font-black text-slate-900">{form.quiz.questions.length}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Input value={form.quiz.quizTitle} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, quizTitle: e.target.value }))} className="h-9 text-sm" placeholder="Tytuł quizu" />
                    <Select value={form.quiz.quizType} onValueChange={(value) => updateQuiz((quiz) => normalizeQuizForType(quiz, value as ArticleQuizData["quizType"]))}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent portal={false}>{QUIZ_TYPE_OPTIONS.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <Textarea value={form.quiz.quizDescription} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, quizDescription: e.target.value }))} className="min-h-[90px] text-sm" placeholder="Opis quizu" />

                  <div className="space-y-3">
                    {form.quiz.questions.map((question, questionIndex) => (
                      <div key={question.id} className="rounded-2xl border border-border bg-background p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-black text-primary">{questionIndex + 1}</div>
                            <p className="text-sm font-bold text-foreground">Pytanie {questionIndex + 1}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button type="button" disabled={questionIndex === 0} onClick={() => updateQuiz((quiz) => {
                              const questions = [...quiz.questions];
                              [questions[questionIndex - 1], questions[questionIndex]] = [questions[questionIndex], questions[questionIndex - 1]];
                              return { ...quiz, questions };
                            })} className="rounded-lg p-2 text-muted-foreground hover:bg-muted disabled:opacity-30">
                              <MoveUp className="h-4 w-4" />
                            </button>
                            <button type="button" disabled={questionIndex === form.quiz!.questions.length - 1} onClick={() => updateQuiz((quiz) => {
                              const questions = [...quiz.questions];
                              [questions[questionIndex + 1], questions[questionIndex]] = [questions[questionIndex], questions[questionIndex + 1]];
                              return { ...quiz, questions };
                            })} className="rounded-lg p-2 text-muted-foreground hover:bg-muted disabled:opacity-30">
                              <MoveDown className="h-4 w-4" />
                            </button>
                            {form.quiz!.questions.length > 1 && (
                              <button type="button" onClick={() => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.filter((item) => item.id !== question.id) }))} className="rounded-lg p-2 text-muted-foreground hover:bg-red-100 hover:text-red-600">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="space-y-3">
                          <Input value={question.questionText} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, questionText: e.target.value } : item) }))} className="h-9 text-sm" placeholder="Treść pytania" />
                          <Input value={question.questionImage ?? ""} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, questionImage: e.target.value } : item) }))} className="h-9 text-sm" placeholder="URL zdjęcia (opcjonalnie)" />
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <Label className="text-xs">Odpowiedzi</Label>
                              {form.quiz!.quizType !== "true_false" && (
                                <Button type="button" size="sm" variant="outline" onClick={() => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, answers: [...item.answers, createQuizAnswer(`Odpowiedź ${item.answers.length + 1}`)] } : item) }))}>
                                  <Plus className="mr-2 h-4 w-4" />
                                  Dodaj odpowiedź
                                </Button>
                              )}
                            </div>
                            {question.answers.map((answer) => (
                              <div key={answer.id} className="grid gap-2 rounded-xl border border-border bg-muted/20 p-3 md:grid-cols-[1fr_auto_auto]">
                                <div className="space-y-2">
                                  <Input value={answer.answerText} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, answers: item.answers.map((candidate) => candidate.id === answer.id ? { ...candidate, answerText: e.target.value } : candidate) } : item) }))} className="h-8 text-sm" placeholder="Odpowiedź" />
                                  {(form.quiz!.quizType === "personality" || form.quiz!.quizType === "quick_pick") && (
                                    <Input value={answer.resultTag ?? ""} onChange={(e) => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, answers: item.answers.map((candidate) => candidate.id === answer.id ? { ...candidate, resultTag: e.target.value } : candidate) } : item) }))} className="h-8 text-sm" placeholder="Wynik / typ" />
                                  )}
                                </div>
                                {(form.quiz!.quizType === "knowledge" || form.quiz!.quizType === "image" || form.quiz!.quizType === "true_false") && (
                                  <Button type="button" size="sm" variant={answer.isCorrect ? "default" : "outline"} onClick={() => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, answers: item.answers.map((candidate) => ({ ...candidate, isCorrect: candidate.id === answer.id })) } : item) }))}>
                                    Poprawna
                                  </Button>
                                )}
                                {form.quiz!.quizType !== "true_false" && question.answers.length > 2 && (
                                  <button type="button" onClick={() => updateQuiz((quiz) => ({ ...quiz, questions: quiz.questions.map((item) => item.id === question.id ? { ...item, answers: item.answers.filter((candidate) => candidate.id !== answer.id) } : item) }))} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-red-100 hover:text-red-600">
                                    <Trash2 className="h-4 w-4" />
                                  </button>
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
            </div>
          )}

          {article?._id && (
            <div id="updates" className="scroll-mt-24">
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
            </div>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-[linear-gradient(140deg,rgba(255,255,255,0.98),rgba(248,250,252,0.98),rgba(239,246,255,0.96))] shadow-sm">
            <div className="border-b border-slate-200/80 px-5 py-4">
              <p className="text-xs font-black uppercase tracking-[0.24em] text-sky-700">Panel artykułu</p>
              <h3 className="mt-2 text-xl font-black text-slate-900">{form.title || "Nowy artykuł"}</h3>
              <p className="mt-1 text-sm text-slate-600">Szybka orientacja w strukturze edycji i statusie publikacji.</p>
            </div>
            <div className="grid grid-cols-2 gap-px bg-slate-200/80">
              <div className="bg-white px-4 py-3">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">Słowa</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{wordCount}</p>
              </div>
              <div className="bg-white px-4 py-3">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">Tagi</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{form.tags?.length ?? 0}</p>
              </div>
              <div className="bg-white px-4 py-3">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">Ankieta</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{form.poll ? "Dodana" : "Brak"}</p>
              </div>
              <div className="bg-white px-4 py-3">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">Quiz</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{isQuizArticle ? `${form.quiz?.questions.length ?? 0} pytań` : "Nieaktywny"}</p>
              </div>
            </div>
          </section>

          <Section title="Nawigacja sekcji" description="Skok do wybranej części formularza.">
            <div className="grid gap-2">
              {sectionLinks.map((section) => (
                <a key={section.id} href={`#${section.id}`} className="rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground">
                  {section.label}
                </a>
              ))}
            </div>
          </Section>

          <Section title="Status publikacji" description="Najważniejsze parametry publikacji i identyfikacji artykułu.">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Status</span><span className="font-semibold">{STATUS_OPTIONS.find((item) => item.value === form.status)?.label ?? "Szkic"}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Typ</span><span className="font-semibold">{ARTICLE_TYPES.find((item) => item.value === form.articleType)?.label ?? "Wiadomość"}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Kategoria</span><span className="font-semibold">{CATEGORIES.find((item) => item.value === form.category)?.label ?? form.category}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Autor</span><span className="font-semibold">{form.author || "Brak"}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Publikacja</span><span className="font-semibold">{new Date(form.publishedAt).toLocaleString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span></div>
            </div>
          </Section>

          <Section title="Aktywne etykiety" description="Bieżące oznaczenia i wyróżnienia.">
            <div className="flex flex-wrap gap-2">
              {activeLabels.length > 0 ? activeLabels.map((label) => <Badge key={label}>{label}</Badge>) : <p className="text-sm text-muted-foreground">Brak aktywnych etykiet.</p>}
            </div>
          </Section>

          <Section title="Szybkie akcje" description="Najczęstsze działania redaktora.">
            <div className="grid gap-3">
              <Button variant="outline" onClick={() => handleSave()} disabled={saving}><Save className="mr-2 h-4 w-4" />Zapisz szkic</Button>
              <Button onClick={() => handleSave("published")} disabled={saving}><Send className="mr-2 h-4 w-4" />Opublikuj</Button>
              {article?._id && (
                <a href={`/${form.slug || article._id}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted">
                  <Eye className="h-4 w-4" />
                  Podgląd artykułu
                </a>
              )}
              <Button variant="outline" onClick={onCancel}><ArrowLeft className="mr-2 h-4 w-4" />Wróć do listy</Button>
            </div>
          </Section>
        </aside>
      </div>
    </div>
  );
}
