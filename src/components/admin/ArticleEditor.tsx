import { useState, useEffect, useCallback } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import {
  FileText, Mic, BarChart2, Newspaper, Lightbulb, DollarSign,
  Image, Quote, Minus, Bold, Italic, Link2, List, Hash,
  Settings, Globe, BookOpen, Plus, Trash2,
  Save, ArrowLeft, Upload, Clock,
  CheckCircle, Archive, Send, Code, User,
  AlertTriangle, Info, Star, Zap, PenTool, ShieldCheck, ChevronDown, ChevronUp,
  ChevronLeft, ChevronRight,
  Eye, Users, Underline, AlignLeft, AlignCenter, AlignRight,
  ListOrdered, Strikethrough, Undo, Redo, Type,
  Palette, Layout, Database, MoreHorizontal, SlidersHorizontal,
  ExternalLink, MessageSquare, Link, Copy, Check,
  Heading1, Heading2, Heading3, Table, Video, MapPin,
  Columns, AlignJustify, Maximize2, BookMarked, Newspaper as NewsIcon,
  GripVertical, ImageIcon, AlignVerticalJustifyStart, AlignVerticalJustifyEnd, LayoutGrid, Layers,
  Monitor, Smartphone, Tablet, PanelLeft, PanelRight, PanelTop, Brain,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import AuthorFooterCard from "@/components/AuthorFooterCard";
import ArticlePoll, { type ArticlePollData } from "@/components/article/ArticlePoll";
import ArticleQuiz, { type ArticleQuizData } from "@/components/article/ArticleQuiz";

// Tiptap
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import UnderlineExtension from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";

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
  { value: "news", label: "Wiadomość", icon: Newspaper },
  { value: "interview", label: "Wywiad", icon: Mic },
  { value: "analysis", label: "Analiza", icon: BarChart2 },
  { value: "report", label: "Reportaż", icon: FileText },
  { value: "opinion", label: "Opinia", icon: Lightbulb },
  { value: "dialog", label: "Dialog", icon: Users },
  { value: "press_release", label: "Komunikat", icon: Send },
  { value: "sponsored", label: "Sponsorowany", icon: DollarSign },
  { value: "quiz", label: "Quiz", icon: Brain },
];

const LAYOUTS = [
  {
    value: "standard",
    label: "Standardowy",
    icon: AlignJustify,
    desc: "Klasyczny układ z treścią i bocznym paskiem",
    preview: "bg-white border-2",
  },
  {
    value: "wide",
    label: "Szeroki",
    icon: Maximize2,
    desc: "Szeroka treść, mniejszy sidebar",
    preview: "bg-white border-2",
  },
  {
    value: "fullwidth",
    label: "Pełna szerokość",
    icon: Columns,
    desc: "Treść na całą szerokość strony",
    preview: "bg-white border-2",
  },
  {
    value: "magazine",
    label: "Magazynowy",
    icon: BookMarked,
    desc: "Układ inspirowany magazynami",
    preview: "bg-white border-2",
  },
  {
    value: "minimal",
    label: "Minimalny",
    icon: Minus,
    desc: "Czysty, minimalistyczny wygląd",
    preview: "bg-white border-2",
  },
  {
    value: "hero",
    label: "Hero",
    icon: PanelTop,
    desc: "Duże zdjęcie na górze, pełna szerokość",
    preview: "bg-white border-2",
  },
];

const GRAPHICS_LAYOUTS = [
  { value: "top", label: "Zdjęcie na górze", icon: AlignVerticalJustifyStart, desc: "Zdjęcie główne nad tytułem" },
  { value: "left", label: "Zdjęcie po lewej", icon: PanelLeft, desc: "Zdjęcie obok treści (lewo)" },
  { value: "right", label: "Zdjęcie po prawej", icon: PanelRight, desc: "Zdjęcie obok treści (prawo)" },
  { value: "background", label: "Tło", icon: Layers, desc: "Zdjęcie jako tło nagłówka" },
  { value: "none", label: "Bez zdjęcia", icon: ImageIcon, desc: "Artykuł bez zdjęcia głównego" },
];

const CATEGORY_LAYOUTS = [
  { value: "default", label: "Domyślny", icon: LayoutGrid, desc: "Standardowy układ kategorii" },
  { value: "highlight", label: "Wyróżnienie", icon: Star, desc: "Kolorowe tło kategorii" },
  { value: "minimal", label: "Minimalistyczny", icon: AlignJustify, desc: "Wąski, skupiony układ" },
  { value: "magazine", label: "Magazyn", icon: BookMarked, desc: "Układ magazynowy z bocznym paskiem" },
  { value: "grid", label: "Siatka", icon: Columns, desc: "Artykuły w siatce 3 kolumny" },
  { value: "list", label: "Lista", icon: AlignJustify, desc: "Artykuły w liście pionowej" },
  { value: "featured", label: "Wyróżniony", icon: Star, desc: "Jeden duży artykuł + lista" },
];

const DEFAULT_ARTICLE_ELEMENTS = [
  { id: "image", label: "Zdjęcie główne", icon: "IMG", enabled: true, locked: false },
  { id: "author", label: "Autor", icon: "AU", enabled: true, locked: false },
  { id: "excerpt", label: "Lead / zajawka", icon: "¶", enabled: true, locked: false },
  { id: "content", label: "Treść artykułu", icon: "TXT", enabled: true, locked: true },
  { id: "source", label: "Źródło", icon: "🔗", enabled: true, locked: false },
  { id: "expert_quote", label: "Cytat eksperta", icon: "\"\"", enabled: true, locked: false },
  { id: "updates", label: "Aktualizacje", icon: "🔄", enabled: true, locked: false },
  { id: "patronage", label: "Patronat", icon: "⭐", enabled: true, locked: false },
  { id: "partner", label: "Partner", icon: "🤝", enabled: true, locked: false },
  { id: "poll", label: "Ankieta", icon: "🗳", enabled: false, locked: false },
  { id: "tags", label: "Tagi", icon: "#", enabled: true, locked: false },
  { id: "bibliography", label: "Bibliografia / Źródła", icon: "📚", enabled: true, locked: false },
  { id: "comments", label: "Komentarze", icon: "💬", enabled: true, locked: false },
];

const STATUS_OPTIONS = [
  { value: "draft", label: "Szkic", icon: FileText, color: "text-gray-500" },
  { value: "published", label: "Opublikowany", icon: CheckCircle, color: "text-green-600" },
  { value: "scheduled", label: "Zaplanowany", icon: Clock, color: "text-blue-600" },
  { value: "archived", label: "Zarchiwizowany", icon: Archive, color: "text-orange-500" },
];

const BOTTOM_TABS = [
  { id: "settings", label: "Ustawienia", icon: Settings },
  { id: "appearance", label: "Wygląd", icon: Palette },
  { id: "layout", label: "Układ", icon: Layout },
  { id: "sources", label: "Źródła", icon: BookOpen },
  { id: "additional", label: "Dodatki", icon: Star },
];

const POLL_TYPE_OPTIONS = [
  { value: "single", label: "Jednokrotnego wyboru", desc: "Jedna odpowiedź, wyniki procentowe" },
  { value: "multiple", label: "Wielokrotnego wyboru", desc: "Kilka odpowiedzi z limitem wyboru" },
  { value: "yes_no", label: "Tak / Nie / Nie mam zdania", desc: "Szybka ankieta opinii z 3 odpowiedziami" },
  { value: "scale", label: "Ocena / Skala", desc: "Ocena np. 1-5 lub 1-10" },
] as const;

function createPollOption(text = "") {
  return {
    id: `option-${Math.random().toString(36).slice(2, 9)}`,
    text,
    votes: 0,
  };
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

const QUIZ_TYPE_OPTIONS = [
  { value: "knowledge", label: "Quiz wiedzy", desc: "4 odpowiedzi, 1 poprawna" },
  { value: "personality", label: "Quiz osobowości", desc: "Wynik typu użytkownika" },
  { value: "image", label: "Quiz obrazkowy", desc: "Pytania ze zdjęciem" },
  { value: "quick_pick", label: "Quiz szybkiego wyboru", desc: "Lekki quiz rozrywkowy" },
  { value: "true_false", label: "Quiz true / false", desc: "Prawda albo fałsz" },
] as const;

function createQuizAnswer(text = "", extra?: Partial<ArticleQuizData["questions"][number]["answers"][number]>) {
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
    quizDescription: "Krótki opis quizu dla czytelnika.",
    quizType: "knowledge",
    questions: [createQuizQuestion("knowledge")],
  };
}

// Content blocks that can be inserted
const CONTENT_BLOCKS = [
  { type: "h2", label: "Nagłówek H2", icon: Heading2, desc: "Duży nagłówek sekcji" },
  { type: "h3", label: "Nagłówek H3", icon: Heading3, desc: "Mniejszy nagłówek" },
  { type: "quote", label: "Cytat", icon: Quote, desc: "Blok cytatu" },
  { type: "expertquote", label: "Cytat eksperta", icon: MessageSquare, desc: "Wyróżniony cytat" },
  { type: "list", label: "Lista punktowana", icon: List, desc: "Lista z punktami" },
  { type: "orderedlist", label: "Lista numerowana", icon: ListOrdered, desc: "Lista z numerami" },
  { type: "separator", label: "Separator", icon: Minus, desc: "Linia podziału" },
  { type: "image", label: "Zdjęcie", icon: Image, desc: "Wstaw zdjęcie z URL" },
  { type: "link", label: "Link", icon: Link2, desc: "Wstaw hiperłącze" },
  { type: "code", label: "Kod", icon: Code, desc: "Blok kodu" },
  { type: "bold", label: "Pogrubienie", icon: Bold, desc: "Pogrubiony tekst" },
  { type: "table_info", label: "Tabela info", icon: Table, desc: "Tabela z danymi" },
];

// ─── Article Elements Drag Manager ───────────────────────────────────────────
type ArticleElement = {
  id: string;
  label: string;
  icon: string;
  enabled: boolean;
  locked: boolean;
};

function ArticleElementsManager({ elements, onChange }: { elements: ArticleElement[]; onChange: (els: ArticleElement[]) => void }) {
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

// ─── Layout Tab Component ─────────────────────────────────────────────────────
function LayoutTab({ form, set }: { form: ArticleType; set: (key: keyof ArticleType, value: any) => void }) {
  const articleElements: ArticleElement[] = form.articleElements ?? DEFAULT_ARTICLE_ELEMENTS;
  const setArticleElements = (val: ArticleElement[] | ((prev: ArticleElement[]) => ArticleElement[])) => {
    const next = typeof val === "function" ? val(articleElements) : val;
    set("articleElements", next);
  };
  const graphicsLayout = form.graphicsLayout ?? "top";
  const setGraphicsLayout = (val: string) => set("graphicsLayout", val);
  const categoryLayout = form.categoryLayout ?? "default";
  const setCategoryLayout = (val: string) => set("categoryLayout", val);
  const [layoutSubTab, setLayoutSubTab] = useState<"article" | "graphics" | "category" | "elements">("article");

  const subTabs = [
    { id: "article" as const, label: "Układ artykułu", icon: Layout },
    { id: "graphics" as const, label: "Układ grafiki", icon: ImageIcon },
    { id: "category" as const, label: "Układ kategorii", icon: LayoutGrid },
    { id: "elements" as const, label: "Elementy", icon: Layers },
  ];

  return (
    <div className="space-y-4">
      {/* Sub-tab navigation */}
      <div className="flex gap-1 p-1 bg-muted/40 rounded-xl border border-border">
        {subTabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLayoutSubTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
                layoutSubTab === tab.id ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Article Layout */}
      {layoutSubTab === "article" && (
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold text-foreground mb-1">Wybierz styl układu artykułu</p>
            <p className="text-xs text-muted-foreground mb-3">Określa jak artykuł jest wyświetlany na stronie</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {LAYOUTS.map(l => {
              const Icon = l.icon;
              const isSelected = form.layout === l.value;
              return (
                <button
                  key={l.value}
                  type="button"
                  onClick={() => set("layout", l.value)}
                  className={`group relative flex flex-col gap-2 p-3 rounded-xl border-2 transition-all text-left ${
                    isSelected ? "border-primary bg-primary/5 shadow-sm" : "border-border hover:border-primary/40 hover:bg-muted/30"
                  }`}
                >
                  {/* Visual preview */}
                  <div className={`w-full h-14 rounded-lg border overflow-hidden flex flex-col gap-0.5 p-1.5 ${isSelected ? "bg-primary/10 border-primary/30" : "bg-muted/30 border-border"}`}>
                    {l.value === "standard" && (
                      <>
                        <div className="h-2 bg-current opacity-20 rounded w-3/4" />
                        <div className="flex gap-1 flex-1">
                          <div className="flex-1 bg-current opacity-10 rounded" />
                          <div className="w-1/3 bg-current opacity-10 rounded" />
                        </div>
                      </>
                    )}
                    {l.value === "wide" && (
                      <>
                        <div className="h-2 bg-current opacity-20 rounded w-full" />
                        <div className="flex gap-1 flex-1">
                          <div className="flex-[2] bg-current opacity-10 rounded" />
                          <div className="w-1/4 bg-current opacity-10 rounded" />
                        </div>
                      </>
                    )}
                    {l.value === "fullwidth" && (
                      <>
                        <div className="h-2 bg-current opacity-20 rounded w-full" />
                        <div className="flex-1 bg-current opacity-10 rounded" />
                      </>
                    )}
                    {l.value === "magazine" && (
                      <>
                        <div className="h-2 bg-current opacity-20 rounded w-2/3" />
                        <div className="flex gap-1 flex-1">
                          <div className="flex-1 bg-current opacity-10 rounded" />
                          <div className="flex-1 bg-current opacity-10 rounded" />
                          <div className="flex-1 bg-current opacity-10 rounded" />
                        </div>
                      </>
                    )}
                    {l.value === "minimal" && (
                      <>
                        <div className="h-2 bg-current opacity-20 rounded w-1/2 mx-auto" />
                        <div className="w-2/3 mx-auto flex-1 bg-current opacity-10 rounded" />
                      </>
                    )}
                    {l.value === "hero" && (
                      <>
                        <div className="h-5 bg-current opacity-15 rounded w-full" />
                        <div className="h-1.5 bg-current opacity-20 rounded w-3/4 mt-0.5" />
                        <div className="flex-1 bg-current opacity-10 rounded mt-0.5" />
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                    <span className={`text-xs font-semibold ${isSelected ? "text-primary" : "text-foreground"}`}>{l.label}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-tight">{l.desc}</p>
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Author Footer Style */}
          <div className="pt-2 border-t border-border">
            <p className="text-xs font-semibold text-foreground mb-1">Stopka Autora</p>
            <p className="text-xs text-muted-foreground mb-2">Styl stopki wyświetlanej pod artykułem</p>
            <div className="flex gap-2">
              {[
                { value: "graphic", label: "Stopka Autora (główna)", desc: "Jasna, nowoczesna" },
                { value: "business", label: "Wizytówkowa", desc: "Karta biznesowa" },
                { value: "classic", label: "Klasyczna", desc: "Klasyczna z gradientem" },
                { value: "none", label: "Brak stopki", desc: "Ukryj stopkę autora" },
              ].map(opt => {
                const isSelected = (form.authorFooterStyle ?? "graphic") === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => set("authorFooterStyle", opt.value)}
                    className={`flex-1 flex flex-col gap-1 p-2.5 rounded-xl border-2 transition-all text-left ${
                      isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/40 hover:bg-muted/30"
                    }`}
                  >
                    <p className={`text-xs font-semibold ${isSelected ? "text-primary" : "text-foreground"}`}>{opt.label}</p>
                    <p className="text-[10px] text-muted-foreground">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live preview of author footer */}
          {form.author && (form.authorFooterStyle ?? "graphic") !== "none" && (
            <div className="pt-2 border-t border-border">
              <p className="text-xs font-semibold text-foreground mb-2">Podgląd stopki autora</p>
              <div className="pointer-events-none opacity-90 scale-95 origin-top">
                <AuthorFooterCard
                  authorName={form.author}
                  coauthorName={form.coauthor}
                  coauthor2={form.coauthor2}
                  coauthor3={form.coauthor3}
                  style={form.authorFooterStyle as "graphic" | "business" | "classic" | "none" | undefined}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Graphics Layout */}
      {layoutSubTab === "graphics" && (
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold text-foreground mb-1">Pozycja zdjęcia głównego</p>
            <p className="text-xs text-muted-foreground mb-3">Określa gdzie i jak wyświetlane jest zdjęcie główne artykułu</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {GRAPHICS_LAYOUTS.map(gl => {
              const Icon = gl.icon;
              const isSelected = graphicsLayout === gl.value;
              return (
                <button
                  key={gl.value}
                  type="button"
                  onClick={() => setGraphicsLayout(gl.value)}
                  className={`flex items-start gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                    isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/40 hover:bg-muted/30"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isSelected ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className={`text-xs font-semibold ${isSelected ? "text-primary" : "text-foreground"}`}>{gl.label}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{gl.desc}</p>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-primary ml-auto flex-shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>

          {/* Responsive preview */}
          <div className="pt-3 border-t border-border">
            <p className="text-xs font-semibold text-foreground mb-2">Podgląd responsywny</p>
            <div className="flex gap-2">
              {[
                { icon: Monitor, label: "Desktop", active: true },
                { icon: Tablet, label: "Tablet", active: false },
                { icon: Smartphone, label: "Mobile", active: false },
              ].map(({ icon: Icon, label, active }) => (
                <div key={label} className={`flex-1 flex flex-col items-center gap-1 p-2 rounded-lg border ${active ? "border-primary/40 bg-primary/5" : "border-border bg-muted/20"}`}>
                  <Icon className={`w-4 h-4 ${active ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="text-[10px] text-muted-foreground">{label}</span>
                  <div className="w-full h-8 bg-muted/40 rounded flex items-center justify-center">
                    <span className="text-[9px] text-muted-foreground">
                      {active ? graphicsLayout : "auto"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Category Layout */}
      {layoutSubTab === "category" && (
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold text-foreground mb-1">Układ strony kategorii</p>
            <p className="text-xs text-muted-foreground mb-3">Jak artykuły tej kategorii są wyświetlane na stronie kategorii</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {CATEGORY_LAYOUTS.map(cl => {
              const Icon = cl.icon;
              const isSelected = categoryLayout === cl.value;
              return (
                <button
                  key={cl.value}
                  type="button"
                  onClick={() => setCategoryLayout(cl.value)}
                  className={`flex items-start gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                    isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/40 hover:bg-muted/30"
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${isSelected ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className={`text-xs font-semibold ${isSelected ? "text-primary" : "text-foreground"}`}>{cl.label}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{cl.desc}</p>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>

          {/* Category color accent */}
          <div className="pt-3 border-t border-border">
            <p className="text-xs font-semibold text-foreground mb-2">Kolor akcentu kategorii</p>
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  type="button"
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                    cat.value === form.category ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/40"
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${cat.color}`} />
                  {cat.label}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5">Aktywna kategoria: <strong>{CATEGORIES.find(c => c.value === form.category)?.label ?? form.category}</strong></p>
          </div>
        </div>
      )}

      {/* Article Elements */}
      {layoutSubTab === "elements" && (
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold text-foreground mb-1">Menedżer elementów artykułu</p>
            <p className="text-xs text-muted-foreground mb-3">Przeciągnij elementy, aby zmienić kolejność wyświetlania na stronie artykułu</p>
          </div>
          <ArticleElementsManager
            elements={articleElements}
            onChange={setArticleElements}
          />
          <div className="pt-2 border-t border-border flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground">
              Aktywne: {articleElements.filter(e => e.enabled).length} / {articleElements.length}
            </p>
            <button
              type="button"
              onClick={() => setArticleElements(DEFAULT_ARTICLE_ELEMENTS)}
              className="text-[10px] text-muted-foreground hover:text-foreground underline transition-colors"
            >
              Przywróć domyślne
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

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
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (c) => ({ ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" }[c] ?? c))
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function AuthorAutocomplete({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const authors = useQuery(api.users.getAuthors);
  const [open, setOpen] = useState(false);
  const [inputVal, setInputVal] = useState(value);

  useEffect(() => { if (!open) setInputVal(value); }, [value, open]);

  const filtered = (authors ?? []).filter(
    (u) => u.name && u.name.toLowerCase().includes(inputVal.toLowerCase()) && inputVal.length > 0
  );

  const handleSelect = (name: string) => { setInputVal(name); onChange(name); setOpen(false); };

  return (
    <div className="relative">
      <div className="relative">
        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <Input
          value={inputVal}
          onChange={e => { setInputVal(e.target.value); onChange(e.target.value); setOpen(true); }}
          onFocus={() => inputVal.length > 0 && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={placeholder ?? "Imię i nazwisko autora"}
          className="h-9 text-sm pl-8"
        />
      </div>
      <AnimatePresence>
        {open && filtered.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 top-full left-0 right-0 mt-1 bg-popover border border-border rounded-xl shadow-xl overflow-hidden"
          >
            {filtered.slice(0, 6).map((u) => (
              <button key={u._id} type="button" onMouseDown={() => handleSelect(u.name!)}
                className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm hover:bg-muted transition-colors text-left"
              >
                {u.image ? (
                  <img src={u.image} alt="" className="w-7 h-7 rounded-full object-cover flex-shrink-0 ring-2 ring-border" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{u.name}</div>
                  {u.subtitle && <div className="text-xs text-muted-foreground truncate">{u.subtitle}</div>}
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LabelCard({ checked, onChange, color, bgColor, label, description, icon: Icon }: {
  checked: boolean; onChange: (v: boolean) => void; color: string; bgColor: string; label: string; description: string; icon?: any
}) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
        checked ? `border-current ${color} ${bgColor}` : "border-border text-muted-foreground hover:border-border/80 hover:bg-muted/30"
      }`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${checked ? "bg-current/15" : "bg-muted"}`}>
        {Icon && <Icon className="w-4 h-4" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold tracking-wide">{label}</div>
        <div className="text-xs opacity-60 truncate mt-0.5">{description}</div>
      </div>
      <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
        checked ? "border-current bg-current" : "border-muted-foreground/30"
      }`}>
        {checked && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
      </div>
    </button>
  );
}

function CollapsibleSection({ title, children, defaultOpen = true, badge }: { title: string; children: React.ReactNode; defaultOpen?: boolean; badge?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button type="button" onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between py-2 text-left group">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">{title}</span>
          {badge && <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-semibold">{badge}</span>}
        </div>
        {open ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="pb-4 space-y-2.5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TipBtn({ onClick, active, title, children }: { onClick: () => void; active?: boolean; title: string; children: React.ReactNode }) {
  return (
    <button type="button" title={title} onMouseDown={e => { e.preventDefault(); onClick(); }}
      className={`p-1.5 rounded-md transition-all ${active ? "bg-primary text-primary-foreground" : "hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}

function WysiwygToolbar({ editor }: { editor: any }) {
  if (!editor) return null;
  const addImage = () => { const url = window.prompt("URL zdjęcia:"); if (url) editor.chain().focus().setImage({ src: url }).run(); };
  const setLink = () => { const url = window.prompt("URL linku:"); if (url) editor.chain().focus().setLink({ href: url }).run(); else editor.chain().focus().unsetLink().run(); };

  return (
    <div className="flex items-center gap-0.5 p-2 bg-muted/50 border-b border-border flex-wrap sticky top-0 z-10">
      <TipBtn onClick={() => editor.chain().focus().undo().run()} title="Cofnij"><Undo className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().redo().run()} title="Ponów"><Redo className="w-3.5 h-3.5" /></TipBtn>
      <div className="w-px h-4 bg-border mx-1" />
      <TipBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} title="H2"><span className="text-xs font-bold">H2</span></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })} title="H3"><span className="text-xs font-bold">H3</span></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setParagraph().run()} active={editor.isActive("paragraph")} title="Akapit"><Type className="w-3.5 h-3.5" /></TipBtn>
      <div className="w-px h-4 bg-border mx-1" />
      <TipBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Pogrubienie"><Bold className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Kursywa"><Italic className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Podkreślenie"><Underline className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Przekreślenie"><Strikethrough className="w-3.5 h-3.5" /></TipBtn>
      <div className="w-px h-4 bg-border mx-1" />
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="Do lewej"><AlignLeft className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="Wyśrodkuj"><AlignCenter className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="Do prawej"><AlignRight className="w-3.5 h-3.5" /></TipBtn>
      <div className="w-px h-4 bg-border mx-1" />
      <TipBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Lista punktowana"><List className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Lista numerowana"><ListOrdered className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="Cytat"><Quote className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Separator"><Minus className="w-3.5 h-3.5" /></TipBtn>
      <div className="w-px h-4 bg-border mx-1" />
      <TipBtn onClick={setLink} active={editor.isActive("link")} title="Link"><Link2 className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={addImage} title="Wstaw zdjęcie"><Image className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} title="Kod inline"><Code className="w-3.5 h-3.5" /></TipBtn>
      <TipBtn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")} title="Blok kodu"><Hash className="w-3.5 h-3.5" /></TipBtn>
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

  const updates = useQuery(api.articles.getUpdates, article?._id ? { articleId: article._id } : "skip");
  const currentUser = useQuery(api.users.currentUser);

  const [form, setForm] = useState<ArticleType>({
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
    articleElements: article?.articleElements ?? DEFAULT_ARTICLE_ELEMENTS,
    poll: article?.poll,
    quiz: article?.quiz,
  });

  const [tagInput, setTagInput] = useState("");
  const [showCoauthor, setShowCoauthor] = useState(!!(article?.coauthor && article.coauthor.trim()));
  const [showCoauthor2, setShowCoauthor2] = useState(!!(article?.coauthor2 && article.coauthor2.trim()));
  const [showCoauthor3, setShowCoauthor3] = useState(!!(article?.coauthor3 && article.coauthor3.trim()));
  const [saving, setSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [bottomTab, setBottomTab] = useState("settings");
  const [bottomOpen, setBottomOpen] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [newUpdateTitle, setNewUpdateTitle] = useState("");
  const [newUpdateContent, setNewUpdateContent] = useState("");
  const [addingUpdate, setAddingUpdate] = useState(false);
  const [editorMode, setEditorMode] = useState<"visual" | "html">("visual");
  const [htmlContent, setHtmlContent] = useState(article?.content ?? "");
  const [slugCopied, setSlugCopied] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(!!article?.slug);
  const [blocksDropdownOpen, setBlocksDropdownOpen] = useState(false);

  const set = (key: keyof ArticleType, value: any) => setForm(f => ({ ...f, [key]: value }));
  const isPressRelease = form.articleType === "press_release";
  const setPressReleaseLabel = (enabled: boolean) => {
    if (enabled) {
      set("articleType", "press_release");
      return;
    }
    if (form.articleType === "press_release") {
      set("articleType", "news");
    }
  };
  const currentPoll = form.poll;
  const currentQuiz = form.quiz;
  const isQuizArticle = form.articleType === "quiz";
  const syncPollElement = (enabled: boolean) => {
    set("articleElements", (form.articleElements ?? DEFAULT_ARTICLE_ELEMENTS).map((element) =>
      element.id === "poll" ? { ...element, enabled } : element,
    ));
  };
  const updatePoll = (updater: (poll: ArticlePollData) => ArticlePollData) => {
    const next = updater(form.poll ?? createDefaultPoll());
    set("poll", next);
    syncPollElement(next.isVisible);
  };
  const addPollModule = () => {
    const nextPoll = form.poll ?? createDefaultPoll();
    set("poll", nextPoll);
    syncPollElement(true);
    setBottomTab("additional");
    setBottomOpen(true);
  };
  const removePollModule = () => {
    set("poll", undefined);
    syncPollElement(false);
  };
  const updateQuiz = (updater: (quiz: ArticleQuizData) => ArticleQuizData) => {
    const next = updater(form.quiz ?? createDefaultQuiz());
    set("quiz", next);
  };
  const addQuizModule = () => {
    set("quiz", form.quiz ?? createDefaultQuiz());
    setBottomTab("additional");
    setBottomOpen(true);
  };

  // Auto-generate slug from title
  useEffect(() => {
    if (!slugManuallyEdited && form.title) {
      set("slug", generateSlug(form.title));
    }
  }, [form.title, slugManuallyEdited]);

  // Auto-assign logged-in user as author for new articles
  useEffect(() => {
    if (!article && currentUser?.name && !form.author) {
      set("author", currentUser.name);
    }
  }, [currentUser, article]);

  useEffect(() => {
    const pollEnabled = (form.articleElements ?? DEFAULT_ARTICLE_ELEMENTS).some((element) => element.id === "poll" && element.enabled);
    if (form.poll?.isVisible && !pollEnabled) {
      syncPollElement(true);
    }
    if (!form.poll && pollEnabled) {
      syncPollElement(false);
    }
  }, [form.poll?.id, form.poll?.isVisible]);

  useEffect(() => {
    if (form.articleType === "quiz" && !form.quiz) {
      set("quiz", createDefaultQuiz());
    }
  }, [form.articleType, form.quiz]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      UnderlineExtension,
      ImageExtension,
      LinkExtension.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Zacznij pisać treść artykułu..." }),
    ],
    content: article?.content ?? "",
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      setForm(f => ({ ...f, content: html }));
      setHtmlContent(html);
    },
  });

  const handleHtmlChange = useCallback((val: string) => {
    setHtmlContent(val);
    setForm(f => ({ ...f, content: val }));
  }, []);

  const syncHtmlToEditor = useCallback(() => {
    if (editor && htmlContent !== editor.getHTML()) {
      editor.commands.setContent(htmlContent);
    }
  }, [editor, htmlContent]);

  const wordCount = form.content.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (tag && !form.tags?.includes(tag)) set("tags", [...(form.tags ?? []), tag]);
    setTagInput("");
  };
  const removeTag = (tag: string) => set("tags", form.tags?.filter(t => t !== tag) ?? []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, { method: "POST", headers: { "Content-Type": file.type }, body: file });
      const { storageId } = await result.json();
      const url = await getFileUrl({ storageId });
      if (url) set("imageUrl", url);
      toast.success("Zdjęcie przesłane");
    } catch { toast.error("Błąd przesyłania zdjęcia"); }
    finally { setIsUploading(false); }
  };

  const handleSave = async (statusOverride?: string) => {
    if (!form.title.trim()) { toast.error("Tytuł jest wymagany"); return; }
    if (!form.excerpt.trim()) { toast.error("Lead jest wymagany"); return; }
    if (!form.content.trim() || form.content === "<p></p>") { toast.error("Treść jest wymagana"); return; }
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
    } catch (err: any) { toast.error(err.message ?? "Błąd zapisu"); }
    finally { setSaving(false); }
  };

  const handleAddUpdate = async () => {
    if (!article?._id || !newUpdateTitle.trim() || !newUpdateContent.trim()) return;
    setAddingUpdate(true);
    try {
      await addUpdate({ articleId: article._id, title: newUpdateTitle, content: newUpdateContent, author: form.author });
      setNewUpdateTitle(""); setNewUpdateContent("");
      toast.success("Aktualizacja dodana");
    } catch { toast.error("Błąd dodawania aktualizacji"); }
    finally { setAddingUpdate(false); }
  };

  const copySlugUrl = () => {
    const url = `${window.location.origin}/${form.slug || article?._id}`;
    navigator.clipboard.writeText(url);
    setSlugCopied(true);
    setTimeout(() => setSlugCopied(false), 2000);
    toast.success("Link skopiowany");
  };

  const currentStatus = STATUS_OPTIONS.find(s => s.value === form.status) ?? STATUS_OPTIONS[0];
  const StatusIcon = currentStatus.icon;

  const [extraSources, setExtraSources] = useState<Array<{ name: string; url: string }>>(
    article?.sourceFromContact ? (() => { try { return JSON.parse(article.sourceFromContact); } catch { return []; } })() : []
  );

  const addExtraSource = () => setExtraSources(s => [...s, { name: "", url: "" }]);
  const updateExtraSource = (i: number, field: "name" | "url", val: string) => {
    setExtraSources(s => s.map((src, idx) => idx === i ? { ...src, [field]: val } : src));
    set("sourceFromContact", JSON.stringify(extraSources.map((src, idx) => idx === i ? { ...src, [field]: val } : src)));
  };
  const removeExtraSource = (i: number) => {
    const updated = extraSources.filter((_, idx) => idx !== i);
    setExtraSources(updated);
    set("sourceFromContact", JSON.stringify(updated));
  };

  const insertBlock = (type: string) => {
    if (!editor) return;
    setBlocksDropdownOpen(false);
    switch (type) {
      case "separator": editor.chain().focus().setHorizontalRule().run(); break;
      case "quote": editor.chain().focus().toggleBlockquote().run(); break;
      case "list": editor.chain().focus().toggleBulletList().run(); break;
      case "orderedlist": editor.chain().focus().toggleOrderedList().run(); break;
      case "h2": editor.chain().focus().toggleHeading({ level: 2 }).run(); break;
      case "h3": editor.chain().focus().toggleHeading({ level: 3 }).run(); break;
      case "bold": editor.chain().focus().toggleBold().run(); break;
      case "code": editor.chain().focus().toggleCodeBlock().run(); break;
      case "expertquote":
        editor.chain().focus().insertContent(`<blockquote><strong>Komentarz eksperta:</strong> Wpisz cytat eksperta tutaj...</blockquote>`).run();
        break;
      case "image": {
        const url = window.prompt("URL zdjęcia:");
        if (url) editor.chain().focus().setImage({ src: url }).run();
        break;
      }
      case "link": {
        const url = window.prompt("URL linku:");
        if (url) editor.chain().focus().setLink({ href: url }).run();
        break;
      }
      case "table_info":
        editor.chain().focus().insertContent(`<table><tbody><tr><td><strong>Pole</strong></td><td>Wartość</td></tr><tr><td><strong>Pole 2</strong></td><td>Wartość 2</td></tr></tbody></table>`).run();
        break;
    }
  };

  return (
    <div className="flex flex-col h-full min-h-screen bg-background">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={onCancel} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{form.title || "Nowy artykuł"}</p>
          <div className={`flex items-center gap-1 text-xs ${currentStatus.color}`}>
            <StatusIcon className="w-3 h-3" />
            <span>{currentStatus.label}</span>
            <span className="text-muted-foreground ml-2">{wordCount} słów · {readTime} min czytania</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {article?._id && (
            <a href={`/${form.slug || article._id}`} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Eye className="w-4 h-4" /> Podgląd
            </a>
          )}
          <Select value={form.status ?? "draft"} onValueChange={v => set("status", v)}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent portal={false}>
              {STATUS_OPTIONS.map(s => (
                <SelectItem key={s.value} value={s.value}>
                  <span className="flex items-center gap-2"><s.icon className="w-3.5 h-3.5" />{s.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => handleSave()} disabled={saving}>
            <Save className="w-4 h-4 mr-1.5" />Zapisz
          </Button>
          <Button size="sm" onClick={() => handleSave("published")} disabled={saving}>
            <Send className="w-4 h-4 mr-1.5" />Opublikuj
          </Button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-visible">
          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto w-full px-6 pt-6 pb-4">
              {/* Title */}
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Tytuł artykułu..."
                  value={form.title}
                  onChange={e => set("title", e.target.value)}
                  className="w-full text-3xl font-bold bg-transparent border-none outline-none placeholder:text-muted-foreground/40"
                />
              </div>

              {/* Slug URL row */}
              <div className="mb-4 flex items-center gap-2 p-2.5 bg-muted/30 rounded-xl border border-border">
                <Globe className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                <span className="text-xs text-muted-foreground flex-shrink-0">/</span>
                <input
                  type="text"
                  value={form.slug ?? ""}
                  onChange={e => { setSlugManuallyEdited(true); set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/--+/g, "-")); }}
                  placeholder="slug-artykulu"
                  className="flex-1 text-xs font-mono bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/50 min-w-0"
                />
                {form.slug && (
                  <button type="button" onClick={copySlugUrl}
                    className="flex-shrink-0 p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                    title="Kopiuj link"
                  >
                    {slugCopied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
                {!slugManuallyEdited && form.title && (
                  <span className="text-xs text-muted-foreground/60 flex-shrink-0">auto</span>
                )}
              </div>

              {/* Excerpt */}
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
                        <Upload className="w-4 h-4 inline mr-1.5" />Zmień
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                      </label>
                      <button onClick={() => set("imageUrl", "")} className="bg-red-500/90 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-500 transition-colors">Usuń</button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all group">
                    {isUploading ? (
                      <div className="flex items-center gap-2 text-muted-foreground"><span className="text-sm">Przesyłanie...</span></div>
                    ) : (
                      <>
                        <Image className="w-8 h-8 text-muted-foreground/50 group-hover:text-primary/50 transition-colors mb-2" />
                        <span className="text-sm text-muted-foreground">Kliknij aby dodać zdjęcie główne</span>
                        <span className="text-xs text-muted-foreground/60 mt-1">lub wklej URL poniżej</span>
                      </>
                    )}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                )}
                <Input placeholder="lub wklej URL zdjęcia..." value={form.imageUrl ?? ""} onChange={e => set("imageUrl", e.target.value)} className="mt-2 text-sm" />
              </div>

              {/* Editor Mode Toggle + Blocks Dropdown */}
              <div className="flex items-center gap-2 mb-0">
                <div className="flex rounded-t-lg border border-b-0 border-border overflow-hidden text-xs">
                  <button type="button" onClick={() => setEditorMode("visual")}
                    className={`px-3 py-1.5 font-medium transition-colors ${editorMode === "visual" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
                  >Wizualny</button>
                  <button type="button" onClick={() => setEditorMode("html")}
                    className={`px-3 py-1.5 font-medium transition-colors ${editorMode === "html" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
                  >HTML</button>
                </div>
                <span className="text-xs text-muted-foreground">{wordCount} słów · {readTime} min</span>
                <div className="ml-auto relative">
                  <button
                    type="button"
                    onClick={() => setBlocksDropdownOpen(o => !o)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Wstaw blok
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <AnimatePresence>
                    {blocksDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-1 z-50 bg-popover border border-border rounded-xl shadow-xl overflow-hidden w-64"
                      >
                        <div className="p-1.5 grid grid-cols-2 gap-0.5">
                          {CONTENT_BLOCKS.map(block => {
                            const Icon = block.icon;
                            return (
                              <button
                                key={block.type}
                                type="button"
                                onClick={() => insertBlock(block.type)}
                                className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-muted transition-colors text-left"
                              >
                                <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                                <div className="min-w-0">
                                  <div className="text-xs font-medium truncate">{block.label}</div>
                                  <div className="text-xs text-muted-foreground/70 truncate">{block.desc}</div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* WYSIWYG Editor */}
              {editorMode === "visual" ? (
                <div className="rounded-b-xl border border-border overflow-hidden">
                  <WysiwygToolbar editor={editor} />
                  <div className="bg-background">
                    <EditorContent
                      editor={editor}
                      className="prose prose-sm max-w-none min-h-[400px] p-4 focus:outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[380px] [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-muted-foreground/50 [&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-b-xl border border-border overflow-hidden">
                  <div className="bg-muted/30 px-3 py-2 border-b border-border flex items-center justify-between">
                    <span className="text-xs font-mono text-muted-foreground">HTML</span>
                    <button type="button" onClick={syncHtmlToEditor} className="text-xs text-primary hover:underline">Zastosuj w edytorze wizualnym</button>
                  </div>
                  <Textarea
                    value={htmlContent}
                    onChange={e => handleHtmlChange(e.target.value)}
                    className="min-h-[400px] font-mono text-xs resize-none border-none rounded-none focus-visible:ring-0"
                    placeholder="<p>Treść artykułu w HTML...</p>"
                  />
                </div>
              )}

              {/* Expert Quote */}
              <div className="mt-4 mb-2">
                <Label className="text-xs text-muted-foreground mb-1.5 block">Cytat eksperta (opcjonalnie)</Label>
                <Textarea
                  placeholder="Cytat eksperta lub ważna wypowiedź..."
                  value={form.expertQuote ?? ""}
                  onChange={e => set("expertQuote", e.target.value)}
                  className="min-h-[80px] resize-none text-sm"
                />
              </div>
            </div>
          </div>

          {/* Bottom Tabs Panel */}
          <div className="border-t border-border bg-background flex-shrink-0 relative z-30 w-[calc(100%+308px)]">
            {/* Bottom Tab Bar */}
            <div className="flex items-center border-b border-border bg-muted/20 w-full">
              {BOTTOM_TABS.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => { setBottomTab(tab.id); setBottomOpen(o => bottomTab === tab.id ? !o : true); }}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2.5 text-xs font-medium transition-colors relative border-r border-border last:border-r-0 ${
                    bottomTab === tab.id && bottomOpen ? "text-primary bg-background" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  {bottomTab === tab.id && bottomOpen && <span className="absolute top-0 left-0 right-0 h-0.5 bg-primary" />}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setBottomOpen(o => !o)}
                className="px-3 py-2.5 text-muted-foreground hover:text-foreground transition-colors border-l border-border flex-shrink-0"
              >
                {bottomOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>

            {/* Bottom Tab Content */}
            <AnimatePresence>
              {bottomOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 max-h-80 overflow-y-auto">

                    {/* Ustawienia */}
                    {bottomTab === "settings" && (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <CollapsibleSection title="SEO i META" defaultOpen={true}>
                          <div className="space-y-2">
                            <div>
                              <Label className="text-xs mb-1.5 block">Tytuł SEO</Label>
                              <Input value={form.seoTitle ?? ""} onChange={e => set("seoTitle", e.target.value)} placeholder="Tytuł dla wyszukiwarek..." className="h-9 text-sm" />
                              <p className="text-xs text-muted-foreground mt-1">{(form.seoTitle ?? form.title).length}/60 znaków</p>
                            </div>
                            <div>
                              <Label className="text-xs mb-1.5 block">Opis SEO</Label>
                              <Textarea value={form.seoDescription ?? ""} onChange={e => set("seoDescription", e.target.value)} placeholder="Opis dla wyszukiwarek..." className="min-h-[70px] resize-none text-sm" />
                              <p className="text-xs text-muted-foreground mt-1">{(form.seoDescription ?? form.excerpt).length}/160 znaków</p>
                            </div>
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Widoczność i Komentarze" defaultOpen={true}>
                          <div className="space-y-2">
                            {[
                              { key: "hideInReels", label: "Ukryj w Reels", desc: "Artykuł nie pojawi się w sekcji Reels" },
                              { key: "skipHomepage", label: "Pomiń stronę główną", desc: "Nie wyświetlaj na stronie głównej" },
                              { key: "allowComments", label: "Komentarze", desc: "Zezwól na komentarze pod artykułem" },
                              { key: "showUpdates", label: "Pokaż aktualizacje", desc: "Wyświetl sekcję aktualizacji" },
                            ].map(({ key, label, desc }) => (
                              <div key={key} className="flex items-center justify-between gap-3 py-1">
                                <div>
                                  <p className="text-xs font-medium">{label}</p>
                                  <p className="text-xs text-muted-foreground">{desc}</p>
                                </div>
                                <Switch checked={(form as any)[key] ?? false} onCheckedChange={v => set(key as keyof ArticleType, v)} />
                              </div>
                            ))}
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Autor" defaultOpen={true}>
                          <div className="space-y-3">
                            <div>
                              <Label className="text-xs mb-1.5 block">Autor publikacji</Label>
                              <AuthorAutocomplete value={form.author} onChange={v => set("author", v)} />
                            </div>

                            <div>
                              <Label className="text-xs mb-1.5 block">Współautor publikacji</Label>
                              {showCoauthor ? (
                                <div className="flex gap-1">
                                  <AuthorAutocomplete value={form.coauthor ?? ""} onChange={v => set("coauthor", v)} placeholder="Współautor (opcjonalnie)" />
                                  <button type="button" onClick={() => { setShowCoauthor(false); setShowCoauthor2(false); setShowCoauthor3(false); set("coauthor", ""); set("coauthor2", ""); set("coauthor3", ""); }}
                                    className="h-9 w-9 flex items-center justify-center rounded-md hover:bg-red-100 hover:text-red-600 text-muted-foreground transition-colors flex-shrink-0"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <button type="button" onClick={() => setShowCoauthor(true)}
                                  className="w-full h-9 border border-dashed border-border rounded-md text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                                >
                                  <Plus className="w-3.5 h-3.5" /> Dodaj współautora
                                </button>
                              )}
                            </div>

                            {showCoauthor && (
                              <>
                                <div>
                                  <Label className="text-xs mb-1.5 block text-muted-foreground">Współautor 2</Label>
                                  {showCoauthor2 ? (
                                    <div className="flex gap-1">
                                      <AuthorAutocomplete value={form.coauthor2 ?? ""} onChange={v => set("coauthor2", v)} placeholder="Współautor 2 (opcjonalnie)" />
                                      <button type="button" onClick={() => { setShowCoauthor2(false); setShowCoauthor3(false); set("coauthor2", ""); set("coauthor3", ""); }}
                                        className="h-9 w-9 flex items-center justify-center rounded-md hover:bg-red-100 hover:text-red-600 text-muted-foreground transition-colors flex-shrink-0"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ) : (
                                    <button type="button" onClick={() => setShowCoauthor2(true)}
                                      className="w-full h-9 border border-dashed border-border rounded-md text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                                    >
                                      <Plus className="w-3.5 h-3.5" /> Dodaj współautora 2
                                    </button>
                                  )}
                                </div>

                                {showCoauthor2 && (
                                  <div>
                                    <Label className="text-xs mb-1.5 block text-muted-foreground">Współautor 3</Label>
                                    {showCoauthor3 ? (
                                      <div className="flex gap-1">
                                        <AuthorAutocomplete value={form.coauthor3 ?? ""} onChange={v => set("coauthor3", v)} placeholder="Współautor 3 (opcjonalnie)" />
                                        <button type="button" onClick={() => { setShowCoauthor3(false); set("coauthor3", ""); }}
                                          className="h-9 w-9 flex items-center justify-center rounded-md hover:bg-red-100 hover:text-red-600 text-muted-foreground transition-colors flex-shrink-0"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    ) : (
                                      <button type="button" onClick={() => setShowCoauthor3(true)}
                                        className="w-full h-9 border border-dashed border-border rounded-md text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                                      >
                                        <Plus className="w-3.5 h-3.5" /> Dodaj współautora 3
                                      </button>
                                    )}
                                  </div>
                                )}
                              </>
                            )}

                            <div>
                              <Label className="text-xs mb-1.5 block">Korektor</Label>
                              <AuthorAutocomplete value={form.corrector ?? ""} onChange={v => set("corrector", v)} placeholder="Korektor (opcjonalnie)" />
                            </div>

                            <div>
                              <Label className="text-xs mb-1.5 block">Wydawca</Label>
                              <AuthorAutocomplete value={form.publisher ?? ""} onChange={v => set("publisher", v)} placeholder="Wydawca / Redaktor prowadzący" />
                            </div>
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Kategoria i typ artykułu" defaultOpen={true}>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <div>
                              <Label className="text-xs mb-1.5 block">Kategoria</Label>
                              <Select value={form.category} onValueChange={v => set("category", v)}>
                                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                                <SelectContent portal={false}>
                                  {CATEGORIES.map(c => (
                                    <SelectItem key={c.value} value={c.value}>
                                      <div className="flex items-center gap-2"><div className={`w-3 h-3 rounded-full ${c.color}`} />{c.label}</div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-xs mb-1.5 block">Typ artykułu</Label>
                              <Select value={form.articleType ?? "news"} onValueChange={v => set("articleType", v)}>
                                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                                <SelectContent portal={false}>
                                  {ARTICLE_TYPES.map(t => (
                                    <SelectItem key={t.value} value={t.value}>
                                      <div className="flex items-center gap-2"><t.icon className="w-3.5 h-3.5" />{t.label}</div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Etykiety" defaultOpen={true}>
                          <div className="space-y-3">
                            <LabelCard checked={isPressRelease} onChange={setPressReleaseLabel} color="text-cyan-700" bgColor="bg-cyan-50" label="INFORMACJA PRASOWA" description="Ustawia typ artykułu na komunikat prasowy" icon={Send} />
                            <LabelCard checked={form.labelUrgent ?? false} onChange={v => set("labelUrgent", v)} color="text-red-600" bgColor="bg-red-50" label="PILNE" description="Ważna, pilna wiadomość" icon={AlertTriangle} />
                            <LabelCard checked={form.labelImportant ?? false} onChange={v => set("labelImportant", v)} color="text-orange-500" bgColor="bg-orange-50" label="WAŻNE" description="Istotna informacja dla mieszkańców" icon={Info} />
                            <LabelCard checked={form.labelOurNews ?? false} onChange={v => set("labelOurNews", v)} color="text-blue-600" bgColor="bg-blue-50" label="NASZA WIADOMOŚĆ" description="Materiał własny redakcji" icon={Star} />
                            <LabelCard checked={form.labelMustKnow ?? false} onChange={v => set("labelMustKnow", v)} color="text-purple-600" bgColor="bg-purple-50" label="MUSISZ WIEDZIEĆ" description="Każdy mieszkaniec powinien znać" icon={Zap} />
                            <LabelCard checked={form.labelAuthorArticle ?? false} onChange={v => set("labelAuthorArticle", v)} color="text-teal-600" bgColor="bg-teal-50" label="ARTYKUŁ AUTORA" description="Artykuł konkretnego autora portalu" icon={PenTool} />
                            <LabelCard checked={form.label18Plus ?? false} onChange={v => set("label18Plus", v)} color="text-rose-700" bgColor="bg-rose-50" label="18+" description="Treść tylko dla dorosłych – bramka wiekowa" icon={ShieldCheck} />
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Publikacja i wyróżnienie" defaultOpen={true}>
                          <div className="space-y-3">
                            <div>
                              <Label className="text-xs mb-1.5 block">Data publikacji</Label>
                              <input
                                type="datetime-local"
                                value={new Date(form.publishedAt).toISOString().slice(0, 16)}
                                onChange={e => set("publishedAt", new Date(e.target.value).getTime())}
                                className="h-9 text-sm w-full rounded-md border border-input bg-background px-3 py-1 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => set("featured", !(form.featured ?? false))}
                                className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${(form.featured ?? false) ? "bg-blue-100 text-blue-700 border-blue-300" : "bg-muted text-muted-foreground border-border hover:bg-muted/70"}`}
                              >
                                Wyróżniony
                              </button>
                              <button
                                type="button"
                                onClick={() => set("isPatronage", !(form.isPatronage ?? false))}
                                className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${(form.isPatronage ?? false) ? "bg-amber-100 text-amber-700 border-amber-300" : "bg-muted text-muted-foreground border-border hover:bg-muted/70"}`}
                              >
                                Patronat
                              </button>
                            </div>
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Tagi" defaultOpen={false}>
                          <div className="flex gap-2 mb-2">
                            <Input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTag())} placeholder="Dodaj tag..." className="h-8 text-sm flex-1" />
                            <Button size="sm" variant="outline" onClick={addTag} className="h-8 px-2"><Plus className="w-3.5 h-3.5" /></Button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {form.tags?.map(tag => (
                              <Badge key={tag} variant="secondary" className="text-xs gap-1 cursor-pointer" onClick={() => removeTag(tag)}>#{tag}<span className="text-muted-foreground hover:text-foreground">×</span></Badge>
                            ))}
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Informacja Stopki" defaultOpen={false}>
                          <Textarea value={form.footerInfo ?? ""} onChange={e => set("footerInfo", e.target.value)} placeholder="Dodatkowe informacje w stopce artykułu..." className="min-h-[70px] resize-none text-sm" />
                        </CollapsibleSection>

                        <CollapsibleSection title="Slug / Odnośnik artykułu" defaultOpen={false}>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground flex-shrink-0">/</span>
                              <Input
                                value={form.slug ?? ""}
                                onChange={e => { setSlugManuallyEdited(true); set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/--+/g, "-")); }}
                                placeholder="slug-artykulu"
                                className="h-8 text-xs font-mono flex-1"
                              />
                            </div>
                            {article?._id && (
                              <a
                                href={`/${form.slug || article._id}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1.5 text-xs text-primary hover:underline break-all font-mono"
                              >
                                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                /{form.slug || article._id}
                              </a>
                            )}
                            <button type="button" onClick={copySlugUrl}
                              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                              {slugCopied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                              Kopiuj link do artykułu
                            </button>
                          </div>
                        </CollapsibleSection>
                      </div>
                    )}

                    {/* Wygląd */}
                    {bottomTab === "appearance" && (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <CollapsibleSection title="Podgląd etykiet i wyróżnień" defaultOpen={true}>
                          <p className="text-xs text-muted-foreground">
                            Etykiety, patronat i wyróżnienie zostały przeniesione do zakładki Ustawienia.
                          </p>
                        </CollapsibleSection>
                      </div>
                    )}

                    {/* Układ */}
                    {bottomTab === "layout" && (
                      <LayoutTab form={form} set={set} />
                    )}

                    {/* Źródła */}
                    {bottomTab === "sources" && (
                      <div className="space-y-4">
                        <CollapsibleSection title="Główne źródło" defaultOpen={true}>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs mb-1.5 block">Nazwa źródła</Label>
                              <Input value={form.sourceName ?? ""} onChange={e => set("sourceName", e.target.value)} placeholder="np. Urząd Miasta Bydgoszczy" className="h-9 text-sm" />
                            </div>
                            <div>
                              <Label className="text-xs mb-1.5 block">URL źródła</Label>
                              <div className="flex gap-1">
                                <Input value={form.sourceUrl ?? ""} onChange={e => set("sourceUrl", e.target.value)} placeholder="https://..." className="h-9 text-sm flex-1" />
                                {form.sourceUrl && (
                                  <a href={form.sourceUrl} target="_blank" rel="noreferrer" className="h-9 w-9 flex items-center justify-center rounded-md border border-border hover:bg-muted transition-colors flex-shrink-0">
                                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Dodatkowe źródła" defaultOpen={true} badge={extraSources.length > 0 ? String(extraSources.length) : undefined}>
                          <div className="space-y-2">
                            {extraSources.map((src, i) => (
                              <div key={i} className="flex gap-2 items-end">
                                <div className="flex-1">
                                  <Label className="text-xs mb-1 block">Nazwa</Label>
                                  <Input value={src.name} onChange={e => updateExtraSource(i, "name", e.target.value)} placeholder="Nazwa źródła" className="h-8 text-sm" />
                                </div>
                                <div className="flex-1">
                                  <Label className="text-xs mb-1 block">URL</Label>
                                  <Input value={src.url} onChange={e => updateExtraSource(i, "url", e.target.value)} placeholder="https://..." className="h-8 text-sm" />
                                </div>
                                <button type="button" onClick={() => removeExtraSource(i)} className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-red-100 hover:text-red-600 text-muted-foreground transition-colors flex-shrink-0">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                            <button type="button" onClick={addExtraSource}
                              className="w-full h-8 border border-dashed border-border rounded-md text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                            >
                              <Plus className="w-3.5 h-3.5" /> Dodaj źródło
                            </button>
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Źródła (tekst)" defaultOpen={false}>
                          <Textarea value={form.sources ?? ""} onChange={e => set("sources", e.target.value)} placeholder="Źródła informacji, skąd brano dane..." className="min-h-[70px] resize-none text-sm" />
                        </CollapsibleSection>

                        <CollapsibleSection title="Bibliografia" defaultOpen={false}>
                          <Textarea value={form.bibliography ?? ""} onChange={e => set("bibliography", e.target.value)} placeholder="Lista źródeł bibliograficznych..." className="min-h-[70px] resize-none text-sm" />
                        </CollapsibleSection>
                      </div>
                    )}

                    {/* Dodatkowe */}
                    {bottomTab === "additional" && (
                      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.2fr_0.8fr_0.8fr]">
                        {isQuizArticle && (
                          <CollapsibleSection
                            title="QUIZ"
                            defaultOpen={true}
                            badge={currentQuiz ? `${currentQuiz.questions.length} PYTAŃ` : undefined}
                          >
                            <div className="space-y-3">
                              {!currentQuiz ? (
                                <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-4">
                                  <p className="text-sm font-semibold text-foreground">Utwórz moduł quizu</p>
                                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                    Artykuł typu QUIZ może zawierać pytania wiedzy, quizy osobowościowe, obrazkowe i szybkie wybory.
                                  </p>
                                  <Button size="sm" onClick={addQuizModule} className="mt-3 h-9 gap-2">
                                    <Plus className="h-4 w-4" />
                                    Dodaj quiz
                                  </Button>
                                </div>
                              ) : (
                                <>
                                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    <div>
                                      <Label className="mb-1.5 block text-xs">Tytuł quizu</Label>
                                      <Input
                                        value={currentQuiz.quizTitle}
                                        onChange={(e) => updateQuiz((quiz) => ({ ...quiz, quizTitle: e.target.value }))}
                                        placeholder="Np. Czy rozpoznasz te miejsca w Polsce?"
                                        className="h-9 text-sm"
                                      />
                                    </div>
                                    <div>
                                      <Label className="mb-1.5 block text-xs">Typ quizu</Label>
                                      <Select
                                        value={currentQuiz.quizType}
                                        onValueChange={(value) =>
                                          updateQuiz((quiz) => ({
                                            ...quiz,
                                            quizType: value as ArticleQuizData["quizType"],
                                            questions: quiz.questions.length
                                              ? quiz.questions.map((question) =>
                                                  value === "true_false"
                                                    ? {
                                                        ...question,
                                                        answers: [
                                                          createQuizAnswer("Prawda", { isCorrect: true }),
                                                          createQuizAnswer("Fałsz", { isCorrect: false }),
                                                        ],
                                                      }
                                                    : question.answers.length < 4 && (value === "knowledge" || value === "image")
                                                      ? { ...question, answers: [...question.answers, ...Array.from({ length: 4 - question.answers.length }, (_, index) => createQuizAnswer(`Odpowiedź ${question.answers.length + index + 1}`))] }
                                                      : question,
                                                )
                                              : [createQuizQuestion(value as ArticleQuizData["quizType"])],
                                          }))
                                        }
                                      >
                                        <SelectTrigger className="h-9 text-sm">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent portal={false}>
                                          {QUIZ_TYPE_OPTIONS.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                              <div className="flex flex-col">
                                                <span>{option.label}</span>
                                                <span className="text-xs text-muted-foreground">{option.desc}</span>
                                              </div>
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  </div>

                                  <div>
                                    <Label className="mb-1.5 block text-xs">Opis quizu</Label>
                                    <Textarea
                                      value={currentQuiz.quizDescription}
                                      onChange={(e) => updateQuiz((quiz) => ({ ...quiz, quizDescription: e.target.value }))}
                                      placeholder="Krótki opis quizu widoczny na starcie."
                                      className="min-h-[72px] resize-none text-sm"
                                    />
                                  </div>

                                  <div className="rounded-2xl border border-border bg-muted/10 p-3">
                                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                      <div>
                                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Pytania quizu</p>
                                        <p className="text-xs text-muted-foreground">Dodawaj pytania, odpowiedzi i zmieniaj kolejność.</p>
                                      </div>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                          updateQuiz((quiz) => ({
                                            ...quiz,
                                            questions: [...quiz.questions, createQuizQuestion(quiz.quizType)],
                                          }))
                                        }
                                        className="h-8 gap-1 text-xs"
                                      >
                                        <Plus className="h-3.5 w-3.5" />
                                        Dodaj pytanie
                                      </Button>
                                    </div>

                                    <div className="space-y-3">
                                      {currentQuiz.questions.map((question, questionIndex) => (
                                        <div key={question.id} className="rounded-2xl border border-border bg-background p-3">
                                          <div className="mb-3 flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-black text-primary">
                                                {questionIndex + 1}
                                              </div>
                                              <p className="text-sm font-semibold text-foreground">Pytanie {questionIndex + 1}</p>
                                            </div>
                                            <div className="flex items-center gap-1">
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  questionIndex > 0 &&
                                                  updateQuiz((quiz) => {
                                                    const questions = [...quiz.questions];
                                                    [questions[questionIndex - 1], questions[questionIndex]] = [questions[questionIndex], questions[questionIndex - 1]];
                                                    return { ...quiz, questions };
                                                  })
                                                }
                                                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
                                              >
                                                <ChevronUp className="h-3.5 w-3.5" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  questionIndex < currentQuiz.questions.length - 1 &&
                                                  updateQuiz((quiz) => {
                                                    const questions = [...quiz.questions];
                                                    [questions[questionIndex + 1], questions[questionIndex]] = [questions[questionIndex], questions[questionIndex + 1]];
                                                    return { ...quiz, questions };
                                                  })
                                                }
                                                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
                                              >
                                                <ChevronDown className="h-3.5 w-3.5" />
                                              </button>
                                              {currentQuiz.questions.length > 1 && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    updateQuiz((quiz) => ({
                                                      ...quiz,
                                                      questions: quiz.questions.filter((item) => item.id !== question.id),
                                                    }))
                                                  }
                                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-red-100 hover:text-red-600"
                                                >
                                                  <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                              )}
                                            </div>
                                          </div>

                                          <div className="space-y-3">
                                            <div>
                                              <Label className="mb-1.5 block text-xs">Treść pytania</Label>
                                              <Input
                                                value={question.questionText}
                                                onChange={(e) =>
                                                  updateQuiz((quiz) => ({
                                                    ...quiz,
                                                    questions: quiz.questions.map((item) =>
                                                      item.id === question.id ? { ...item, questionText: e.target.value } : item,
                                                    ),
                                                  }))
                                                }
                                                placeholder="Treść pytania"
                                                className="h-9 text-sm"
                                              />
                                            </div>

                                            {(currentQuiz.quizType === "image" || currentQuiz.quizType === "personality" || currentQuiz.quizType === "quick_pick") && (
                                              <div>
                                                <Label className="mb-1.5 block text-xs">Zdjęcie pytania (opcjonalnie)</Label>
                                                <Input
                                                  value={question.questionImage ?? ""}
                                                  onChange={(e) =>
                                                    updateQuiz((quiz) => ({
                                                      ...quiz,
                                                      questions: quiz.questions.map((item) =>
                                                        item.id === question.id ? { ...item, questionImage: e.target.value } : item,
                                                      ),
                                                    }))
                                                  }
                                                  placeholder="https://..."
                                                  className="h-9 text-sm"
                                                />
                                              </div>
                                            )}

                                            <div className="space-y-2">
                                              <div className="flex items-center justify-between gap-2">
                                                <Label className="text-xs">Odpowiedzi</Label>
                                                {currentQuiz.quizType !== "true_false" && (
                                                  <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                      updateQuiz((quiz) => ({
                                                        ...quiz,
                                                        questions: quiz.questions.map((item) =>
                                                          item.id === question.id
                                                            ? { ...item, answers: [...item.answers, createQuizAnswer(`Odpowiedź ${item.answers.length + 1}`)] }
                                                            : item,
                                                        ),
                                                      }))
                                                    }
                                                    className="h-7 gap-1 text-xs"
                                                  >
                                                    <Plus className="h-3.5 w-3.5" />
                                                    Dodaj odpowiedź
                                                  </Button>
                                                )}
                                              </div>

                                              {question.answers.map((answer, answerIndex) => (
                                                <div key={answer.id} className="grid grid-cols-1 gap-2 rounded-xl border border-border bg-muted/10 p-3 md:grid-cols-[1fr_auto]">
                                                  <div className="space-y-2">
                                                    <Input
                                                      value={answer.answerText}
                                                      onChange={(e) =>
                                                        updateQuiz((quiz) => ({
                                                          ...quiz,
                                                          questions: quiz.questions.map((item) =>
                                                            item.id === question.id
                                                              ? {
                                                                  ...item,
                                                                  answers: item.answers.map((ans) =>
                                                                    ans.id === answer.id ? { ...ans, answerText: e.target.value } : ans,
                                                                  ),
                                                                }
                                                              : item,
                                                          ),
                                                        }))
                                                      }
                                                      placeholder={`Odpowiedź ${answerIndex + 1}`}
                                                      className="h-8 text-sm"
                                                    />
                                                    {(currentQuiz.quizType === "personality" || currentQuiz.quizType === "quick_pick") && (
                                                      <Input
                                                        value={answer.resultTag ?? ""}
                                                        onChange={(e) =>
                                                          updateQuiz((quiz) => ({
                                                            ...quiz,
                                                            questions: quiz.questions.map((item) =>
                                                              item.id === question.id
                                                                ? {
                                                                    ...item,
                                                                    answers: item.answers.map((ans) =>
                                                                      ans.id === answer.id ? { ...ans, resultTag: e.target.value } : ans,
                                                                    ),
                                                                  }
                                                                : item,
                                                            ),
                                                          }))
                                                        }
                                                        placeholder="Wynik / typ, np. Odkrywca natury"
                                                        className="h-8 text-sm"
                                                      />
                                                    )}
                                                  </div>

                                                  <div className="flex items-center gap-2">
                                                    {(currentQuiz.quizType === "knowledge" || currentQuiz.quizType === "image" || currentQuiz.quizType === "true_false") && (
                                                      <button
                                                        type="button"
                                                        onClick={() =>
                                                          updateQuiz((quiz) => ({
                                                            ...quiz,
                                                            questions: quiz.questions.map((item) =>
                                                              item.id === question.id
                                                                ? {
                                                                    ...item,
                                                                    answers: item.answers.map((ans) => ({ ...ans, isCorrect: ans.id === answer.id })),
                                                                  }
                                                                : item,
                                                            ),
                                                          }))
                                                        }
                                                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                                                          answer.isCorrect
                                                            ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                                                            : "border-border bg-background text-muted-foreground hover:bg-muted"
                                                        }`}
                                                      >
                                                        Poprawna
                                                      </button>
                                                    )}
                                                    {currentQuiz.quizType !== "true_false" && question.answers.length > 2 && (
                                                      <button
                                                        type="button"
                                                        onClick={() =>
                                                          updateQuiz((quiz) => ({
                                                            ...quiz,
                                                            questions: quiz.questions.map((item) =>
                                                              item.id === question.id
                                                                ? { ...item, answers: item.answers.filter((ans) => ans.id !== answer.id) }
                                                                : item,
                                                            ),
                                                          }))
                                                        }
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-red-100 hover:text-red-600"
                                                      >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                      </button>
                                                    )}
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="rounded-2xl border border-border bg-background/80 p-3">
                                    <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">Podgląd quizu</p>
                                    <ArticleQuiz
                                      articleTitle={form.title || currentQuiz.quizTitle}
                                      excerpt={form.excerpt}
                                      quiz={currentQuiz}
                                      preview={true}
                                    />
                                  </div>
                                </>
                              )}
                            </div>
                          </CollapsibleSection>
                        )}

                        <CollapsibleSection
                          title="Ankieta"
                          defaultOpen={true}
                          badge={currentPoll ? "AKTYWNA" : undefined}
                        >
                          <div className="space-y-3">
                            {!currentPoll ? (
                              <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-4">
                                <p className="text-sm font-semibold text-foreground">Dodaj moduł ankiety do artykułu</p>
                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                  Redaktor może skonfigurować typ ankiety, daty, widoczność wyników i podgląd przed publikacją.
                                </p>
                                <Button size="sm" onClick={addPollModule} className="mt-3 h-9 gap-2">
                                  <Plus className="h-4 w-4" />
                                  Ankieta
                                </Button>
                              </div>
                            ) : (
                              <>
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-muted/20 p-3">
                                  <div>
                                    <p className="text-sm font-semibold text-foreground">Moduł ankiety jest dodany</p>
                                    <p className="text-xs text-muted-foreground">
                                      Ankieta pojawi się jako osobny blok w artykule, jeśli pozostanie widoczna.
                                    </p>
                                  </div>
                                  <Button size="sm" variant="outline" onClick={removePollModule} className="h-8 gap-2 text-red-600 hover:text-red-700">
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Usuń ankietę
                                  </Button>
                                </div>

                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                  <div>
                                    <Label className="mb-1.5 block text-xs">Tytuł ankiety</Label>
                                    <Input
                                      value={currentPoll.title}
                                      onChange={(e) => updatePoll((poll) => ({ ...poll, title: e.target.value }))}
                                      placeholder="Np. Co sądzisz o tej inwestycji?"
                                      className="h-9 text-sm"
                                    />
                                  </div>
                                  <div>
                                    <Label className="mb-1.5 block text-xs">Typ ankiety</Label>
                                    <Select
                                      value={currentPoll.type}
                                      onValueChange={(value) =>
                                        updatePoll((poll) => {
                                          if (value === "yes_no") {
                                            return {
                                              ...poll,
                                              type: value as ArticlePollData["type"],
                                              options: [
                                                createPollOption("Tak"),
                                                createPollOption("Nie"),
                                                createPollOption("Nie mam zdania"),
                                              ],
                                              minChoices: 1,
                                              maxChoices: 1,
                                            };
                                          }
                                          if (value === "scale") {
                                            return {
                                              ...poll,
                                              type: value as ArticlePollData["type"],
                                              options: [],
                                              scaleMin: poll.scaleMin ?? 1,
                                              scaleMax: poll.scaleMax ?? 5,
                                              ratingSum: poll.ratingSum ?? 0,
                                              ratingCount: poll.ratingCount ?? 0,
                                            };
                                          }
                                          return {
                                            ...poll,
                                            type: value as ArticlePollData["type"],
                                            options: poll.options.length ? poll.options : [createPollOption("Odpowiedź 1"), createPollOption("Odpowiedź 2")],
                                            minChoices: value === "multiple" ? Math.max(1, poll.minChoices ?? 1) : 1,
                                            maxChoices: value === "multiple" ? Math.max(2, poll.maxChoices ?? 2) : 1,
                                          };
                                        })
                                      }
                                    >
                                      <SelectTrigger className="h-9 text-sm">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent portal={false}>
                                        {POLL_TYPE_OPTIONS.map((option) => (
                                          <SelectItem key={option.value} value={option.value}>
                                            <div className="flex flex-col">
                                              <span>{option.label}</span>
                                              <span className="text-xs text-muted-foreground">{option.desc}</span>
                                            </div>
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>

                                <div>
                                  <Label className="mb-1.5 block text-xs">Pytanie główne</Label>
                                  <Input
                                    value={currentPoll.question}
                                    onChange={(e) => updatePoll((poll) => ({ ...poll, question: e.target.value }))}
                                    placeholder="Wpisz pytanie, które zobaczy czytelnik"
                                    className="h-9 text-sm"
                                  />
                                </div>

                                <div>
                                  <Label className="mb-1.5 block text-xs">Opis pomocniczy</Label>
                                  <Textarea
                                    value={currentPoll.description ?? ""}
                                    onChange={(e) => updatePoll((poll) => ({ ...poll, description: e.target.value }))}
                                    placeholder="Krótki opis ankiety lub instrukcja głosowania"
                                    className="min-h-[72px] resize-none text-sm"
                                  />
                                </div>

                                {currentPoll.type === "scale" ? (
                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                      <Label className="mb-1.5 block text-xs">Początek skali</Label>
                                      <Input
                                        type="number"
                                        min={1}
                                        max={9}
                                        value={currentPoll.scaleMin ?? 1}
                                        onChange={(e) =>
                                          updatePoll((poll) => {
                                            const scaleMin = Number(e.target.value || 1);
                                            return {
                                              ...poll,
                                              scaleMin,
                                              scaleMax: Math.max(scaleMin + 1, poll.scaleMax ?? 5),
                                            };
                                          })
                                        }
                                        className="h-9 text-sm"
                                      />
                                    </div>
                                    <div>
                                      <Label className="mb-1.5 block text-xs">Koniec skali</Label>
                                      <Input
                                        type="number"
                                        min={(currentPoll.scaleMin ?? 1) + 1}
                                        max={10}
                                        value={currentPoll.scaleMax ?? 5}
                                        onChange={(e) =>
                                          updatePoll((poll) => ({
                                            ...poll,
                                            scaleMax: Math.max((poll.scaleMin ?? 1) + 1, Number(e.target.value || 5)),
                                          }))
                                        }
                                        className="h-9 text-sm"
                                      />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                      <Label className="text-xs">Odpowiedzi</Label>
                                      {currentPoll.type !== "yes_no" && (
                                        <Button
                                          type="button"
                                          size="sm"
                                          variant="outline"
                                          onClick={() =>
                                            updatePoll((poll) => ({
                                              ...poll,
                                              options: [...poll.options, createPollOption(`Odpowiedź ${poll.options.length + 1}`)],
                                            }))
                                          }
                                          className="h-7 gap-1 text-xs"
                                        >
                                          <Plus className="h-3.5 w-3.5" />
                                          Dodaj odpowiedź
                                        </Button>
                                      )}
                                    </div>
                                    {currentPoll.options.map((option, index) => (
                                      <div key={option.id} className="flex items-center gap-2">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">
                                          {index + 1}
                                        </div>
                                        <Input
                                          value={option.text}
                                          onChange={(e) =>
                                            updatePoll((poll) => ({
                                              ...poll,
                                              options: poll.options.map((item) =>
                                                item.id === option.id ? { ...item, text: e.target.value } : item,
                                              ),
                                            }))
                                          }
                                          placeholder="Treść odpowiedzi"
                                          className="h-8 text-sm"
                                        />
                                        {currentPoll.type !== "yes_no" && currentPoll.options.length > 2 && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              updatePoll((poll) => ({
                                                ...poll,
                                                options: poll.options.filter((item) => item.id !== option.id),
                                              }))
                                            }
                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-red-100 hover:text-red-600"
                                          >
                                            <Trash2 className="h-3.5 w-3.5" />
                                          </button>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {currentPoll.type === "multiple" && (
                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                      <Label className="mb-1.5 block text-xs">Minimalna liczba wyborów</Label>
                                      <Input
                                        type="number"
                                        min={1}
                                        max={Math.max(1, currentPoll.options.length)}
                                        value={currentPoll.minChoices ?? 1}
                                        onChange={(e) =>
                                          updatePoll((poll) => {
                                            const minChoices = Math.max(1, Number(e.target.value || 1));
                                            return {
                                              ...poll,
                                              minChoices,
                                              maxChoices: Math.max(minChoices, poll.maxChoices ?? poll.options.length),
                                            };
                                          })
                                        }
                                        className="h-9 text-sm"
                                      />
                                    </div>
                                    <div>
                                      <Label className="mb-1.5 block text-xs">Maksymalna liczba wyborów</Label>
                                      <Input
                                        type="number"
                                        min={currentPoll.minChoices ?? 1}
                                        max={Math.max(currentPoll.minChoices ?? 1, currentPoll.options.length)}
                                        value={currentPoll.maxChoices ?? currentPoll.options.length}
                                        onChange={(e) =>
                                          updatePoll((poll) => ({
                                            ...poll,
                                            maxChoices: Math.max(poll.minChoices ?? 1, Number(e.target.value || poll.options.length)),
                                          }))
                                        }
                                        className="h-9 text-sm"
                                      />
                                    </div>
                                  </div>
                                )}

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                  <div className="space-y-2 rounded-2xl border border-border bg-muted/10 p-3">
                                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Status i widoczność</p>
                                    <div>
                                      <Label className="mb-1.5 block text-xs">Status ankiety</Label>
                                      <Select
                                        value={currentPoll.status}
                                        onValueChange={(value) => updatePoll((poll) => ({ ...poll, status: value as ArticlePollData["status"] }))}
                                      >
                                        <SelectTrigger className="h-9 text-sm">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent portal={false}>
                                          <SelectItem value="active">Aktywna</SelectItem>
                                          <SelectItem value="ended">Zakończona</SelectItem>
                                          <SelectItem value="hidden">Ukryta</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                      <div>
                                        <p className="text-xs font-medium">Widoczna w artykule</p>
                                        <p className="text-xs text-muted-foreground">Redaktor może ukryć blok bez usuwania ankiety</p>
                                      </div>
                                      <Switch
                                        checked={currentPoll.isVisible}
                                        onCheckedChange={(checked) => updatePoll((poll) => ({ ...poll, isVisible: checked }))}
                                      />
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                      <div>
                                        <p className="text-xs font-medium">Aktywne głosowanie</p>
                                        <p className="text-xs text-muted-foreground">Wyłącza możliwość oddawania głosów</p>
                                      </div>
                                      <Switch
                                        checked={currentPoll.isEnabled}
                                        onCheckedChange={(checked) => updatePoll((poll) => ({ ...poll, isEnabled: checked }))}
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-2 rounded-2xl border border-border bg-muted/10 p-3">
                                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Wyniki i limit głosów</p>
                                    <div>
                                      <Label className="mb-1.5 block text-xs">Pokazuj wyniki</Label>
                                      <Select
                                        value={currentPoll.showResults}
                                        onValueChange={(value) =>
                                          updatePoll((poll) => ({ ...poll, showResults: value as ArticlePollData["showResults"] }))
                                        }
                                      >
                                        <SelectTrigger className="h-9 text-sm">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent portal={false}>
                                          <SelectItem value="after_vote">Po oddaniu głosu</SelectItem>
                                          <SelectItem value="always">Od razu</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                      <div>
                                        <p className="text-xs font-medium">Blokuj wielokrotne głosowanie</p>
                                        <p className="text-xs text-muted-foreground">Jeden głos na użytkownika / urządzenie</p>
                                      </div>
                                      <Switch
                                        checked={currentPoll.limitVoting}
                                        onCheckedChange={(checked) => updatePoll((poll) => ({ ...poll, limitVoting: checked }))}
                                      />
                                    </div>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                  <div>
                                    <Label className="mb-1.5 block text-xs">Data rozpoczęcia</Label>
                                    <input
                                      type="datetime-local"
                                      value={currentPoll.startsAt ? new Date(currentPoll.startsAt).toISOString().slice(0, 16) : ""}
                                      onChange={(e) =>
                                        updatePoll((poll) => ({
                                          ...poll,
                                          startsAt: e.target.value ? new Date(e.target.value).getTime() : undefined,
                                        }))
                                      }
                                      className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    />
                                  </div>
                                  <div>
                                    <Label className="mb-1.5 block text-xs">Data zakończenia</Label>
                                    <input
                                      type="datetime-local"
                                      value={currentPoll.endsAt ? new Date(currentPoll.endsAt).toISOString().slice(0, 16) : ""}
                                      onChange={(e) =>
                                        updatePoll((poll) => ({
                                          ...poll,
                                          endsAt: e.target.value ? new Date(e.target.value).getTime() : undefined,
                                        }))
                                      }
                                      className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    />
                                  </div>
                                </div>

                                <div className="rounded-2xl border border-border bg-background/80 p-3">
                                  <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">Podgląd ankiety</p>
                                  <ArticlePoll poll={currentPoll} preview={true} />
                                </div>
                              </>
                            )}
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Partner / Sponsor" defaultOpen={true}>
                          <div className="space-y-1.5">
                            <Input value={form.partnerName ?? ""} onChange={e => set("partnerName", e.target.value)} placeholder="Nazwa partnera" className="h-8 text-sm" />
                            <div className="flex gap-1">
                              <Input value={form.partnerUrl ?? ""} onChange={e => set("partnerUrl", e.target.value)} placeholder="URL partnera" className="h-8 text-sm flex-1" />
                              {form.partnerUrl && (
                                <a href={form.partnerUrl} target="_blank" rel="noreferrer" className="h-8 w-8 flex items-center justify-center rounded-md border border-border hover:bg-muted transition-colors flex-shrink-0">
                                  <ExternalLink className="w-3 h-3 text-muted-foreground" />
                                </a>
                              )}
                            </div>
                            <Input value={form.partnerLogoUrl ?? ""} onChange={e => set("partnerLogoUrl", e.target.value)} placeholder="URL logo partnera" className="h-8 text-sm" />
                            <Input value={form.partnerLabel ?? ""} onChange={e => set("partnerLabel", e.target.value)} placeholder="Etykieta (np. Materiał partnera)" className="h-8 text-sm" />
                          </div>
                        </CollapsibleSection>

                        <CollapsibleSection title="Osoba / Bohater artykułu" defaultOpen={true}>
                          <Input value={form.personName ?? ""} onChange={e => set("personName", e.target.value)} placeholder="Imię i nazwisko osoby" className="h-8 text-sm" />
                          <p className="text-xs text-muted-foreground mt-1">Wyświetlane w artykułach kategorii Bydgoszczanie</p>
                        </CollapsibleSection>

                        {article?._id && (
                          <CollapsibleSection title="Aktualizacje artykułu" defaultOpen={true} badge={updates?.length ? String(updates.length) : undefined}>
                            <div className="space-y-2 mb-2 max-h-32 overflow-y-auto">
                              {updates?.map(u => (
                                <div key={u._id} className="p-2 bg-muted/30 rounded-lg border border-border">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="text-xs font-bold truncate flex-1">{u.title}</p>
                                    <button type="button" onClick={() => removeUpdate({ id: u._id })} className="p-0.5 rounded hover:bg-red-100 hover:text-red-600 text-muted-foreground transition-colors flex-shrink-0">
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="space-y-1.5">
                              <Input value={newUpdateTitle} onChange={e => setNewUpdateTitle(e.target.value)} placeholder="Tytuł aktualizacji" className="h-8 text-sm" />
                              <Textarea value={newUpdateContent} onChange={e => setNewUpdateContent(e.target.value)} placeholder="Treść aktualizacji..." className="min-h-[50px] resize-none text-xs" />
                              <Button size="sm" onClick={handleAddUpdate} disabled={addingUpdate || !newUpdateTitle.trim() || !newUpdateContent.trim()} className="w-full h-7 text-xs">
                                <Plus className="w-3 h-3 mr-1" />Dodaj aktualizację
                              </Button>
                            </div>
                          </CollapsibleSection>
                        )}
                      </div>
                    )}

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Sidebar */}
        <AnimatePresence initial={false}>
          {!rightCollapsed && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 288, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l border-border overflow-y-auto bg-muted/10 flex-shrink-0 overflow-hidden relative z-0"
            >
              <div className="w-full border-b border-border bg-background px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Uproszczone zasoby
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Szybkie akcje do tworzenia artykulu.
                </p>
              </div>

              <div className="p-4 space-y-3">
                <CollapsibleSection title="Szybkie etykiety" defaultOpen={true}>
                  <LabelCard checked={isPressRelease} onChange={setPressReleaseLabel} color="text-cyan-700" bgColor="bg-cyan-50" label="INFORMACJA PRASOWA" description="Szybkie ustawienie typu: komunikat prasowy" icon={Send} />
                  <LabelCard checked={form.labelUrgent ?? false} onChange={v => set("labelUrgent", v)} color="text-red-600" bgColor="bg-red-50" label="PILNE" description="Ważna, pilna wiadomość" icon={AlertTriangle} />
                  <LabelCard checked={form.labelImportant ?? false} onChange={v => set("labelImportant", v)} color="text-orange-500" bgColor="bg-orange-50" label="WAŻNE" description="Istotna informacja dla mieszkańców" icon={Info} />
                  <LabelCard checked={form.labelOurNews ?? false} onChange={v => set("labelOurNews", v)} color="text-blue-600" bgColor="bg-blue-50" label="NASZA WIADOMOŚĆ" description="Materiał własny redakcji" icon={Star} />
                  <LabelCard checked={form.labelMustKnow ?? false} onChange={v => set("labelMustKnow", v)} color="text-purple-600" bgColor="bg-purple-50" label="MUSISZ WIEDZIEĆ" description="Każdy mieszkaniec powinien znać" icon={Zap} />
                  <LabelCard checked={form.labelAuthorArticle ?? false} onChange={v => set("labelAuthorArticle", v)} color="text-teal-600" bgColor="bg-teal-50" label="ARTYKUŁ AUTORA" description="Artykuł konkretnego autora portalu" icon={PenTool} />
                  <LabelCard checked={form.label18Plus ?? false} onChange={v => set("label18Plus", v)} color="text-rose-700" bgColor="bg-rose-50" label="18+" description="Treść tylko dla dorosłych – bramka wiekowa" icon={ShieldCheck} />
                </CollapsibleSection>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sidebar collapse toggle button */}
        <button
          type="button"
          onClick={() => setRightCollapsed(c => !c)}
          className="flex-shrink-0 w-5 bg-muted/30 border-l border-border hover:bg-muted/60 transition-colors flex items-center justify-center text-muted-foreground hover:text-foreground"
          title={rightCollapsed ? "Rozwiń panel" : "Zwiń panel"}
        >
          {rightCollapsed ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
      </div>
    </div>
  );
}
