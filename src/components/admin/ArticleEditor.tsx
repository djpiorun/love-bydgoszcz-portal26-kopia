import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import {
  FileText, Mic, BarChart2, Newspaper, Lightbulb, DollarSign,
  Image, Quote, Minus, Bold, Italic, Link2, List, Hash,
  Settings, Tag, Globe, BookOpen, Plus, Trash2,
  Save, ArrowLeft, Upload, Clock,
  CheckCircle, Archive, Send, Code, User,
  AlertTriangle, Info, Star, Zap, PenTool, ShieldCheck, BookmarkPlus, ChevronDown, ChevronUp,
  ChevronLeft, ChevronRight,
  Eye, Users, Underline, AlignLeft, AlignCenter, AlignRight,
  ListOrdered, Strikethrough, Undo, Redo, Type,
  Palette, Layout, Database, MoreHorizontal, SlidersHorizontal,
  ExternalLink, MessageSquare, Link, Copy, Check,
  Heading1, Heading2, Heading3, Table, Video, MapPin,
  Columns, AlignJustify, Maximize2, BookMarked, Newspaper as NewsIcon,
  GripVertical, ImageIcon, AlignVerticalJustifyStart, AlignVerticalJustifyEnd, LayoutGrid, Layers,
  Monitor, Smartphone, Tablet, PanelLeft, PanelRight, PanelTop,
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
import { uploadMediaAsset } from "@/lib/media-upload";
import MediaLibraryPicker from "@/components/admin/MediaLibraryPicker";

// Tiptap
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import UnderlineExtension from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { ADMIN_CATEGORY_DEFINITIONS } from "@/lib/adminCategories";

const CATEGORIES = ADMIN_CATEGORY_DEFINITIONS.map((category) => ({
  value: category.value,
  label: category.label,
  color:
    category.value === "sport" ? "bg-blue-600" :
    category.value === "polityka" ? "bg-slate-700" :
    category.value === "inwestycje" ? "bg-amber-600" :
    category.value === "nasze_dzialania" ? "bg-pink-600" :
    category.value === "miasto" ? "bg-blue-500" :
    category.value === "rozrywka" ? "bg-purple-500" :
    category.value === "kultura" ? "bg-amber-500" :
    category.value === "biznes" ? "bg-emerald-500" :
    category.value === "gastronomia" ? "bg-orange-500" :
    category.value === "bydgoszczanie" ? "bg-rose-500" :
    "bg-teal-500",
}));

const ARTICLE_TYPES = [
  { value: "news", label: "Wiadomość", icon: Newspaper },
  { value: "interview", label: "Wywiad", icon: Mic },
  { value: "analysis", label: "Analiza", icon: BarChart2 },
  { value: "report", label: "Reportaż", icon: FileText },
  { value: "opinion", label: "Opinia", icon: Lightbulb },
  { value: "dialog", label: "Dialog", icon: Users },
  { value: "quiz", label: "Quiz", icon: BookMarked },
  { value: "press_release", label: "Komunikat", icon: Send },
  { value: "sponsored", label: "Sponsorowany", icon: DollarSign },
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
  { value: "default", label: "Grafika domyślna", icon: AlignVerticalJustifyStart, desc: "Obecny, standardowy układ zdjęcia nad treścią" },
  { value: "top_full", label: "Pełna szerokość", icon: Maximize2, desc: "Szeroka grafika otwierająca artykuł" },
  { value: "square_top", label: "Kwadratowa na górze", icon: LayoutGrid, desc: "Kwadratowe zdjęcie nad tytułem lub leadem" },
  { value: "rectangle_top", label: "Prostokątna na górze", icon: AlignVerticalJustifyStart, desc: "Pozioma grafika nad treścią" },
  { value: "portrait_top", label: "Pionowa na górze", icon: Smartphone, desc: "Pionowe zdjęcie jako mocny wizual otwarcia" },
  { value: "left", label: "Zdjęcie po lewej", icon: PanelLeft, desc: "Zdjęcie obok treści po lewej stronie" },
  { value: "right", label: "Zdjęcie po prawej", icon: PanelRight, desc: "Zdjęcie obok treści po prawej stronie" },
  { value: "split", label: "Split 50/50", icon: Columns, desc: "Tytuł i zdjęcie dzielą nagłówek po połowie" },
  { value: "background", label: "Tło", icon: Layers, desc: "Zdjęcie jako tło nagłówka" },
  { value: "background_blur", label: "Tło z blur", icon: Layers, desc: "Zdjęcie w tle z rozmyciem i warstwą tekstu" },
  { value: "card_floating", label: "Karta pływająca", icon: ImageIcon, desc: "Zdjęcie w wyróżnionej karcie nad artykułem" },
  { value: "cinema", label: "Panorama", icon: Monitor, desc: "Bardzo szeroki kadr w stylu hero" },
  { value: "gallery_cover", label: "Okładka galerii", icon: Image, desc: "Duża grafika z miejscem na serię zdjęć" },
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

const RIGHT_TABS = [
  { id: "basic", label: "Podstawowe", icon: Settings },
  { id: "labels", label: "Etykiety", icon: Tag },
];

const BOTTOM_TABS = [
  { id: "settings", label: "Ustawienia", icon: Settings, description: "Główne centrum ustawień artykułu" },
  { id: "appearance", label: "Wygląd", icon: Palette, description: "Wygląd artykułu i stopki autora" },
  { id: "layout", label: "Układ", icon: Layout, description: "Kompozycja artykułu, grafiki i elementów" },
  { id: "sources", label: "Źródła", icon: BookOpen, description: "Źródła główne, dodatkowe i bibliografia" },
  { id: "additional", label: "Dodatkowe", icon: Star, description: "Dodatki i moduły rozwijające artykuł" },
];

// Content blocks that can be inserted
const CONTENT_BLOCKS = [
  { type: "h2", label: "Nagłówek H2", icon: Heading2, desc: "Duży nagłówek sekcji" },
  { type: "h3", label: "Nagłówek H3", icon: Heading3, desc: "Mniejszy nagłówek" },
  { type: "quote", label: "Cytat", icon: Quote, desc: "Blok cytatu" },
  { type: "expertquote", label: "Cytat eksperta", icon: MessageSquare, desc: "Wyróżniony cytat" },
  { type: "info_box", label: "Ramka info", icon: Info, desc: "Szybkie wyjaśnienie lub kontekst" },
  { type: "official_note", label: "Stanowisko", icon: ShieldCheck, desc: "Komunikat urzędu lub instytucji" },
  { type: "list", label: "Lista punktowana", icon: List, desc: "Lista z punktami" },
  { type: "orderedlist", label: "Lista numerowana", icon: ListOrdered, desc: "Lista z numerami" },
  { type: "key_points", label: "Kluczowe punkty", icon: BookmarkPlus, desc: "Najważniejsze wnioski w ramce" },
  { type: "timeline", label: "Oś czasu", icon: Clock, desc: "Chronologia wydarzeń krok po kroku" },
  { type: "stats_grid", label: "Statystyki", icon: BarChart2, desc: "Siatka z liczbami i wskaźnikami" },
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
  const graphicsLayout = form.graphicsLayout ?? "default";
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
            <p className="text-xs font-semibold text-foreground mb-1">Pozycja i format zdjęcia głównego</p>
            <p className="text-xs text-muted-foreground mb-3">Wybierz jeden z wariantów ekspozycji grafiki: klasyczny, kwadratowy, panoramiczny, w tle albo bez zdjęcia.</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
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
            <p className="text-xs font-semibold text-foreground mb-1">Szablon kategorii</p>
            <p className="text-xs text-muted-foreground mb-3">Tutaj budujesz sposób prezentacji kategorii, jej charakter, dodatki i styl dopasowany np. do gastronomii, medycznej albo miasta.</p>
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
            <p className="text-xs text-muted-foreground mb-3">To miejsce do zarządzania wszystkimi elementami artykułu. Możesz swobodnie zmieniać ich kolejność, włączać i wyłączać moduły, żeby mieć pełną kontrolę nad układem publikacji.</p>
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
  imageAuthor?: string;
  author: string;
  coauthor?: string;
  coauthor2?: string;
  coauthor3?: string;
  corrector?: string;
  publisher?: string;
  publishedAt: number;
  updatedAt?: number;
  featured?: boolean;
  isPatronage?: boolean;
  tags?: string[];
  hideInReels?: boolean;
  skipHomepage?: boolean;
  personName?: string;
  bydgoszczanie?: ArticleBydgoszczanieDraft;
  sport?: ArticleSportDraft;
  politics?: ArticlePoliticsDraft;
  investment?: ArticleInvestmentDraft;
  ourActions?: ArticleOurActionsDraft;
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
  poll?: ArticlePollDraft;
  quiz?: ArticleQuizDraft;
  interview?: ArticleInterviewDraft;
  analysis?: ArticleAnalysisDraft;
  report?: ArticleReportDraft;
  opinion?: ArticleOpinionDraft;
  dialog?: ArticleDialogDraft;
  announcement?: ArticleAnnouncementDraft;
  sponsored?: ArticleSponsoredDraft;
};

type PublicationUpdateDraft = {
  id?: Id<"article_updates">;
  content: string;
  publishedAt: number;
};

type ArticleBydgoszczanieDraft = {
  displayName?: string;
  aboutHero?: string;
  portraitUrl?: string;
  storyTitle?: string;
  storyDescription?: string;
  gallery?: string[];
};

type SportTeamDraft = {
  id: string;
  name: string;
  shortName?: string;
  logo?: string;
  color?: string;
  type: "home" | "away";
};

type SportPlayerDraft = {
  id: string;
  name: string;
  number?: string;
  position?: string;
  rating?: number;
};

type SportMatchStatDraft = {
  label: string;
  homeValue: string;
  awayValue: string;
};

type ArticleSportDraft = {
  enabled: boolean;
  sportType: "pilka_nozna" | "zuzel" | "siatkowka" | "inne";
  teamIds?: string[];
  playerIds?: string[];
  leagueId?: string;
  seasonId?: string;
  tableId?: string;
  eventId?: string;
  isMatchReport?: boolean;
  matchDate?: string;
  matchLocation?: string;
  league?: string;
  round?: string;
  homeTeam?: SportTeamDraft;
  awayTeam?: SportTeamDraft;
  homeScore?: string;
  awayScore?: string;
  matchStatus?: "zaplanowany" | "trwa" | "zakonczony" | "odwolany";
  homeLineup?: SportPlayerDraft[];
  awayLineup?: SportPlayerDraft[];
  matchStats?: SportMatchStatDraft[];
  scorers?: string[];
  yellowCards?: string[];
  redCards?: string[];
  matchHighlights?: string[];
  leagueTableUrl?: string;
  styleVariant: "dynamic" | "modern" | "classic";
};

type ArticlePoliticsDraft = {
  enabled: boolean;
  politicianIds?: string[];
  groupIds?: string[];
  positionIds?: string[];
  materialTypeId?: string;
  eventIds?: string[];
  politicians?: Array<{
    id: string;
    fullName: string;
    firstName?: string;
    lastName?: string;
    photo?: string;
    party?: string;
    position?: string;
    bio?: string;
    facebookUrl?: string;
    twitterUrl?: string;
    websiteUrl?: string;
  }>;
  mainPoliticianId?: string;
  politicalContext?: string;
  parties?: string[];
  topic?: string;
  timeline?: Array<{
    id: string;
    date: string;
    title: string;
    description?: string;
    type?: "wypowiedz" | "decyzja" | "glosowanie" | "inne";
  }>;
  relatedLegislation?: string;
  party?: string;
  styleVariant: "editorial" | "news" | "analysis";
};

type ArticleInvestmentDraft = {
  enabled: boolean;
  investmentIds?: string[];
  contractorIds?: string[];
  locationIds?: string[];
  statusIds?: string[];
  phaseIds?: string[];
  typeIds?: string[];
  linkedInvestmentId?: string;
  district?: string;
  projectName: string;
  projectStatus: "planowana" | "w_trakcie" | "zakonczona" | "wstrzymana";
  location?: string;
  startDate?: string;
  endDate?: string;
  estimatedEndDate?: string;
  budget?: string;
  contractor?: string;
  investor?: string;
  progressPercent?: number;
  timeline?: Array<{
    id: string;
    date: string;
    title: string;
    description?: string;
    status: "completed" | "current" | "upcoming";
  }>;
  mapUrl?: string;
  beforeImages?: string[];
  afterImages?: string[];
  impactDescription?: string;
  styleVariant: "technical" | "visual" | "report";
};

type ArticleOurActionsDraft = {
  enabled: boolean;
  partnerIds?: string[];
  projectIds?: string[];
  campaignIds?: string[];
  actionTypeId?: string;
  resultIds?: string[];
  actionType: "akcja" | "projekt" | "kampania" | "wspolpraca";
  actionStatus: "aktywna" | "zakonczona" | "planowana";
  startDate?: string;
  endDate?: string;
  partners?: Array<{ id: string; name: string; logo?: string; url?: string }>;
  milestones?: Array<{ id: string; date: string; title: string; description?: string; imageUrl?: string }>;
  results?: string;
  participants?: string;
  impact?: string;
  gallery?: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  videoUrl?: string;
  styleVariant: "storytelling" | "brand" | "impact";
};

type PollOptionDraft = {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  imageUrl?: string;
  color?: string;
};

type ArticlePollDraft = {
  enabled: boolean;
  pollId: string;
  title: string;
  lead?: string;
  type: "single" | "multiple" | "scale" | "duel";
  status: "active" | "hidden" | "closed";
  options: PollOptionDraft[];
  scaleMin?: number;
  scaleMax?: number;
  scaleLabels?: { min?: string; max?: string };
  allowMultiple?: boolean;
  maxSelections?: number;
  voteLimitMode: "single_device" | "single_user" | "revote_after_time" | "none";
  revoteAfterHours?: number;
  allowAnonymous: boolean;
  requireLogin: boolean;
  showResultsAfterVote: boolean;
  hideResultsUntilEnd: boolean;
  showPercentages: boolean;
  showVoteCount: boolean;
  showProgressBars: boolean;
  showWinner: boolean;
  showAverageRating: boolean;
  startDate?: number;
  endDate?: number;
  autoCloseAfterEnd: boolean;
  endMessage?: string;
  styleVariant: "portal" | "minimal" | "featured" | "editorial";
  width: "full" | "container" | "narrow";
  borderRadius?: number;
  shadow: boolean;
  backgroundColor?: string;
  accentColor?: string;
  buttonColor?: string;
  resultStyle: "bars" | "compact" | "cards";
  answerCardStyle: "soft" | "outline" | "solid";
  voteButtonLabel?: string;
  afterVoteLabel?: string;
  resultsLabel?: string;
  closedLabel?: string;
  repeatVoteError?: string;
  showBelowArticleWhenNoShortcode: boolean;
};

type QuizAnswerDraft = {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  imageUrl?: string;
  color?: string;
  isCorrect?: boolean;
  points?: number;
  resultKey?: string;
};

type QuizQuestionDraft = {
  id: string;
  question: string;
  description?: string;
  imageUrl?: string;
  answerType: "single" | "multiple" | "image" | "yes_no" | "choices";
  maxSelections?: number;
  answers: QuizAnswerDraft[];
};

type QuizResultDraft = {
  id: string;
  key: string;
  title: string;
  description: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  minScore?: number;
  maxScore?: number;
  minPercent?: number;
  maxPercent?: number;
};

type ArticleQuizDraft = {
  enabled: boolean;
  quizId: string;
  status: "active" | "draft" | "hidden" | "template" | "archived" | "preview";
  type: "single" | "multiple" | "image" | "personality" | "scored" | "yes_no" | "choices";
  title: string;
  description?: string;
  badgeLabel?: string;
  subtitle?: string;
  intro?: string;
  startButtonLabel?: string;
  showQuestionNumbers: boolean;
  showProgress: boolean;
  showQuestionCount: boolean;
  randomizeQuestions: boolean;
  randomizeAnswers: boolean;
  allowBack: boolean;
  singlePage: boolean;
  autoAdvance: boolean;
  showResultImmediately: boolean;
  questions: QuizQuestionDraft[];
  results: QuizResultDraft[];
  styleVariant: "lifestyle" | "editorial" | "magazine" | "news" | "soft" | "urban";
  answerCardStyle: "soft" | "outline" | "solid" | "glass";
  width: "narrow" | "container" | "full";
  layout: "column" | "grid" | "two_column" | "full_width";
  borderRadius?: number;
  shadow: boolean;
  accentColor?: string;
  buttonColor?: string;
  backgroundColor?: string;
  progressStyle: "line" | "steps" | "minimal";
  headerStyle: "classic" | "hero" | "split";
  resultStyle: "card" | "editorial" | "minimal";
  headerImageUrl?: string;
  headerGradient?: string;
  showCoverImage: boolean;
  showBadge: boolean;
  isPublic: boolean;
  adminPreview: boolean;
};

type InterviewParticipantDraft = {
  id: string;
  name: string;
  role?: string;
  imageUrl?: string;
  bio?: string;
  color?: string;
  shortLabel?: string;
  isHost?: boolean;
};

type InterviewBlockDraft = {
  id: string;
  type: "question" | "answer" | "commentary" | "heading" | "quote" | "teaser" | "info_box";
  content: string;
  title?: string;
  speakerId?: string;
  hidden?: boolean;
};

type ArticleInterviewDraft = {
  enabled: boolean;
  status: "active" | "draft" | "hidden";
  intro?: string;
  participants: InterviewParticipantDraft[];
  blocks: InterviewBlockDraft[];
  styleVariant: "classic" | "magazine" | "portal" | "minimal" | "lifestyle";
  questionStyle: "accent" | "boxed" | "inline";
  answerStyle: "plain" | "boxed" | "bubble";
  speakerLabelStyle: "pill" | "minimal" | "editorial";
  width: "narrow" | "container" | "wide";
  showSeparators: boolean;
  quoteStyle: "accent" | "magazine" | "minimal";
  showBioPanel: boolean;
};

type AnalysisMetricDraft = {
  id: string;
  label: string;
  value: string;
  note?: string;
};

type AnalysisBlockDraft = {
  id: string;
  type: "argument" | "counterargument" | "chart" | "data_box" | "expert_quote" | "partial_conclusion" | "sources" | "recommendations";
  title?: string;
  content: string;
  value?: string;
  sourceLabel?: string;
  hidden?: boolean;
};

type ArticleAnalysisDraft = {
  enabled: boolean;
  thesis?: string;
  summary?: string;
  expertLevel: "podstawowy" | "średni" | "zaawansowany" | "ekspercki";
  mainQuestion?: string;
  context?: string;
  arguments: string[];
  counterarguments: string[];
  sources: string[];
  bibliography?: string;
  conclusions?: string;
  recommendations?: string;
  metrics: AnalysisMetricDraft[];
  blocks: AnalysisBlockDraft[];
  styleVariant: "expert" | "economic" | "political" | "report" | "minimal";
};

type ReportCharacterDraft = {
  id: string;
  name: string;
  role?: string;
  bio?: string;
  imageUrl?: string;
  isPrimary?: boolean;
};

type ReportPlaceDraft = {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
};

type ReportBlockDraft = {
  id: string;
  type: "scene" | "place_description" | "hero_quote" | "reporter_note" | "turning_point" | "timeline" | "context_box" | "gallery";
  title?: string;
  content: string;
  imageUrl?: string;
  extra?: string;
  hidden?: boolean;
};

type ArticleReportDraft = {
  enabled: boolean;
  intro?: string;
  mainHero?: string;
  characters: ReportCharacterDraft[];
  places: ReportPlaceDraft[];
  eventPeriod?: string;
  tone: "spokojny" | "emocjonalny" | "surowy" | "lokalny" | "immersyjny";
  theme?: string;
  whatToKnow?: string;
  materials: string[];
  ending?: string;
  blocks: ReportBlockDraft[];
  styleVariant: "classic" | "magazine" | "field" | "human" | "visual";
};

type OpinionBlockDraft = {
  id: string;
  type: "argument" | "counterpoint" | "lead_quote" | "author_note" | "summary";
  title?: string;
  content: string;
  hidden?: boolean;
};

type ArticleOpinionDraft = {
  enabled: boolean;
  thesis?: string;
  position?: string;
  authorNote?: string;
  authorBio?: string;
  leadQuote?: string;
  counterpoint?: string;
  closingPoint?: string;
  arguments: string[];
  blocks: OpinionBlockDraft[];
  styleVariant: "classic" | "premium" | "polemics" | "column" | "news";
};

type DialogParticipantDraft = {
  id: string;
  name: string;
  role?: string;
  color?: string;
};

type DialogBlockDraft = {
  id: string;
  type: "speaker_a" | "speaker_b" | "speaker_c" | "narrator" | "highlight_quote" | "editor_note";
  speakerId?: string;
  content: string;
  title?: string;
  hidden?: boolean;
};

type ArticleDialogDraft = {
  enabled: boolean;
  description?: string;
  context?: string;
  conversationStyle: "swobodny" | "dynamiczny" | "formalny" | "emocjonalny" | "miejski";
  place?: string;
  ending?: string;
  participants: DialogParticipantDraft[];
  blocks: DialogBlockDraft[];
};

type ArticleAnnouncementDraft = {
  enabled: boolean;
  noticeType?: string;
  priority: "niski" | "standard" | "wazny" | "pilny";
  validUntil?: string;
  institution?: string;
  noticeStatus: "aktywny" | "archiwalny" | "zakonczony" | "obowiazujacy";
  ctaLabel?: string;
  ctaUrl?: string;
  mustKnow?: string;
  styleVariant: "neutral" | "alert" | "official" | "info" | "local";
};

type ArticleSponsoredDraft = {
  enabled: boolean;
  sponsorLabel?: string;
  partnerName?: string;
  partnerLogo?: string;
  partnerUrl?: string;
  partnerDescription?: string;
  partnerCtaLabel?: string;
  partnerCtaUrl?: string;
  sponsorBoxTitle?: string;
  sponsorDisclaimer?: string;
  contactOffer?: string;
  sectionPlacement: "start" | "end";
  styleVariant: "classic" | "premium" | "lifestyle" | "business" | "magazine";
};

function createDefaultPollOption(label = ""): PollOptionDraft {
  return {
    id: crypto.randomUUID(),
    label,
    description: "",
    icon: "",
    imageUrl: "",
    color: "#f59e0b",
  };
}

function createDefaultPoll(): ArticlePollDraft {
  return {
    enabled: false,
    pollId: `ankieta-${Date.now()}`,
    title: "",
    lead: "",
    type: "single",
    status: "active",
    options: [
      createDefaultPollOption("Tak"),
      createDefaultPollOption("Nie"),
      createDefaultPollOption("Nie wiem"),
    ],
    scaleMin: 1,
    scaleMax: 5,
    scaleLabels: { min: "Bardzo źle", max: "Świetnie" },
    allowMultiple: false,
    maxSelections: 2,
    voteLimitMode: "single_device",
    revoteAfterHours: 24,
    allowAnonymous: true,
    requireLogin: false,
    showResultsAfterVote: true,
    hideResultsUntilEnd: false,
    showPercentages: true,
    showVoteCount: true,
    showProgressBars: true,
    showWinner: true,
    showAverageRating: true,
    startDate: undefined,
    endDate: undefined,
    autoCloseAfterEnd: true,
    endMessage: "Ankieta została zakończona.",
    styleVariant: "portal",
    width: "container",
    borderRadius: 24,
    shadow: true,
    backgroundColor: "#ffffff",
    accentColor: "#f59e0b",
    buttonColor: "#f59e0b",
    resultStyle: "bars",
    answerCardStyle: "soft",
    voteButtonLabel: "Głosuj",
    afterVoteLabel: "Dziękujemy za oddanie głosu.",
    resultsLabel: "Wyniki ankiety",
    closedLabel: "Ankieta zakończona",
    repeatVoteError: "Ten głos został już oddany.",
    showBelowArticleWhenNoShortcode: true,
  };
}

function createDefaultQuizAnswer(label = "", patch?: Partial<QuizAnswerDraft>): QuizAnswerDraft {
  return {
    id: crypto.randomUUID(),
    label,
    description: "",
    icon: "",
    imageUrl: "",
    color: "#f97316",
    isCorrect: false,
    points: 0,
    resultKey: "",
    ...patch,
  };
}

function createDefaultQuizQuestion(index = 1): QuizQuestionDraft {
  return {
    id: crypto.randomUUID(),
    question: `Pytanie ${index}`,
    description: "",
    imageUrl: "",
    answerType: "single",
    maxSelections: 2,
    answers: [
      createDefaultQuizAnswer("Odpowiedź A", { isCorrect: true, points: 2, resultKey: "miejski" }),
      createDefaultQuizAnswer("Odpowiedź B", { points: 1, resultKey: "slow" }),
      createDefaultQuizAnswer("Odpowiedź C", { points: 0, resultKey: "soft" }),
    ],
  };
}

function createDefaultQuizResult(key: string, title: string, patch?: Partial<QuizResultDraft>): QuizResultDraft {
  return {
    id: crypto.randomUUID(),
    key,
    title,
    description: "Opis wyniku quizu. Możesz tutaj rozwinąć charakter wyniku i dodać redakcyjny komentarz.",
    imageUrl: "",
    ctaLabel: "Czytaj więcej",
    ctaUrl: "",
    minScore: undefined,
    maxScore: undefined,
    minPercent: undefined,
    maxPercent: undefined,
    ...patch,
  };
}

function createDefaultQuiz(): ArticleQuizDraft {
  return {
    enabled: false,
    quizId: `quiz-${Date.now()}`,
    status: "draft",
    type: "single",
    title: "",
    description: "",
    badgeLabel: "QUIZ",
    subtitle: "",
    intro: "Sprawdź swój wynik w lekkim, lifestylowym quizie przygotowanym przez redakcję.",
    startButtonLabel: "Rozpocznij quiz",
    showQuestionNumbers: true,
    showProgress: true,
    showQuestionCount: true,
    randomizeQuestions: false,
    randomizeAnswers: false,
    allowBack: true,
    singlePage: false,
    autoAdvance: false,
    showResultImmediately: true,
    questions: [createDefaultQuizQuestion(1), createDefaultQuizQuestion(2)],
    results: [
      createDefaultQuizResult("wynik-a", "Masz miejski lifestyle", { minPercent: 0, maxPercent: 49, minScore: 0, maxScore: 3 }),
      createDefaultQuizResult("wynik-b", "Masz wyczucie trendów", { minPercent: 50, maxPercent: 79, minScore: 4, maxScore: 7 }),
      createDefaultQuizResult("wynik-c", "Jesteś mistrzem quizu", { minPercent: 80, maxPercent: 100, minScore: 8, maxScore: 999 }),
      createDefaultQuizResult("miejski", "Pasuje do Ciebie miejski lifestyle"),
      createDefaultQuizResult("slow", "Jesteś typem slow life"),
      createDefaultQuizResult("soft", "Masz miękki, kobiecy styl"),
    ],
    styleVariant: "lifestyle",
    answerCardStyle: "soft",
    width: "container",
    layout: "column",
    borderRadius: 28,
    shadow: true,
    accentColor: "#f97316",
    buttonColor: "#ea580c",
    backgroundColor: "#fff7ed",
    progressStyle: "line",
    headerStyle: "hero",
    resultStyle: "card",
    headerImageUrl: "",
    headerGradient: "linear-gradient(135deg, rgba(249,115,22,0.14), rgba(236,72,153,0.12))",
    showCoverImage: false,
    showBadge: true,
    isPublic: true,
    adminPreview: true,
  };
}

function createDefaultInterviewParticipant(name: string, patch?: Partial<InterviewParticipantDraft>): InterviewParticipantDraft {
  return {
    id: crypto.randomUUID(),
    name,
    role: "",
    imageUrl: "",
    bio: "",
    color: "#0f766e",
    shortLabel: name.slice(0, 2).toUpperCase(),
    isHost: false,
    ...patch,
  };
}

function createDefaultInterviewBlock(type: InterviewBlockDraft["type"], content: string, patch?: Partial<InterviewBlockDraft>): InterviewBlockDraft {
  return {
    id: crypto.randomUUID(),
    type,
    content,
    title: "",
    speakerId: "",
    hidden: false,
    ...patch,
  };
}

function createDefaultInterview(): ArticleInterviewDraft {
  const host = createDefaultInterviewParticipant("Prowadzący", { role: "Dziennikarz", isHost: true, shortLabel: "P" });
  const guest = createDefaultInterviewParticipant("Rozmówca", { role: "Gość rozmowy", shortLabel: "R", color: "#c2410c" });
  return {
    enabled: false,
    status: "draft",
    intro: "Krótki wstęp do rozmowy. To miejsce na kontekst, temat i przedstawienie bohaterów wywiadu.",
    participants: [host, guest],
    blocks: [
      createDefaultInterviewBlock("question", "Jak zaczęła się ta historia?", { speakerId: host.id }),
      createDefaultInterviewBlock("answer", "To był proces, który dojrzewał od dłuższego czasu i wymagał kilku ważnych decyzji.", { speakerId: guest.id }),
      createDefaultInterviewBlock("commentary", "Komentarz redakcyjny: w tym miejscu możesz dopisać kontekst lub doprecyzowanie dla czytelnika."),
      createDefaultInterviewBlock("quote", "Najmocniejsze zdanie z rozmowy, które warto wyróżnić."),
    ],
    styleVariant: "classic",
    questionStyle: "accent",
    answerStyle: "boxed",
    speakerLabelStyle: "pill",
    width: "container",
    showSeparators: true,
    quoteStyle: "accent",
    showBioPanel: true,
  };
}

function createDefaultAnalysisMetric(label: string, value: string): AnalysisMetricDraft {
  return {
    id: crypto.randomUUID(),
    label,
    value,
    note: "",
  };
}

function createDefaultAnalysisBlock(type: AnalysisBlockDraft["type"], content: string): AnalysisBlockDraft {
  return {
    id: crypto.randomUUID(),
    type,
    title: "",
    content,
    value: "",
    sourceLabel: "",
    hidden: false,
  };
}

function createDefaultAnalysis(): ArticleAnalysisDraft {
  return {
    enabled: false,
    thesis: "",
    summary: "",
    expertLevel: "średni",
    mainQuestion: "",
    context: "",
    arguments: ["Pierwszy argument analizy"],
    counterarguments: ["Najważniejszy kontrargument"],
    sources: ["Źródło główne / raport / opracowanie"],
    bibliography: "",
    conclusions: "",
    recommendations: "",
    metrics: [
      createDefaultAnalysisMetric("Zmiana rok do roku", "+12,4%"),
      createDefaultAnalysisMetric("Szacowany koszt", "3,2 mln zł"),
    ],
    blocks: [
      createDefaultAnalysisBlock("argument", "Najważniejszy argument wspierający tezę analizy."),
      createDefaultAnalysisBlock("data_box", "Kluczowa liczba lub wskaźnik, który buduje kontekst."),
      createDefaultAnalysisBlock("counterargument", "Kontrargument, który trzeba uczciwie uwzględnić."),
      createDefaultAnalysisBlock("partial_conclusion", "Wniosek cząstkowy z przedstawionych danych."),
    ],
    styleVariant: "expert",
  };
}

function createDefaultReportCharacter(name: string, patch?: Partial<ReportCharacterDraft>): ReportCharacterDraft {
  return {
    id: crypto.randomUUID(),
    name,
    role: "",
    bio: "",
    imageUrl: "",
    isPrimary: false,
    ...patch,
  };
}

function createDefaultReportPlace(name: string, patch?: Partial<ReportPlaceDraft>): ReportPlaceDraft {
  return {
    id: crypto.randomUUID(),
    name,
    description: "",
    imageUrl: "",
    ...patch,
  };
}

function createDefaultReportBlock(type: ReportBlockDraft["type"], content: string, patch?: Partial<ReportBlockDraft>): ReportBlockDraft {
  return {
    id: crypto.randomUUID(),
    type,
    title: "",
    content,
    imageUrl: "",
    extra: "",
    hidden: false,
    ...patch,
  };
}

function createDefaultReport(): ArticleReportDraft {
  return {
    enabled: false,
    intro: "To jest wejście reportażowe. Tu budujesz pierwszą scenę, atmosferę i wprowadzenie do historii.",
    mainHero: "Główny bohater reportażu",
    characters: [
      createDefaultReportCharacter("Główny bohater", { role: "Osoba prowadząca historię", isPrimary: true }),
      createDefaultReportCharacter("Drugi bohater", { role: "Postać drugoplanowa" }),
    ],
    places: [
      createDefaultReportPlace("Bydgoszcz", { description: "Miejsce, w którym rozgrywa się historia reportażu." }),
    ],
    eventPeriod: "",
    tone: "immersyjny",
    theme: "",
    whatToKnow: "",
    materials: ["Materiał źródłowy / rozmowa / dokument"],
    ending: "",
    blocks: [
      createDefaultReportBlock("scene", "Pierwsza scena reportażu. Opisz moment, obraz, dźwięk albo sytuację."),
      createDefaultReportBlock("hero_quote", "Najmocniejsza wypowiedź bohatera, która ustawia ton materiału."),
      createDefaultReportBlock("turning_point", "Moment zwrotny, który zmienia kierunek opowieści."),
      createDefaultReportBlock("context_box", "Krótki kontekst potrzebny czytelnikowi do zrozumienia historii."),
    ],
    styleVariant: "classic",
  };
}

function createDefaultOpinionBlock(type: OpinionBlockDraft["type"], content: string): OpinionBlockDraft {
  return {
    id: crypto.randomUUID(),
    type,
    title: "",
    content,
    hidden: false,
  };
}

function createDefaultOpinion(): ArticleOpinionDraft {
  return {
    enabled: false,
    thesis: "",
    position: "",
    authorNote: "",
    authorBio: "",
    leadQuote: "",
    counterpoint: "",
    closingPoint: "",
    arguments: ["Pierwszy argument autora"],
    blocks: [
      createDefaultOpinionBlock("argument", "Najmocniejszy argument rozwijajacy teze autora."),
      createDefaultOpinionBlock("lead_quote", "Przewodni cytat lub zdanie, ktore ma ustawic ton opinii."),
      createDefaultOpinionBlock("counterpoint", "Kontrpunkt albo polemika wobec dominujacego spojrzenia."),
      createDefaultOpinionBlock("summary", "Podsumowanie stanowiska autora."),
    ],
    styleVariant: "classic",
  };
}

function createDefaultDialogParticipant(name: string, patch?: Partial<DialogParticipantDraft>): DialogParticipantDraft {
  return {
    id: crypto.randomUUID(),
    name,
    role: "",
    color: "#1d4ed8",
    ...patch,
  };
}

function createDefaultDialogBlock(type: DialogBlockDraft["type"], content: string, patch?: Partial<DialogBlockDraft>): DialogBlockDraft {
  return {
    id: crypto.randomUUID(),
    type,
    speakerId: "",
    content,
    title: "",
    hidden: false,
    ...patch,
  };
}

function createDefaultDialog(): ArticleDialogDraft {
  const speakerA = createDefaultDialogParticipant("Uczestnik A", { color: "#1d4ed8" });
  const speakerB = createDefaultDialogParticipant("Uczestnik B", { color: "#b45309" });
  return {
    enabled: false,
    description: "Wprowadzenie do rozmowy i zarys tego, czego dotyczy wymiana zdan.",
    context: "",
    conversationStyle: "swobodny",
    place: "",
    ending: "",
    participants: [speakerA, speakerB],
    blocks: [
      createDefaultDialogBlock("speaker_a", "Pierwsza wypowiedz uczestnika A.", { speakerId: speakerA.id }),
      createDefaultDialogBlock("speaker_b", "Odpowiedz uczestnika B.", { speakerId: speakerB.id }),
      createDefaultDialogBlock("narrator", "Komentarz narratora, ktory porzadkuje przebieg rozmowy."),
      createDefaultDialogBlock("highlight_quote", "Najmocniejsze zdanie, ktore warto wyroznic."),
    ],
  };
}

function createDefaultAnnouncement(): ArticleAnnouncementDraft {
  return {
    enabled: false,
    noticeType: "",
    priority: "standard",
    validUntil: "",
    institution: "",
    noticeStatus: "aktywny",
    ctaLabel: "",
    ctaUrl: "",
    mustKnow: "",
    styleVariant: "neutral",
  };
}

function createDefaultSponsored(): ArticleSponsoredDraft {
  return {
    enabled: false,
    sponsorLabel: "Sponsorowany",
    partnerName: "",
    partnerLogo: "",
    partnerUrl: "",
    partnerDescription: "",
    partnerCtaLabel: "",
    partnerCtaUrl: "",
    sponsorBoxTitle: "Partner materialu",
    sponsorDisclaimer: "",
    contactOffer: "",
    sectionPlacement: "start",
    styleVariant: "classic",
  };
}

function createDefaultBydgoszczanie(): ArticleBydgoszczanieDraft {
  return {
    displayName: "",
    aboutHero: "",
    portraitUrl: "",
    storyTitle: "",
    storyDescription: "",
    gallery: [],
  };
}

function createDefaultSport(): ArticleSportDraft {
  return {
    enabled: true,
    sportType: "pilka_nozna",
    teamIds: [],
    playerIds: [],
    leagueId: "",
    seasonId: "",
    tableId: "",
    eventId: "",
    isMatchReport: false,
    matchDate: "",
    matchLocation: "",
    league: "",
    round: "",
    homeScore: "",
    awayScore: "",
    matchStatus: "zaplanowany",
    homeLineup: [],
    awayLineup: [],
    matchStats: [],
    scorers: [],
    yellowCards: [],
    redCards: [],
    matchHighlights: [],
    leagueTableUrl: "",
    styleVariant: "dynamic",
  };
}

function createDefaultPolitics(): ArticlePoliticsDraft {
  return {
    enabled: true,
    politicianIds: [],
    groupIds: [],
    positionIds: [],
    materialTypeId: "",
    eventIds: [],
    politicians: [],
    mainPoliticianId: "",
    politicalContext: "",
    parties: [],
    party: "",
    topic: "",
    timeline: [],
    relatedLegislation: "",
    styleVariant: "editorial",
  };
}

function createDefaultInvestment(): ArticleInvestmentDraft {
  return {
    enabled: true,
    investmentIds: [],
    contractorIds: [],
    locationIds: [],
    statusIds: [],
    phaseIds: [],
    typeIds: [],
    linkedInvestmentId: "",
    district: "",
    projectName: "",
    projectStatus: "planowana",
    location: "",
    startDate: "",
    endDate: "",
    estimatedEndDate: "",
    budget: "",
    contractor: "",
    investor: "",
    progressPercent: 0,
    timeline: [],
    mapUrl: "",
    beforeImages: [],
    afterImages: [],
    impactDescription: "",
    styleVariant: "technical",
  };
}

function createDefaultOurActions(): ArticleOurActionsDraft {
  return {
    enabled: true,
    partnerIds: [],
    projectIds: [],
    campaignIds: [],
    actionTypeId: "",
    resultIds: [],
    actionType: "akcja",
    actionStatus: "aktywna",
    startDate: "",
    endDate: "",
    partners: [],
    milestones: [],
    results: "",
    participants: "",
    impact: "",
    gallery: [],
    ctaLabel: "",
    ctaUrl: "",
    videoUrl: "",
    styleVariant: "storytelling",
  };
}

function normalizeInterviewDraft(interview?: ArticleInterviewDraft) {
  if (!interview) return undefined;

  return {
    ...interview,
    intro: interview.intro?.trim() || undefined,
    participants: interview.participants
      .map((participant) => ({
        id: participant.id,
        name: participant.name.trim(),
        role: participant.role?.trim() || undefined,
        imageUrl: participant.imageUrl?.trim() || undefined,
        bio: participant.bio?.trim() || undefined,
        color: participant.color?.trim() || undefined,
        shortLabel: participant.shortLabel?.trim() || undefined,
        isHost: participant.isHost || undefined,
      }))
      .filter((participant) => participant.name),
    blocks: interview.blocks
      .map((block) => ({
        id: block.id,
        type: block.type,
        content: block.content.trim(),
        title: block.title?.trim() || undefined,
        speakerId: block.speakerId?.trim() || undefined,
        hidden: block.hidden || undefined,
      }))
      .filter((block) => block.content),
  };
}

interface ArticleEditorProps {
  article?: ArticleType;
  onSave?: (id: Id<"articles">) => void;
  onCancel?: () => void;
}

function generateSlug(title: string): string {
  const normalized = title
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (c) => ({ ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" }[c] ?? c))
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized.slice(0, 72).replace(/-+$/g, "") || "artykul";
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

function NativeSelect({
  value,
  onChange,
  children,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${className}`}
    >
      {children}
    </select>
  );
}

type RelationOption = {
  id: string;
  label: string;
  description?: string;
};

function RelationSingleSelect({
  value,
  onChange,
  options,
  placeholder,
}: {
  value?: string;
  onChange: (value: string) => void;
  options: RelationOption[];
  placeholder: string;
}) {
  return (
    <NativeSelect value={value ?? ""} onChange={onChange}>
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </NativeSelect>
  );
}

function RelationMultiSelect({
  label,
  values,
  onChange,
  options,
  placeholder = "Filtruj...",
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  options: RelationOption[];
  placeholder?: string;
}) {
  const [search, setSearch] = useState("");
  const normalizedSearch = search.trim().toLowerCase();
  const filteredOptions = options.filter((option) => {
    if (!normalizedSearch) return true;
    return `${option.label} ${option.description ?? ""}`.toLowerCase().includes(normalizedSearch);
  });

  return (
    <div className="space-y-2 rounded-xl border border-border bg-muted/10 p-3">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-xs">{label}</Label>
        <span className="text-[11px] text-muted-foreground">{values.length} wybrano</span>
      </div>
      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={placeholder} className="h-8 text-sm" />
      <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
        {filteredOptions.map((option) => {
          const checked = values.includes(option.id);
          return (
            <label key={option.id} className="flex cursor-pointer items-start gap-2 rounded-lg border border-border/60 bg-background px-3 py-2 text-sm transition-colors hover:bg-muted/40">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(
                  e.target.checked
                    ? [...values, option.id]
                    : values.filter((value) => value !== option.id),
                )}
              />
              <span className="min-w-0">
                <span className="block font-medium text-foreground">{option.label}</span>
                {option.description && <span className="block text-[11px] text-muted-foreground">{option.description}</span>}
              </span>
            </label>
          );
        })}
        {filteredOptions.length === 0 && (
          <div className="rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
            Brak wyników.
          </div>
        )}
      </div>
    </div>
  );
}

function CategoryPicker({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: typeof CATEGORIES;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((category) => category.value === value) ?? options[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((state) => !state)}
        className="flex w-full items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5 text-left transition-colors hover:bg-muted/20"
      >
        <span className={`h-3 w-3 rounded-full ${current?.color}`} />
        <span className="flex-1 text-xs font-semibold text-foreground">{current?.label ?? "Wybierz kategorię"}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-1 max-h-72 overflow-y-auto rounded-2xl border border-border bg-background p-1 shadow-xl overscroll-contain">
          {options.map((category) => {
            const isSelected = value === category.value;
            return (
              <button
                key={category.value}
                type="button"
                onClick={() => {
                  onChange(category.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                  isSelected ? "bg-primary/5" : "hover:bg-muted/20"
                }`}
              >
                <span className={`h-3 w-3 rounded-full ${category.color}`} />
                <span className={`flex-1 text-xs font-semibold ${isSelected ? "text-primary" : "text-foreground"}`}>{category.label}</span>
                <span className={`h-2.5 w-2.5 rounded-full ${isSelected ? "bg-primary" : "bg-border"}`} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ArticleTypePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = ARTICLE_TYPES.find((type) => type.value === value) ?? ARTICLE_TYPES[0];
  const CurrentIcon = current.icon;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((state) => !state)}
        className="flex w-full items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5 text-left transition-colors hover:bg-muted/20"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <CurrentIcon className="h-3.5 w-3.5" />
        </span>
        <span className="flex-1 text-xs font-semibold text-foreground">{current.label}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-1 max-h-72 overflow-y-auto rounded-2xl border border-border bg-background p-1 shadow-xl overscroll-contain">
          {ARTICLE_TYPES.map((type) => {
            const isSelected = value === type.value;
            const Icon = type.icon;
            return (
              <button
                key={type.value}
                type="button"
                onClick={() => {
                  onChange(type.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                  isSelected ? "bg-primary/5" : "hover:bg-muted/20"
                }`}
              >
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${isSelected ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className={`flex-1 text-xs font-semibold leading-tight ${isSelected ? "text-primary" : "text-foreground"}`}>{type.label}</span>
                <span className={`h-2.5 w-2.5 rounded-full ${isSelected ? "bg-primary" : "bg-border"}`} />
              </button>
            );
          })}
        </div>
      )}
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

function PollEditor({
  poll,
  articleContent,
  onChange,
}: {
  poll: ArticlePollDraft;
  articleContent: string;
  onChange: (next: ArticlePollDraft) => void;
}) {
  const shortcodeUsed = articleContent.includes("[ankieta]") || articleContent.includes(`[${poll.pollId}]`);

  const updatePoll = (patch: Partial<ArticlePollDraft>) => onChange({ ...poll, ...patch });
  const updateOption = (index: number, patch: Partial<PollOptionDraft>) => {
    onChange({
      ...poll,
      options: poll.options.map((option, optionIndex) => optionIndex === index ? { ...option, ...patch } : option),
    });
  };
  const moveOption = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= poll.options.length) return;
    const next = [...poll.options];
    const [moved] = next.splice(index, 1);
    next.splice(nextIndex, 0, moved);
    updatePoll({ options: next });
  };
  const addOption = () => updatePoll({ options: [...poll.options, createDefaultPollOption(`Opcja ${poll.options.length + 1}`)] });
  const removeOption = (index: number) => updatePoll({ options: poll.options.filter((_, optionIndex) => optionIndex !== index) });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-background p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-black text-foreground">ANKIETA</p>
            <p className="text-xs text-muted-foreground">Moduł zapisuje się razem z artykułem i może być osadzony shortcode `[ankieta]` lub `[${poll.pollId}]`.</p>
          </div>
          <div className={`rounded-full px-3 py-1 text-[11px] font-bold ${poll.enabled ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
            {poll.enabled ? "Aktywna" : "Wyłączona"}
          </div>
        </div>
      </div>

      <CollapsibleSection title="Podstawowe" defaultOpen={true}>
        <div className="space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <Label className="text-xs mb-1.5 block">Tytuł ankiety</Label>
              <Input value={poll.title} onChange={e => updatePoll({ title: e.target.value })} placeholder="Np. Jak oceniasz tę zmianę?" className="h-9 text-sm" />
            </div>
            <div>
              <Label className="text-xs mb-1.5 block">Typ ankiety</Label>
              <select value={poll.type} onChange={e => updatePoll({ type: e.target.value as ArticlePollDraft["type"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="single">Jednokrotnego wyboru</option>
                <option value="multiple">Wielokrotnego wyboru</option>
                <option value="scale">Ocena / skala</option>
                <option value="duel">Pojedynek</option>
              </select>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <Label className="text-xs mb-1.5 block">Lead ankiety</Label>
              <Textarea value={poll.lead ?? ""} onChange={e => updatePoll({ lead: e.target.value })} placeholder="Krótki opis ankiety..." className="min-h-[80px] resize-none text-sm" />
            </div>
            <div className="space-y-3">
              <div>
                <Label className="text-xs mb-1.5 block">Status</Label>
                <select value={poll.status} onChange={e => updatePoll({ status: e.target.value as ArticlePollDraft["status"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="active">Aktywna</option>
                  <option value="hidden">Ukryta</option>
                  <option value="closed">Zakończona</option>
                </select>
              </div>
              <div>
                <Label className="text-xs mb-1.5 block">ID techniczne</Label>
                <Input value={poll.pollId} onChange={e => updatePoll({ pollId: e.target.value })} className="h-9 text-sm font-mono" />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/20 px-3 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-foreground">Pokaż automatycznie pod treścią</p>
                  <p className="text-[11px] text-muted-foreground">Używane, gdy shortcode nie występuje w treści.</p>
                </div>
                <Switch checked={poll.showBelowArticleWhenNoShortcode} onCheckedChange={value => updatePoll({ showBelowArticleWhenNoShortcode: value })} />
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
            Shortcode w treści: {shortcodeUsed ? <strong className="text-foreground">wykryty</strong> : <strong className="text-foreground">brak</strong>}
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Opcje odpowiedzi" defaultOpen={true} badge={String(poll.options.length)}>
        <div className="space-y-3">
          {poll.options.map((option, index) => (
            <div key={option.id} className="rounded-2xl border border-border bg-background p-3">
              <div className="grid gap-2 md:grid-cols-[1.2fr_0.9fr_0.7fr_0.7fr_auto]">
                <Input value={option.label} onChange={e => updateOption(index, { label: e.target.value })} placeholder="Treść odpowiedzi" className="h-9 text-sm" />
                <Input value={option.description ?? ""} onChange={e => updateOption(index, { description: e.target.value })} placeholder="Krótki opis" className="h-9 text-sm" />
                <Input value={option.icon ?? ""} onChange={e => updateOption(index, { icon: e.target.value })} placeholder="Emoji / ikonka" className="h-9 text-sm" />
                <Input value={option.color ?? ""} onChange={e => updateOption(index, { color: e.target.value })} placeholder="#f59e0b" className="h-9 text-sm" />
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveOption(index, -1)} className="h-9 w-9 rounded-md border border-border text-xs">↑</button>
                  <button type="button" onClick={() => moveOption(index, 1)} className="h-9 w-9 rounded-md border border-border text-xs">↓</button>
                  <button type="button" onClick={() => removeOption(index)} className="h-9 w-9 rounded-md border border-border text-red-600">×</button>
                </div>
              </div>
              <Input value={option.imageUrl ?? ""} onChange={e => updateOption(index, { imageUrl: e.target.value })} placeholder="URL obrazka przy odpowiedzi (opcjonalnie)" className="mt-2 h-9 text-sm" />
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addOption} className="w-full justify-center">
            <Plus className="w-4 h-4 mr-1.5" />
            Dodaj odpowiedź
          </Button>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Zasady głosowania" defaultOpen={false}>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Label className="text-xs mb-1.5 block">Tryb limitu głosu</Label>
            <select value={poll.voteLimitMode} onChange={e => updatePoll({ voteLimitMode: e.target.value as ArticlePollDraft["voteLimitMode"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option value="single_device">Jeden głos na urządzenie</option>
              <option value="single_user">Jeden głos na użytkownika</option>
              <option value="revote_after_time">Ponowne głosowanie po czasie</option>
              <option value="none">Bez limitu</option>
            </select>
          </div>
          <div>
            <Label className="text-xs mb-1.5 block">Maksymalna liczba odpowiedzi</Label>
            <Input type="number" value={poll.maxSelections ?? 2} onChange={e => updatePoll({ maxSelections: Number(e.target.value) || 1 })} className="h-9 text-sm" />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/20 px-3 py-2.5">
            <div>
              <p className="text-xs font-semibold text-foreground">Głosowanie bez logowania</p>
            </div>
            <Switch checked={poll.allowAnonymous} onCheckedChange={value => updatePoll({ allowAnonymous: value })} />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/20 px-3 py-2.5">
            <div>
              <p className="text-xs font-semibold text-foreground">Tylko dla zalogowanych</p>
            </div>
            <Switch checked={poll.requireLogin} onCheckedChange={value => updatePoll({ requireLogin: value })} />
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Wyniki i czas trwania" defaultOpen={false}>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            {[
              ["showResultsAfterVote", "Pokaż wyniki po głosie"],
              ["hideResultsUntilEnd", "Ukryj wyniki do końca"],
              ["showPercentages", "Pokaż procenty"],
              ["showVoteCount", "Pokaż liczbę głosów"],
              ["showProgressBars", "Pokaż paski postępu"],
              ["showWinner", "Pokaż zwycięską odpowiedź"],
              ["showAverageRating", "Pokaż średnią ocenę"],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between rounded-xl border border-border bg-muted/20 px-3 py-2.5">
                <p className="text-xs font-semibold text-foreground">{label}</p>
                <Switch checked={(poll as any)[key]} onCheckedChange={value => updatePoll({ [key]: value } as Partial<ArticlePollDraft>)} />
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <div>
              <Label className="text-xs mb-1.5 block">Data rozpoczęcia</Label>
              <input type="datetime-local" value={poll.startDate ? new Date(poll.startDate).toISOString().slice(0, 16) : ""} onChange={e => updatePoll({ startDate: e.target.value ? new Date(e.target.value).getTime() : undefined })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" />
            </div>
            <div>
              <Label className="text-xs mb-1.5 block">Data zakończenia</Label>
              <input type="datetime-local" value={poll.endDate ? new Date(poll.endDate).toISOString().slice(0, 16) : ""} onChange={e => updatePoll({ endDate: e.target.value ? new Date(e.target.value).getTime() : undefined })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" />
            </div>
            <Textarea value={poll.endMessage ?? ""} onChange={e => updatePoll({ endMessage: e.target.value })} placeholder="Komunikat po zakończeniu ankiety" className="min-h-[80px] resize-none text-sm" />
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Wygląd i teksty" defaultOpen={false}>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Label className="text-xs mb-1.5 block">Styl ankiety</Label>
            <select value={poll.styleVariant} onChange={e => updatePoll({ styleVariant: e.target.value as ArticlePollDraft["styleVariant"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option value="portal">Nowoczesny portalowy</option>
              <option value="minimal">Minimalistyczny</option>
              <option value="featured">Wyróżniony / kolorowy</option>
              <option value="editorial">Premium / editorial</option>
            </select>
          </div>
          <div>
            <Label className="text-xs mb-1.5 block">Szerokość</Label>
            <select value={poll.width} onChange={e => updatePoll({ width: e.target.value as ArticlePollDraft["width"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option value="full">Pełna</option>
              <option value="container">W kontenerze</option>
              <option value="narrow">Wąska</option>
            </select>
          </div>
          <Input value={poll.backgroundColor ?? ""} onChange={e => updatePoll({ backgroundColor: e.target.value })} placeholder="Kolor tła" className="h-9 text-sm" />
          <Input value={poll.accentColor ?? ""} onChange={e => updatePoll({ accentColor: e.target.value })} placeholder="Kolor akcentu" className="h-9 text-sm" />
          <Input value={poll.buttonColor ?? ""} onChange={e => updatePoll({ buttonColor: e.target.value })} placeholder="Kolor przycisku głosowania" className="h-9 text-sm" />
          <Input value={poll.voteButtonLabel ?? ""} onChange={e => updatePoll({ voteButtonLabel: e.target.value })} placeholder="Napis przycisku głosowania" className="h-9 text-sm" />
          <Input value={poll.afterVoteLabel ?? ""} onChange={e => updatePoll({ afterVoteLabel: e.target.value })} placeholder="Napis po oddaniu głosu" className="h-9 text-sm" />
          <Input value={poll.resultsLabel ?? ""} onChange={e => updatePoll({ resultsLabel: e.target.value })} placeholder="Napis przy wynikach" className="h-9 text-sm" />
        </div>
      </CollapsibleSection>

      <div className="rounded-2xl border border-border bg-background p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-3">Podgląd ankiety w panelu</p>
        <div className="rounded-2xl border border-border bg-muted/20 p-4">
          <span className="inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.18em] text-primary">ANKIETA</span>
          <p className="mt-3 text-lg font-black text-foreground">{poll.title || "Tytuł ankiety"}</p>
          <p className="mt-1 text-sm text-muted-foreground">{poll.lead || "Krótki opis ankiety wyświetlany na froncie."}</p>
          <div className="mt-4 space-y-2">
            {poll.options.slice(0, poll.type === "duel" ? 2 : 4).map((option) => (
              <div key={option.id} className="rounded-xl border border-border bg-background px-3 py-2 text-sm">
                {option.icon ? `${option.icon} ` : ""}{option.label || "Opcja odpowiedzi"}
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11px] text-muted-foreground">
            {shortcodeUsed ? `Shortcode [ankieta] lub [${poll.pollId}] został użyty w treści.` : `Shortcode [ankieta] lub [${poll.pollId}] nie został użyty. Ankieta może pojawić się pod treścią, jeśli włączono tę opcję.`}
          </p>
        </div>
      </div>
    </div>
  );
}

function QuizEditor({
  quiz,
  articleTitle,
  articleLead,
  onChange,
}: {
  quiz: ArticleQuizDraft;
  articleTitle: string;
  articleLead: string;
  onChange: (next: ArticleQuizDraft) => void;
}) {
  const [tab, setTab] = useState<"settings" | "questions" | "results" | "appearance" | "publication">("settings");
  const updateQuiz = (patch: Partial<ArticleQuizDraft>) => onChange({ ...quiz, ...patch });
  const updateQuestion = (index: number, patch: Partial<QuizQuestionDraft>) => {
    updateQuiz({
      questions: quiz.questions.map((question, questionIndex) => questionIndex === index ? { ...question, ...patch } : question),
    });
  };
  const updateAnswer = (questionIndex: number, answerIndex: number, patch: Partial<QuizAnswerDraft>) => {
    updateQuestion(questionIndex, {
      answers: quiz.questions[questionIndex].answers.map((answer, currentIndex) => currentIndex === answerIndex ? { ...answer, ...patch } : answer),
    });
  };
  const addQuestion = () => updateQuiz({ questions: [...quiz.questions, createDefaultQuizQuestion(quiz.questions.length + 1)] });
  const removeQuestion = (index: number) => updateQuiz({ questions: quiz.questions.filter((_, questionIndex) => questionIndex !== index) });
  const moveQuestion = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= quiz.questions.length) return;
    const next = [...quiz.questions];
    const [moved] = next.splice(index, 1);
    next.splice(nextIndex, 0, moved);
    updateQuiz({ questions: next });
  };
  const addAnswer = (questionIndex: number) => {
    const question = quiz.questions[questionIndex];
    updateQuestion(questionIndex, {
      answers: [...question.answers, createDefaultQuizAnswer(`Odpowiedź ${String.fromCharCode(65 + question.answers.length)}`)],
    });
  };
  const removeAnswer = (questionIndex: number, answerIndex: number) => {
    updateQuestion(questionIndex, {
      answers: quiz.questions[questionIndex].answers.filter((_, currentIndex) => currentIndex !== answerIndex),
    });
  };
  const addResult = () => updateQuiz({ results: [...quiz.results, createDefaultQuizResult(`wynik-${quiz.results.length + 1}`, `Wynik ${quiz.results.length + 1}`)] });
  const updateResult = (index: number, patch: Partial<QuizResultDraft>) => {
    updateQuiz({
      results: quiz.results.map((result, resultIndex) => resultIndex === index ? { ...result, ...patch } : result),
    });
  };
  const removeResult = (index: number) => updateQuiz({ results: quiz.results.filter((_, resultIndex) => resultIndex !== index) });

  useEffect(() => {
    if (!quiz.title.trim() && articleTitle.trim()) {
      updateQuiz({ title: articleTitle });
    }
  }, [articleTitle]);

  const quizTabs = [
    { id: "settings" as const, label: "Ustawienia quizu" },
    { id: "questions" as const, label: "Pytania" },
    { id: "results" as const, label: "Wyniki" },
    { id: "appearance" as const, label: "Wygląd quizu" },
    { id: "publication" as const, label: "Publikacja / zachowanie" },
  ];

  return (
    <div className="rounded-[28px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.95))] p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
            TRYB QUIZ
          </div>
          <h3 className="mt-2 text-xl font-black text-foreground">{quiz.title || articleTitle || "Nowy quiz"}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Typ artykułu `QUIZ` zapisuje pełny obiekt quizu i renderuje go publicznie jako interaktywny materiał.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-background px-3 py-2 text-right">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Stan quizu</p>
          <p className="text-sm font-semibold text-foreground">{quiz.status}</p>
          <p className="mt-1 text-[11px] font-mono text-muted-foreground">{quiz.quizId}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {quizTabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              tab === item.id ? "border-border bg-background text-primary shadow-sm" : "border-transparent bg-muted/30 text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "settings" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-background p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block text-xs">Typ quizu</Label>
                  <select value={quiz.type} onChange={(e) => updateQuiz({ type: e.target.value as ArticleQuizDraft["type"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                    <option value="single">Jednokrotnego wyboru</option>
                    <option value="multiple">Wielokrotnego wyboru</option>
                    <option value="image">Obrazkowy / lifestyle</option>
                    <option value="personality">Osobowościowy / wynikowy</option>
                    <option value="scored">Punktowy</option>
                    <option value="yes_no">Tak / Nie</option>
                    <option value="choices">Co wybierasz?</option>
                  </select>
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs">Tytuł quizu</Label>
                  <Input value={quiz.title} onChange={(e) => updateQuiz({ title: e.target.value })} className="h-9 text-sm" />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs">Etykieta nad tytułem</Label>
                  <Input value={quiz.badgeLabel ?? ""} onChange={(e) => updateQuiz({ badgeLabel: e.target.value })} className="h-9 text-sm" placeholder="QUIZ" />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs">Podtytuł quizu</Label>
                  <Input value={quiz.subtitle ?? ""} onChange={(e) => updateQuiz({ subtitle: e.target.value })} className="h-9 text-sm" placeholder="Krótki podtytuł lub kicker" />
                </div>
              </div>
              <div className="mt-3">
                <Label className="mb-1.5 block text-xs">Opis quizu / intro</Label>
                <Textarea value={quiz.description ?? ""} onChange={(e) => updateQuiz({ description: e.target.value })} className="min-h-[90px] resize-none text-sm" placeholder={articleLead || "Opis lifestylowego quizu widoczny na froncie."} />
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block text-xs">Tekst startowy</Label>
                  <Textarea value={quiz.intro ?? ""} onChange={(e) => updateQuiz({ intro: e.target.value })} className="min-h-[80px] resize-none text-sm" />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs">Tekst przycisku start</Label>
                  <Input value={quiz.startButtonLabel ?? ""} onChange={(e) => updateQuiz({ startButtonLabel: e.target.value })} className="h-9 text-sm" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {[
              ["showQuestionNumbers", "Pokazuj numer pytania"],
              ["showProgress", "Pokazuj pasek postępu"],
              ["showQuestionCount", "Pokazuj liczbę pytań"],
              ["randomizeQuestions", "Losuj kolejność pytań"],
              ["randomizeAnswers", "Losuj kolejność odpowiedzi"],
              ["allowBack", "Pozwalaj wrócić do poprzedniego pytania"],
              ["singlePage", "Quiz jednostronicowy"],
              ["autoAdvance", "Po odpowiedzi przechodź dalej"],
              ["showResultImmediately", "Pokaż wynik od razu po zakończeniu"],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <Switch checked={(quiz as any)[key]} onCheckedChange={(value) => updateQuiz({ [key]: value } as Partial<ArticleQuizDraft>)} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "questions" && (
        <div className="mt-4 space-y-4">
          {quiz.questions.map((question, questionIndex) => (
            <div key={question.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-black text-foreground">Pytanie {questionIndex + 1}</p>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveQuestion(questionIndex, -1)} className="h-8 w-8 rounded-md border border-border text-xs">↑</button>
                  <button type="button" onClick={() => moveQuestion(questionIndex, 1)} className="h-8 w-8 rounded-md border border-border text-xs">↓</button>
                  <button type="button" onClick={() => removeQuestion(questionIndex)} className="h-8 w-8 rounded-md border border-border text-red-600">×</button>
                </div>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-[1.2fr_0.8fr]">
                <div>
                  <Label className="mb-1.5 block text-xs">Treść pytania</Label>
                  <Input value={question.question} onChange={(e) => updateQuestion(questionIndex, { question: e.target.value })} className="h-9 text-sm" />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs">Typ odpowiedzi</Label>
                  <select value={question.answerType} onChange={(e) => updateQuestion(questionIndex, { answerType: e.target.value as QuizQuestionDraft["answerType"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                    <option value="single">Jedna odpowiedź</option>
                    <option value="multiple">Wiele odpowiedzi</option>
                    <option value="image">Obrazkowe kafle</option>
                    <option value="yes_no">Tak / Nie</option>
                    <option value="choices">Co wybierasz?</option>
                  </select>
                </div>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-[1fr_1fr]">
                <Textarea value={question.description ?? ""} onChange={(e) => updateQuestion(questionIndex, { description: e.target.value })} className="min-h-[72px] resize-none text-sm" placeholder="Opis lub doprecyzowanie pytania" />
                <div className="space-y-3">
                  <Input value={question.imageUrl ?? ""} onChange={(e) => updateQuestion(questionIndex, { imageUrl: e.target.value })} className="h-9 text-sm" placeholder="URL grafiki pytania" />
                  <Input type="number" value={question.maxSelections ?? 2} onChange={(e) => updateQuestion(questionIndex, { maxSelections: Number(e.target.value) || 1 })} className="h-9 text-sm" placeholder="Maks. zaznaczeń" />
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {question.answers.map((answer, answerIndex) => (
                  <div key={answer.id} className="rounded-2xl border border-border bg-muted/20 p-3">
                    <div className="grid gap-2 md:grid-cols-[1.1fr_0.8fr_0.6fr_0.5fr_0.7fr_auto]">
                      <Input value={answer.label} onChange={(e) => updateAnswer(questionIndex, answerIndex, { label: e.target.value })} className="h-9 text-sm" placeholder="Treść odpowiedzi" />
                      <Input value={answer.description ?? ""} onChange={(e) => updateAnswer(questionIndex, answerIndex, { description: e.target.value })} className="h-9 text-sm" placeholder="Opis" />
                      <Input value={answer.icon ?? ""} onChange={(e) => updateAnswer(questionIndex, answerIndex, { icon: e.target.value })} className="h-9 text-sm" placeholder="Emoji" />
                      <Input value={answer.color ?? ""} onChange={(e) => updateAnswer(questionIndex, answerIndex, { color: e.target.value })} className="h-9 text-sm" placeholder="#f97316" />
                      <Input value={answer.resultKey ?? ""} onChange={(e) => updateAnswer(questionIndex, answerIndex, { resultKey: e.target.value })} className="h-9 text-sm" placeholder="Klucz wyniku" />
                      <button type="button" onClick={() => removeAnswer(questionIndex, answerIndex)} className="h-9 w-9 rounded-md border border-border text-red-600">×</button>
                    </div>
                    <div className="mt-2 grid gap-2 md:grid-cols-[1fr_120px_120px]">
                      <Input value={answer.imageUrl ?? ""} onChange={(e) => updateAnswer(questionIndex, answerIndex, { imageUrl: e.target.value })} className="h-9 text-sm" placeholder="URL obrazka odpowiedzi" />
                      <Input type="number" value={answer.points ?? 0} onChange={(e) => updateAnswer(questionIndex, answerIndex, { points: Number(e.target.value) || 0 })} className="h-9 text-sm" placeholder="Punkty" />
                      <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3">
                        <span className="text-xs font-semibold text-foreground">Poprawna</span>
                        <Switch checked={answer.isCorrect ?? false} onCheckedChange={(value) => updateAnswer(questionIndex, answerIndex, { isCorrect: value })} />
                      </div>
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={() => addAnswer(questionIndex)} className="w-full justify-center">
                  <Plus className="mr-1.5 h-4 w-4" />
                  Dodaj odpowiedź
                </Button>
              </div>
            </div>
          ))}
          <Button type="button" onClick={addQuestion} className="w-full justify-center rounded-2xl">
            <Plus className="mr-1.5 h-4 w-4" />
            Dodaj pytanie
          </Button>
        </div>
      )}

      {tab === "results" && (
        <div className="mt-4 space-y-4">
          {quiz.results.map((result, resultIndex) => (
            <div key={result.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-black text-foreground">Wynik {resultIndex + 1}</p>
                <button type="button" onClick={() => removeResult(resultIndex)} className="h-8 w-8 rounded-md border border-border text-red-600">×</button>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <Input value={result.key} onChange={(e) => updateResult(resultIndex, { key: e.target.value })} className="h-9 text-sm font-mono" placeholder="Klucz wyniku" />
                <Input value={result.title} onChange={(e) => updateResult(resultIndex, { title: e.target.value })} className="h-9 text-sm" placeholder="Tytuł wyniku" />
                <Textarea value={result.description} onChange={(e) => updateResult(resultIndex, { description: e.target.value })} className="min-h-[90px] resize-none text-sm" placeholder="Opis wyniku" />
                <div className="space-y-3">
                  <Input value={result.imageUrl ?? ""} onChange={(e) => updateResult(resultIndex, { imageUrl: e.target.value })} className="h-9 text-sm" placeholder="URL grafiki wyniku" />
                  <div className="grid grid-cols-2 gap-2">
                    <Input type="number" value={result.minScore ?? ""} onChange={(e) => updateResult(resultIndex, { minScore: e.target.value ? Number(e.target.value) : undefined })} className="h-9 text-sm" placeholder="Min pkt" />
                    <Input type="number" value={result.maxScore ?? ""} onChange={(e) => updateResult(resultIndex, { maxScore: e.target.value ? Number(e.target.value) : undefined })} className="h-9 text-sm" placeholder="Max pkt" />
                    <Input type="number" value={result.minPercent ?? ""} onChange={(e) => updateResult(resultIndex, { minPercent: e.target.value ? Number(e.target.value) : undefined })} className="h-9 text-sm" placeholder="Min %" />
                    <Input type="number" value={result.maxPercent ?? ""} onChange={(e) => updateResult(resultIndex, { maxPercent: e.target.value ? Number(e.target.value) : undefined })} className="h-9 text-sm" placeholder="Max %" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input value={result.ctaLabel ?? ""} onChange={(e) => updateResult(resultIndex, { ctaLabel: e.target.value })} className="h-9 text-sm" placeholder="CTA label" />
                    <Input value={result.ctaUrl ?? ""} onChange={(e) => updateResult(resultIndex, { ctaUrl: e.target.value })} className="h-9 text-sm" placeholder="CTA URL" />
                  </div>
                </div>
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addResult} className="w-full justify-center">
            <Plus className="mr-1.5 h-4 w-4" />
            Dodaj wynik
          </Button>
        </div>
      )}

      {tab === "appearance" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <Label className="mb-1.5 block text-xs">Styl quizu</Label>
                <select value={quiz.styleVariant} onChange={(e) => updateQuiz({ styleVariant: e.target.value as ArticleQuizDraft["styleVariant"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="lifestyle">Nowoczesny lifestyle</option>
                  <option value="editorial">Premium editorial</option>
                  <option value="magazine">Magazynowy</option>
                  <option value="news">Newsowy light</option>
                  <option value="soft">Kobiecy / soft lifestyle</option>
                  <option value="urban">Miejski / modern</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Styl kafli odpowiedzi</Label>
                <select value={quiz.answerCardStyle} onChange={(e) => updateQuiz({ answerCardStyle: e.target.value as ArticleQuizDraft["answerCardStyle"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="soft">Soft</option>
                  <option value="outline">Outline</option>
                  <option value="solid">Solid</option>
                  <option value="glass">Glass</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Szerokość</Label>
                <select value={quiz.width} onChange={(e) => updateQuiz({ width: e.target.value as ArticleQuizDraft["width"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="narrow">Wąska</option>
                  <option value="container">W kontenerze</option>
                  <option value="full">Pełna szerokość</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Układ</Label>
                <select value={quiz.layout} onChange={(e) => updateQuiz({ layout: e.target.value as ArticleQuizDraft["layout"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="column">Kolumna</option>
                  <option value="grid">Siatka</option>
                  <option value="two_column">Kafle 2 kolumny</option>
                  <option value="full_width">Pełna szerokość</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Styl paska postępu</Label>
                <select value={quiz.progressStyle} onChange={(e) => updateQuiz({ progressStyle: e.target.value as ArticleQuizDraft["progressStyle"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="line">Linia</option>
                  <option value="steps">Kroki</option>
                  <option value="minimal">Minimal</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Styl nagłówka</Label>
                <select value={quiz.headerStyle} onChange={(e) => updateQuiz({ headerStyle: e.target.value as ArticleQuizDraft["headerStyle"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="classic">Classic</option>
                  <option value="hero">Hero</option>
                  <option value="split">Split</option>
                </select>
              </div>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <Input type="number" value={quiz.borderRadius ?? 28} onChange={(e) => updateQuiz({ borderRadius: Number(e.target.value) || 0 })} className="h-9 text-sm" placeholder="Zaokrąglenia" />
              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/20 px-3 py-2.5">
                <span className="text-xs font-semibold text-foreground">Cienie</span>
                <Switch checked={quiz.shadow} onCheckedChange={(value) => updateQuiz({ shadow: value })} />
              </div>
              <Input value={quiz.accentColor ?? ""} onChange={(e) => updateQuiz({ accentColor: e.target.value })} className="h-9 text-sm" placeholder="Kolor akcentu" />
              <Input value={quiz.buttonColor ?? ""} onChange={(e) => updateQuiz({ buttonColor: e.target.value })} className="h-9 text-sm" placeholder="Kolor przycisku" />
              <Input value={quiz.backgroundColor ?? ""} onChange={(e) => updateQuiz({ backgroundColor: e.target.value })} className="h-9 text-sm" placeholder="Kolor tła sekcji" />
              <Input value={quiz.headerGradient ?? ""} onChange={(e) => updateQuiz({ headerGradient: e.target.value })} className="h-9 text-sm" placeholder="Gradient nagłówka" />
              <Input value={quiz.headerImageUrl ?? ""} onChange={(e) => updateQuiz({ headerImageUrl: e.target.value })} className="h-9 text-sm md:col-span-2" placeholder="Zdjęcie w tle nagłówka quizu" />
            </div>
          </div>
          <div className="space-y-3">
            {[
              ["showCoverImage", "Pokaż grafikę główną quizu"],
              ["showBadge", "Pokaż badge QUIZ"],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <Switch checked={(quiz as any)[key]} onCheckedChange={(value) => updateQuiz({ [key]: value } as Partial<ArticleQuizDraft>)} />
              </div>
            ))}
            <div className="rounded-[28px] border border-border bg-background p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Podgląd stylu</p>
              <div className="mt-3 rounded-[24px] border border-border p-4" style={{ background: quiz.headerGradient || quiz.backgroundColor || "#fff7ed" }}>
                {quiz.showBadge && <span className="inline-flex rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.18em] text-foreground">{quiz.badgeLabel || "QUIZ"}</span>}
                <p className="mt-3 text-lg font-black text-foreground">{quiz.title || articleTitle || "Tytuł quizu"}</p>
                <p className="mt-1 text-sm text-muted-foreground">{quiz.description || articleLead || "Opis quizu widoczny na froncie."}</p>
                <button type="button" className="mt-4 rounded-xl px-4 py-2 text-sm font-bold text-white" style={{ backgroundColor: quiz.buttonColor || "#ea580c" }}>
                  {quiz.startButtonLabel || "Rozpocznij quiz"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "publication" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Status quizu</Label>
            <select value={quiz.status} onChange={(e) => updateQuiz({ status: e.target.value as ArticleQuizDraft["status"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option value="active">Aktywny</option>
              <option value="draft">Roboczy</option>
              <option value="hidden">Ukryty</option>
              <option value="preview">Podgląd admina</option>
              <option value="template">Szablon quizu</option>
              <option value="archived">Archiwizacja</option>
            </select>
            <p className="mt-2 text-[11px] text-muted-foreground">
              `template`, `draft`, `hidden` i `archived` nie powinny być używane jako publiczna publikacja quizu.
            </p>
          </div>
          <div className="space-y-3">
            {[
              ["enabled", "Quiz włączony w artykule"],
              ["isPublic", "Publikacja publiczna"],
              ["adminPreview", "Podgląd tylko dla admina"],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <Switch checked={(quiz as any)[key]} onCheckedChange={(value) => updateQuiz({ [key]: value } as Partial<ArticleQuizDraft>)} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InterviewEditor({
  interview,
  onChange,
}: {
  interview: ArticleInterviewDraft;
  onChange: (next: ArticleInterviewDraft) => void;
}) {
  const [tab, setTab] = useState<"intro" | "participants" | "content" | "extras" | "appearance">("intro");
  const updateInterview = (patch: Partial<ArticleInterviewDraft>) => onChange({ ...interview, ...patch });
  const updateParticipant = (index: number, patch: Partial<InterviewParticipantDraft>) => {
    updateInterview({
      participants: interview.participants.map((participant, participantIndex) => participantIndex === index ? { ...participant, ...patch } : participant),
    });
  };
  const addParticipant = () => updateInterview({ participants: [...interview.participants, createDefaultInterviewParticipant(`Rozmówca ${interview.participants.length + 1}`)] });
  const removeParticipant = (index: number) => updateInterview({ participants: interview.participants.filter((_, participantIndex) => participantIndex !== index) });
  const updateBlock = (index: number, patch: Partial<InterviewBlockDraft>) => {
    updateInterview({
      blocks: interview.blocks.map((block, blockIndex) => blockIndex === index ? { ...block, ...patch } : block),
    });
  };
  const addBlock = (type: InterviewBlockDraft["type"]) => updateInterview({
    blocks: [...interview.blocks, createDefaultInterviewBlock(type, type === "question" ? "Nowe pytanie..." : "Nowy blok...")],
  });
  const removeBlock = (index: number) => updateInterview({ blocks: interview.blocks.filter((_, blockIndex) => blockIndex !== index) });
  const moveBlock = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= interview.blocks.length) return;
    const next = [...interview.blocks];
    const [moved] = next.splice(index, 1);
    next.splice(nextIndex, 0, moved);
    updateInterview({ blocks: next });
  };

  const tabs = [
    { id: "intro" as const, label: "Wstęp wywiadu" },
    { id: "participants" as const, label: "Rozmówcy" },
    { id: "content" as const, label: "Treść wywiadu" },
    { id: "extras" as const, label: "Dodatki redakcyjne" },
    { id: "appearance" as const, label: "Ustawienia wyglądu" },
  ];

  return (
    <div className="rounded-[28px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.96))] p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
            TRYB WYWIAD
          </div>
          <h3 className="mt-2 text-xl font-black text-foreground">Struktura wywiadu</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Wywiad zapisuje rozmówców, układ pytanie–odpowiedź i dodatkowe bloki redakcyjne jako osobny obiekt artykułu.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-background px-3 py-2 text-right">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Status</p>
          <p className="text-sm font-semibold text-foreground">{interview.status}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              tab === item.id ? "border-border bg-background text-primary shadow-sm" : "border-transparent bg-muted/30 text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "intro" && (
        <div className="mt-4 rounded-2xl border border-border bg-background p-4">
          <Label className="mb-1.5 block text-xs">Wstęp wywiadu</Label>
          <Textarea value={interview.intro ?? ""} onChange={(e) => updateInterview({ intro: e.target.value })} className="min-h-[120px] resize-none text-sm" />
          <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-muted/20 px-3 py-2.5">
            <span className="text-xs font-semibold text-foreground">Aktywny wywiad</span>
            <Switch checked={interview.enabled} onCheckedChange={(value) => updateInterview({ enabled: value })} />
          </div>
        </div>
      )}

      {tab === "participants" && (
        <div className="mt-4 space-y-4">
          {interview.participants.map((participant, index) => (
            <div key={participant.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-black text-foreground">Rozmówca {index + 1}</p>
                <button type="button" onClick={() => removeParticipant(index)} className="h-8 w-8 rounded-md border border-border text-red-600">×</button>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <Input value={participant.name} onChange={(e) => updateParticipant(index, { name: e.target.value })} className="h-9 text-sm" placeholder="Imię i nazwisko" />
                <Input value={participant.role ?? ""} onChange={(e) => updateParticipant(index, { role: e.target.value })} className="h-9 text-sm" placeholder="Rola / opis" />
                <Input value={participant.imageUrl ?? ""} onChange={(e) => updateParticipant(index, { imageUrl: e.target.value })} className="h-9 text-sm" placeholder="Zdjęcie" />
                <Input value={participant.shortLabel ?? ""} onChange={(e) => updateParticipant(index, { shortLabel: e.target.value })} className="h-9 text-sm" placeholder="Skrót przy wypowiedzi" />
                <Input value={participant.color ?? ""} onChange={(e) => updateParticipant(index, { color: e.target.value })} className="h-9 text-sm" placeholder="Kolor podpisu" />
                <div className="flex items-center justify-between rounded-xl border border-border bg-muted/20 px-3 py-2.5">
                  <span className="text-xs font-semibold text-foreground">Prowadzący / dziennikarz</span>
                  <Switch checked={participant.isHost ?? false} onCheckedChange={(value) => updateParticipant(index, { isHost: value })} />
                </div>
              </div>
              <Textarea value={participant.bio ?? ""} onChange={(e) => updateParticipant(index, { bio: e.target.value })} className="mt-3 min-h-[90px] resize-none text-sm" placeholder="Krótki bio opis rozmówcy" />
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addParticipant} className="w-full justify-center">
            <Plus className="mr-1.5 h-4 w-4" />
            Dodaj rozmówcę
          </Button>
        </div>
      )}

      {tab === "content" && (
        <div className="mt-4 space-y-4">
          {interview.blocks.map((block, index) => (
            <div key={block.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-black text-foreground">{block.type}</p>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveBlock(index, -1)} className="h-8 w-8 rounded-md border border-border text-xs">↑</button>
                  <button type="button" onClick={() => moveBlock(index, 1)} className="h-8 w-8 rounded-md border border-border text-xs">↓</button>
                  <button type="button" onClick={() => updateBlock(index, { hidden: !block.hidden })} className="rounded-md border border-border px-2 text-[11px]">{block.hidden ? "Pokaż" : "Ukryj"}</button>
                  <button type="button" onClick={() => removeBlock(index)} className="h-8 w-8 rounded-md border border-border text-red-600">×</button>
                </div>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-[180px_1fr]">
                <select value={block.type} onChange={(e) => updateBlock(index, { type: e.target.value as InterviewBlockDraft["type"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="question">Pytanie</option>
                  <option value="answer">Odpowiedź</option>
                  <option value="commentary">Komentarz redakcyjny</option>
                  <option value="heading">Śródtytuł</option>
                  <option value="quote">Cytat wyróżniony</option>
                  <option value="teaser">Dodatkowa zajawka</option>
                  <option value="info_box">Ramka informacyjna</option>
                </select>
                <select value={block.speakerId ?? ""} onChange={(e) => updateBlock(index, { speakerId: e.target.value })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="">Bez przypisanego rozmówcy</option>
                  {interview.participants.map((participant) => (
                    <option key={participant.id} value={participant.id}>{participant.name}</option>
                  ))}
                </select>
              </div>
              <Input value={block.title ?? ""} onChange={(e) => updateBlock(index, { title: e.target.value })} className="mt-3 h-9 text-sm" placeholder="Nagłówek / tytuł bloku (opcjonalnie)" />
              <Textarea value={block.content} onChange={(e) => updateBlock(index, { content: e.target.value })} className="mt-3 min-h-[110px] resize-none text-sm" placeholder="Treść bloku..." />
            </div>
          ))}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["question", "Dodaj pytanie"],
              ["answer", "Dodaj odpowiedź"],
              ["commentary", "Dodaj komentarz"],
              ["quote", "Dodaj cytat"],
            ].map(([type, label]) => (
              <Button key={type} type="button" variant="outline" onClick={() => addBlock(type as InterviewBlockDraft["type"])} className="justify-center">
                <Plus className="mr-1.5 h-4 w-4" />
                {label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {tab === "extras" && (
        <div className="mt-4 rounded-2xl border border-border bg-background p-4">
          <p className="text-sm font-semibold text-foreground">Dodatki redakcyjne</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Bloki `komentarz redakcyjny`, `śródtytuł`, `cytat wyróżniony`, `dodatkowa zajawka` i `ramka informacyjna` dodajesz bezpośrednio w sekcji treści wywiadu.
          </p>
        </div>
      )}

      {tab === "appearance" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <Label className="mb-1.5 block text-xs">Styl wywiadu</Label>
                <select value={interview.styleVariant} onChange={(e) => updateInterview({ styleVariant: e.target.value as ArticleInterviewDraft["styleVariant"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="classic">Klasyczny redakcyjny</option>
                  <option value="magazine">Premium magazynowy</option>
                  <option value="portal">Nowoczesny portalowy</option>
                  <option value="minimal">Minimalistyczny</option>
                  <option value="lifestyle">Lifestyle</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Wyróżnienie pytań</Label>
                <select value={interview.questionStyle} onChange={(e) => updateInterview({ questionStyle: e.target.value as ArticleInterviewDraft["questionStyle"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="accent">Akcent</option>
                  <option value="boxed">Boxed</option>
                  <option value="inline">Inline</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Wyróżnienie odpowiedzi</Label>
                <select value={interview.answerStyle} onChange={(e) => updateInterview({ answerStyle: e.target.value as ArticleInterviewDraft["answerStyle"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="plain">Plain</option>
                  <option value="boxed">Boxed</option>
                  <option value="bubble">Bubble</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Styl podpisów rozmówców</Label>
                <select value={interview.speakerLabelStyle} onChange={(e) => updateInterview({ speakerLabelStyle: e.target.value as ArticleInterviewDraft["speakerLabelStyle"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="pill">Pill</option>
                  <option value="minimal">Minimal</option>
                  <option value="editorial">Editorial</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Szerokość treści</Label>
                <select value={interview.width} onChange={(e) => updateInterview({ width: e.target.value as ArticleInterviewDraft["width"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="narrow">Wąska</option>
                  <option value="container">W kontenerze</option>
                  <option value="wide">Szeroka</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs">Styl cytatów</Label>
                <select value={interview.quoteStyle} onChange={(e) => updateInterview({ quoteStyle: e.target.value as ArticleInterviewDraft["quoteStyle"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="accent">Akcent</option>
                  <option value="magazine">Magazynowy</option>
                  <option value="minimal">Minimal</option>
                </select>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {[
              ["showSeparators", "Pokaż separatory między blokami"],
              ["showBioPanel", "Pokaż panel bio rozmówców"],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <Switch checked={(interview as any)[key]} onCheckedChange={(value) => updateInterview({ [key]: value } as Partial<ArticleInterviewDraft>)} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AnalysisEditor({
  analysis,
  onChange,
}: {
  analysis: ArticleAnalysisDraft;
  onChange: (next: ArticleAnalysisDraft) => void;
}) {
  const [tab, setTab] = useState<"thesis" | "arguments" | "data" | "conclusions" | "appearance">("thesis");
  const updateAnalysis = (patch: Partial<ArticleAnalysisDraft>) => onChange({ ...analysis, ...patch });
  const updateArrayItem = (key: "arguments" | "counterarguments" | "sources", index: number, value: string) => {
    updateAnalysis({
      [key]: analysis[key].map((item, itemIndex) => itemIndex === index ? value : item),
    } as Partial<ArticleAnalysisDraft>);
  };
  const addArrayItem = (key: "arguments" | "counterarguments" | "sources", placeholder: string) => updateAnalysis({
    [key]: [...analysis[key], placeholder],
  } as Partial<ArticleAnalysisDraft>);
  const removeArrayItem = (key: "arguments" | "counterarguments" | "sources", index: number) => updateAnalysis({
    [key]: analysis[key].filter((_, itemIndex) => itemIndex !== index),
  } as Partial<ArticleAnalysisDraft>);
  const updateMetric = (index: number, patch: Partial<AnalysisMetricDraft>) => updateAnalysis({
    metrics: analysis.metrics.map((metric, metricIndex) => metricIndex === index ? { ...metric, ...patch } : metric),
  });
  const addMetric = () => updateAnalysis({ metrics: [...analysis.metrics, createDefaultAnalysisMetric("Nowa metryka", "0")] });
  const removeMetric = (index: number) => updateAnalysis({ metrics: analysis.metrics.filter((_, metricIndex) => metricIndex !== index) });
  const updateBlock = (index: number, patch: Partial<AnalysisBlockDraft>) => updateAnalysis({
    blocks: analysis.blocks.map((block, blockIndex) => blockIndex === index ? { ...block, ...patch } : block),
  });
  const addBlock = (type: AnalysisBlockDraft["type"]) => updateAnalysis({ blocks: [...analysis.blocks, createDefaultAnalysisBlock(type, "Nowa treść bloku analitycznego")] });
  const removeBlock = (index: number) => updateAnalysis({ blocks: analysis.blocks.filter((_, blockIndex) => blockIndex !== index) });

  const tabs = [
    { id: "thesis" as const, label: "Teza / pytanie" },
    { id: "arguments" as const, label: "Argumenty" },
    { id: "data" as const, label: "Dane / źródła" },
    { id: "conclusions" as const, label: "Wnioski" },
    { id: "appearance" as const, label: "Wygląd" },
  ];

  return (
    <div className="rounded-[28px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.96))] p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
            TRYB ANALIZA
          </div>
          <h3 className="mt-2 text-xl font-black text-foreground">Struktura analizy</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Analiza zapisuje tezę, argumenty, kontrargumenty, dane, źródła, wnioski i rekomendacje jako osobny obiekt artykułu.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-background px-3 py-2 text-right">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Poziom ekspercki</p>
          <p className="text-sm font-semibold text-foreground">{analysis.expertLevel}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              tab === item.id ? "border-border bg-background text-primary shadow-sm" : "border-transparent bg-muted/30 text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "thesis" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Teza analizy</Label>
            <Textarea value={analysis.thesis ?? ""} onChange={(e) => updateAnalysis({ thesis: e.target.value })} className="min-h-[90px] resize-none text-sm" />
            <Label className="mb-1.5 mt-4 block text-xs">Główne pytanie analizy</Label>
            <Textarea value={analysis.mainQuestion ?? ""} onChange={(e) => updateAnalysis({ mainQuestion: e.target.value })} className="min-h-[90px] resize-none text-sm" />
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Krótkie streszczenie</Label>
            <Textarea value={analysis.summary ?? ""} onChange={(e) => updateAnalysis({ summary: e.target.value })} className="min-h-[90px] resize-none text-sm" />
            <Label className="mb-1.5 mt-4 block text-xs">Kontekst</Label>
            <Textarea value={analysis.context ?? ""} onChange={(e) => updateAnalysis({ context: e.target.value })} className="min-h-[120px] resize-none text-sm" />
            <Label className="mb-1.5 mt-4 block text-xs">Poziom ekspercki</Label>
            <select value={analysis.expertLevel} onChange={(e) => updateAnalysis({ expertLevel: e.target.value as ArticleAnalysisDraft["expertLevel"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option value="podstawowy">Podstawowy</option>
              <option value="średni">Średni</option>
              <option value="zaawansowany">Zaawansowany</option>
              <option value="ekspercki">Ekspercki</option>
            </select>
          </div>
        </div>
      )}

      {tab === "arguments" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="mb-3 text-sm font-black text-foreground">Kluczowe argumenty</p>
            <div className="space-y-2">
              {analysis.arguments.map((item, index) => (
                <div key={`arg-${index}`} className="flex gap-2">
                  <Input value={item} onChange={(e) => updateArrayItem("arguments", index, e.target.value)} className="h-9 text-sm" />
                  <button type="button" onClick={() => removeArrayItem("arguments", index)} className="h-9 w-9 rounded-md border border-border text-red-600">×</button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => addArrayItem("arguments", "Nowy argument")} className="w-full justify-center">
                <Plus className="mr-1.5 h-4 w-4" />
                Dodaj argument
              </Button>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="mb-3 text-sm font-black text-foreground">Kontrargumenty</p>
            <div className="space-y-2">
              {analysis.counterarguments.map((item, index) => (
                <div key={`counter-${index}`} className="flex gap-2">
                  <Input value={item} onChange={(e) => updateArrayItem("counterarguments", index, e.target.value)} className="h-9 text-sm" />
                  <button type="button" onClick={() => removeArrayItem("counterarguments", index)} className="h-9 w-9 rounded-md border border-border text-red-600">×</button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => addArrayItem("counterarguments", "Nowy kontrargument")} className="w-full justify-center">
                <Plus className="mr-1.5 h-4 w-4" />
                Dodaj kontrargument
              </Button>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-background p-4 lg:col-span-2">
            <p className="mb-3 text-sm font-black text-foreground">Bloki analizy</p>
            <div className="space-y-3">
              {analysis.blocks.map((block, index) => (
                <div key={block.id} className="rounded-2xl border border-border bg-muted/20 p-3">
                  <div className="grid gap-2 md:grid-cols-[180px_1fr_auto]">
                    <select value={block.type} onChange={(e) => updateBlock(index, { type: e.target.value as AnalysisBlockDraft["type"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                      <option value="argument">Argument</option>
                      <option value="counterargument">Kontrargument</option>
                      <option value="chart">Wykres / liczba</option>
                      <option value="data_box">Ramka danych</option>
                      <option value="expert_quote">Cytat eksperta</option>
                      <option value="partial_conclusion">Wniosek cząstkowy</option>
                      <option value="sources">Sekcja źródeł</option>
                      <option value="recommendations">Sekcja rekomendacji</option>
                    </select>
                    <Input value={block.title ?? ""} onChange={(e) => updateBlock(index, { title: e.target.value })} className="h-9 text-sm" placeholder="Nagłówek bloku" />
                    <button type="button" onClick={() => removeBlock(index)} className="h-9 w-9 rounded-md border border-border text-red-600">×</button>
                  </div>
                  <Textarea value={block.content} onChange={(e) => updateBlock(index, { content: e.target.value })} className="mt-2 min-h-[90px] resize-none text-sm" />
                </div>
              ))}
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["argument", "Dodaj argument"],
                ["chart", "Dodaj liczbę"],
                ["expert_quote", "Dodaj cytat"],
                ["recommendations", "Dodaj rekomendacje"],
              ].map(([type, label]) => (
                <Button key={type} type="button" variant="outline" onClick={() => addBlock(type as AnalysisBlockDraft["type"])} className="justify-center">
                  <Plus className="mr-1.5 h-4 w-4" />
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "data" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="mb-3 text-sm font-black text-foreground">Dane / liczby / źródła</p>
            <div className="space-y-3">
              {analysis.metrics.map((metric, index) => (
                <div key={metric.id} className="rounded-xl border border-border bg-muted/20 p-3">
                  <div className="grid gap-2 md:grid-cols-[1fr_140px_auto]">
                    <Input value={metric.label} onChange={(e) => updateMetric(index, { label: e.target.value })} className="h-9 text-sm" placeholder="Etykieta" />
                    <Input value={metric.value} onChange={(e) => updateMetric(index, { value: e.target.value })} className="h-9 text-sm" placeholder="Wartość" />
                    <button type="button" onClick={() => removeMetric(index)} className="h-9 w-9 rounded-md border border-border text-red-600">×</button>
                  </div>
                  <Input value={metric.note ?? ""} onChange={(e) => updateMetric(index, { note: e.target.value })} className="mt-2 h-9 text-sm" placeholder="Krótka nota / źródło" />
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addMetric} className="w-full justify-center">
                <Plus className="mr-1.5 h-4 w-4" />
                Dodaj liczbę / metrykę
              </Button>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="mb-3 text-sm font-black text-foreground">Lista źródeł</p>
            <div className="space-y-2">
              {analysis.sources.map((item, index) => (
                <div key={`source-${index}`} className="flex gap-2">
                  <Input value={item} onChange={(e) => updateArrayItem("sources", index, e.target.value)} className="h-9 text-sm" />
                  <button type="button" onClick={() => removeArrayItem("sources", index)} className="h-9 w-9 rounded-md border border-border text-red-600">×</button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => addArrayItem("sources", "Nowe źródło")} className="w-full justify-center">
                <Plus className="mr-1.5 h-4 w-4" />
                Dodaj źródło
              </Button>
            </div>
            <Label className="mb-1.5 mt-4 block text-xs">Bibliografia</Label>
            <Textarea value={analysis.bibliography ?? ""} onChange={(e) => updateAnalysis({ bibliography: e.target.value })} className="min-h-[100px] resize-none text-sm" />
          </div>
        </div>
      )}

      {tab === "conclusions" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Wnioski końcowe</Label>
            <Textarea value={analysis.conclusions ?? ""} onChange={(e) => updateAnalysis({ conclusions: e.target.value })} className="min-h-[140px] resize-none text-sm" />
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Rekomendacje / podsumowanie</Label>
            <Textarea value={analysis.recommendations ?? ""} onChange={(e) => updateAnalysis({ recommendations: e.target.value })} className="min-h-[140px] resize-none text-sm" />
          </div>
        </div>
      )}

      {tab === "appearance" && (
        <div className="mt-4 rounded-2xl border border-border bg-background p-4">
          <Label className="mb-1.5 block text-xs">Styl analizy</Label>
          <select value={analysis.styleVariant} onChange={(e) => updateAnalysis({ styleVariant: e.target.value as ArticleAnalysisDraft["styleVariant"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="expert">Ekspercki</option>
            <option value="economic">Ekonomiczny / biznesowy</option>
            <option value="political">Polityczny / publicystyczny</option>
            <option value="report">Raportowy</option>
            <option value="minimal">Minimalistyczny</option>
          </select>
        </div>
      )}
    </div>
  );
}

function ReportEditor({
  report,
  onChange,
}: {
  report: ArticleReportDraft;
  onChange: (next: ArticleReportDraft) => void;
}) {
  const [tab, setTab] = useState<"intro" | "characters" | "places" | "blocks" | "ending" | "appearance">("intro");
  const updateReport = (patch: Partial<ArticleReportDraft>) => onChange({ ...report, ...patch });
  const updateCharacter = (index: number, patch: Partial<ReportCharacterDraft>) => updateReport({
    characters: report.characters.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item),
  });
  const updatePlace = (index: number, patch: Partial<ReportPlaceDraft>) => updateReport({
    places: report.places.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item),
  });
  const updateBlock = (index: number, patch: Partial<ReportBlockDraft>) => updateReport({
    blocks: report.blocks.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item),
  });

  const tabs = [
    { id: "intro" as const, label: "Intro reportażu" },
    { id: "characters" as const, label: "Bohaterowie" },
    { id: "places" as const, label: "Miejsca" },
    { id: "blocks" as const, label: "Sceny i bloki" },
    { id: "ending" as const, label: "Zakończenie" },
    { id: "appearance" as const, label: "Wygląd" },
  ];

  return (
    <div className="rounded-[28px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(250,250,249,0.98))] p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
            TRYB REPORTAZ
          </div>
          <h3 className="mt-2 text-xl font-black text-foreground">Narracja reportazowa</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Budujesz immersyjny material z bohaterami, miejscami, scenami, cytatami i zakonczeniem narracyjnym.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-background px-3 py-2 text-right">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Ton reportazu</p>
          <p className="text-sm font-semibold text-foreground">{report.tone}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              tab === item.id ? "border-border bg-background text-primary shadow-sm" : "border-transparent bg-muted/30 text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "intro" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Intro reportazu</Label>
            <Textarea value={report.intro ?? ""} onChange={(e) => updateReport({ intro: e.target.value })} className="min-h-[140px] resize-none text-sm" />
            <Label className="mb-1.5 mt-4 block text-xs">Glowny bohater</Label>
            <Input value={report.mainHero ?? ""} onChange={(e) => updateReport({ mainHero: e.target.value })} className="h-9 text-sm" />
            <Label className="mb-1.5 mt-4 block text-xs">Motyw przewodni</Label>
            <Input value={report.theme ?? ""} onChange={(e) => updateReport({ theme: e.target.value })} className="h-9 text-sm" />
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Lokalizacja / miejsce</Label>
            <Input value={report.places[0]?.name ?? ""} onChange={(e) => updatePlace(0, { name: e.target.value })} className="h-9 text-sm" />
            <Label className="mb-1.5 mt-4 block text-xs">Data / okres wydarzen</Label>
            <Input value={report.eventPeriod ?? ""} onChange={(e) => updateReport({ eventPeriod: e.target.value })} className="h-9 text-sm" />
            <Label className="mb-1.5 mt-4 block text-xs">Ton reportazu</Label>
            <select value={report.tone} onChange={(e) => updateReport({ tone: e.target.value as ArticleReportDraft["tone"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option value="spokojny">Spokojny</option>
              <option value="emocjonalny">Emocjonalny</option>
              <option value="surowy">Surowy</option>
              <option value="lokalny">Lokalny</option>
              <option value="immersyjny">Immersyjny</option>
            </select>
            <Label className="mb-1.5 mt-4 block text-xs">Co warto wiedziec</Label>
            <Textarea value={report.whatToKnow ?? ""} onChange={(e) => updateReport({ whatToKnow: e.target.value })} className="min-h-[110px] resize-none text-sm" />
          </div>
        </div>
      )}

      {tab === "characters" && (
        <div className="mt-4 space-y-3">
          {report.characters.map((character, index) => (
            <div key={character.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <Input value={character.name} onChange={(e) => updateCharacter(index, { name: e.target.value })} className="h-9 text-sm" placeholder="Imie i nazwisko" />
                <Input value={character.role ?? ""} onChange={(e) => updateCharacter(index, { role: e.target.value })} className="h-9 text-sm" placeholder="Rola w historii" />
                <Input value={character.imageUrl ?? ""} onChange={(e) => updateCharacter(index, { imageUrl: e.target.value })} className="h-9 text-sm md:col-span-2" placeholder="URL zdjecia" />
                <Textarea value={character.bio ?? ""} onChange={(e) => updateCharacter(index, { bio: e.target.value })} className="min-h-[100px] resize-none text-sm md:col-span-2" placeholder="Krotki bio opis" />
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => updateReport({ characters: [...report.characters, createDefaultReportCharacter("Nowy bohater")] })} className="w-full justify-center">
            <Plus className="mr-1.5 h-4 w-4" />
            Dodaj bohatera
          </Button>
        </div>
      )}

      {tab === "places" && (
        <div className="mt-4 space-y-3">
          {report.places.map((place, index) => (
            <div key={place.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="grid gap-3">
                <Input value={place.name} onChange={(e) => updatePlace(index, { name: e.target.value })} className="h-9 text-sm" placeholder="Nazwa miejsca" />
                <Input value={place.imageUrl ?? ""} onChange={(e) => updatePlace(index, { imageUrl: e.target.value })} className="h-9 text-sm" placeholder="URL zdjecia miejsca" />
                <Textarea value={place.description ?? ""} onChange={(e) => updatePlace(index, { description: e.target.value })} className="min-h-[90px] resize-none text-sm" placeholder="Opis miejsca" />
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => updateReport({ places: [...report.places, createDefaultReportPlace("Nowe miejsce")] })} className="w-full justify-center">
            <Plus className="mr-1.5 h-4 w-4" />
            Dodaj miejsce
          </Button>
        </div>
      )}

      {tab === "blocks" && (
        <div className="mt-4 space-y-3">
          {report.blocks.map((block, index) => (
            <div key={block.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="grid gap-3 md:grid-cols-[180px_1fr]">
                <select value={block.type} onChange={(e) => updateBlock(index, { type: e.target.value as ReportBlockDraft["type"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="scene">Scena</option>
                  <option value="place_description">Opis miejsca</option>
                  <option value="hero_quote">Cytat bohatera</option>
                  <option value="reporter_note">Notatka reportera</option>
                  <option value="turning_point">Punkt zwrotny</option>
                  <option value="timeline">Os czasu</option>
                  <option value="context_box">Ramka kontekstowa</option>
                  <option value="gallery">Galeria zdjec</option>
                </select>
                <Input value={block.title ?? ""} onChange={(e) => updateBlock(index, { title: e.target.value })} className="h-9 text-sm" placeholder="Tytul bloku" />
              </div>
              <Textarea value={block.content} onChange={(e) => updateBlock(index, { content: e.target.value })} className="mt-3 min-h-[110px] resize-none text-sm" placeholder="Tresc bloku reportazowego" />
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <Input value={block.imageUrl ?? ""} onChange={(e) => updateBlock(index, { imageUrl: e.target.value })} className="h-9 text-sm" placeholder="URL grafiki / galerii" />
                <Input value={block.extra ?? ""} onChange={(e) => updateBlock(index, { extra: e.target.value })} className="h-9 text-sm" placeholder="Dodatkowe dane / podpis / os czasu" />
              </div>
            </div>
          ))}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["scene", "Dodaj scene"],
              ["hero_quote", "Dodaj cytat"],
              ["turning_point", "Dodaj punkt zwrotny"],
              ["gallery", "Dodaj galerie"],
            ].map(([type, label]) => (
              <Button key={type} type="button" variant="outline" onClick={() => updateReport({ blocks: [...report.blocks, createDefaultReportBlock(type as ReportBlockDraft["type"], "Nowa tresc reportazowa")] })} className="justify-center">
                <Plus className="mr-1.5 h-4 w-4" />
                {label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {tab === "ending" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Zakonczenie narracyjne</Label>
            <Textarea value={report.ending ?? ""} onChange={(e) => updateReport({ ending: e.target.value })} className="min-h-[160px] resize-none text-sm" />
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="mb-3 text-sm font-black text-foreground">Zrodla / materialy</p>
            <div className="space-y-2">
              {report.materials.map((item, index) => (
                <Input key={`${item}-${index}`} value={item} onChange={(e) => updateReport({ materials: report.materials.map((source, sourceIndex) => sourceIndex === index ? e.target.value : source) })} className="h-9 text-sm" />
              ))}
            </div>
            <Button type="button" variant="outline" onClick={() => updateReport({ materials: [...report.materials, "Nowy material"] })} className="mt-3 w-full justify-center">
              <Plus className="mr-1.5 h-4 w-4" />
              Dodaj material
            </Button>
          </div>
        </div>
      )}

      {tab === "appearance" && (
        <div className="mt-4 rounded-2xl border border-border bg-background p-4">
          <Label className="mb-1.5 block text-xs">Styl reportazu</Label>
          <select value={report.styleVariant} onChange={(e) => updateReport({ styleVariant: e.target.value as ArticleReportDraft["styleVariant"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="classic">Klasyczny reportaz</option>
            <option value="magazine">Premium magazynowy</option>
            <option value="field">Terenowy / lokalny</option>
            <option value="human">Human story</option>
            <option value="visual">Mocno wizualny</option>
          </select>
        </div>
      )}
    </div>
  );
}

function OpinionEditor({
  opinion,
  onChange,
}: {
  opinion: ArticleOpinionDraft;
  onChange: (next: ArticleOpinionDraft) => void;
}) {
  const [tab, setTab] = useState<"thesis" | "arguments" | "author" | "summary" | "appearance">("thesis");
  const updateOpinion = (patch: Partial<ArticleOpinionDraft>) => onChange({ ...opinion, ...patch });
  const updateBlock = (index: number, patch: Partial<OpinionBlockDraft>) => updateOpinion({
    blocks: opinion.blocks.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item),
  });

  return (
    <div className="rounded-[28px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.98))] p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
            TRYB OPINIA
          </div>
          <h3 className="mt-2 text-xl font-black text-foreground">Komentarz autorski</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Budujesz tekst stanowiskowy z teza, argumentacja, polemika i mocna puenta autora.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-background px-3 py-2 text-right">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Styl</p>
          <p className="text-sm font-semibold text-foreground">{opinion.styleVariant}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {[
          ["thesis", "Teza i stanowisko"],
          ["arguments", "Argumentacja"],
          ["author", "Autor i nota"],
          ["summary", "Puenta i polemika"],
          ["appearance", "Wyglad"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as typeof tab)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              tab === id ? "border-border bg-background text-primary shadow-sm" : "border-transparent bg-muted/30 text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "thesis" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Teza opinii</Label>
            <Textarea value={opinion.thesis ?? ""} onChange={(e) => updateOpinion({ thesis: e.target.value })} className="min-h-[110px] resize-none text-sm" />
            <Label className="mb-1.5 mt-4 block text-xs">Stanowisko autora</Label>
            <Textarea value={opinion.position ?? ""} onChange={(e) => updateOpinion({ position: e.target.value })} className="min-h-[130px] resize-none text-sm" />
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Cytat przewodni</Label>
            <Textarea value={opinion.leadQuote ?? ""} onChange={(e) => updateOpinion({ leadQuote: e.target.value })} className="min-h-[110px] resize-none text-sm" />
            <Label className="mb-1.5 mt-4 block text-xs">Polemika / kontrpunkt</Label>
            <Textarea value={opinion.counterpoint ?? ""} onChange={(e) => updateOpinion({ counterpoint: e.target.value })} className="min-h-[130px] resize-none text-sm" />
          </div>
        </div>
      )}

      {tab === "arguments" && (
        <div className="mt-4 space-y-3">
          {opinion.arguments.map((item, index) => (
            <Input key={`${item}-${index}`} value={item} onChange={(e) => updateOpinion({ arguments: opinion.arguments.map((arg, argIndex) => argIndex === index ? e.target.value : arg) })} className="h-9 text-sm" />
          ))}
          <Button type="button" variant="outline" onClick={() => updateOpinion({ arguments: [...opinion.arguments, "Nowy argument"] })} className="w-full justify-center">
            <Plus className="mr-1.5 h-4 w-4" />
            Dodaj argument
          </Button>
          <div className="space-y-3 pt-2">
            {opinion.blocks.map((block, index) => (
              <div key={block.id} className="rounded-2xl border border-border bg-background p-4">
                <div className="grid gap-3 md:grid-cols-[180px_1fr]">
                  <select value={block.type} onChange={(e) => updateBlock(index, { type: e.target.value as OpinionBlockDraft["type"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                    <option value="argument">Argument</option>
                    <option value="counterpoint">Kontrpunkt</option>
                    <option value="lead_quote">Cytat przewodni</option>
                    <option value="author_note">Nota autora</option>
                    <option value="summary">Podsumowanie</option>
                  </select>
                  <Input value={block.title ?? ""} onChange={(e) => updateBlock(index, { title: e.target.value })} className="h-9 text-sm" placeholder="Naglowek bloku" />
                </div>
                <Textarea value={block.content} onChange={(e) => updateBlock(index, { content: e.target.value })} className="mt-3 min-h-[100px] resize-none text-sm" />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "author" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Nota autora</Label>
            <Textarea value={opinion.authorNote ?? ""} onChange={(e) => updateOpinion({ authorNote: e.target.value })} className="min-h-[130px] resize-none text-sm" />
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Bio autora</Label>
            <Textarea value={opinion.authorBio ?? ""} onChange={(e) => updateOpinion({ authorBio: e.target.value })} className="min-h-[130px] resize-none text-sm" />
          </div>
        </div>
      )}

      {tab === "summary" && (
        <div className="mt-4 rounded-2xl border border-border bg-background p-4">
          <Label className="mb-1.5 block text-xs">Koncowa puenta</Label>
          <Textarea value={opinion.closingPoint ?? ""} onChange={(e) => updateOpinion({ closingPoint: e.target.value })} className="min-h-[140px] resize-none text-sm" />
        </div>
      )}

      {tab === "appearance" && (
        <div className="mt-4 rounded-2xl border border-border bg-background p-4">
          <Label className="mb-1.5 block text-xs">Styl opinii</Label>
          <select value={opinion.styleVariant} onChange={(e) => updateOpinion({ styleVariant: e.target.value as ArticleOpinionDraft["styleVariant"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="classic">Klasyczna opinia</option>
            <option value="premium">Premium komentarz</option>
            <option value="polemics">Polemika</option>
            <option value="column">Felietonowa</option>
            <option value="news">News opinion</option>
          </select>
        </div>
      )}
    </div>
  );
}

function DialogEditor({
  dialog,
  onChange,
}: {
  dialog: ArticleDialogDraft;
  onChange: (next: ArticleDialogDraft) => void;
}) {
  const [tab, setTab] = useState<"intro" | "participants" | "conversation" | "ending">("intro");
  const updateDialog = (patch: Partial<ArticleDialogDraft>) => onChange({ ...dialog, ...patch });
  const updateParticipant = (index: number, patch: Partial<DialogParticipantDraft>) => updateDialog({
    participants: dialog.participants.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item),
  });
  const updateBlock = (index: number, patch: Partial<DialogBlockDraft>) => updateDialog({
    blocks: dialog.blocks.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item),
  });

  return (
    <div className="rounded-[28px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.98))] p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
            TRYB DIALOG
          </div>
          <h3 className="mt-2 text-xl font-black text-foreground">Uklad rozmowy</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Swobodna rozmowa z uczestnikami, komentarzami redakcyjnymi i logicznym przeplywem wypowiedzi.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {[
          ["intro", "Wprowadzenie"],
          ["participants", "Uczestnicy"],
          ["conversation", "Tresc dialogu"],
          ["ending", "Zakonczenie"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as typeof tab)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              tab === id ? "border-border bg-background text-primary shadow-sm" : "border-transparent bg-muted/30 text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "intro" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Opis dialogu</Label>
            <Textarea value={dialog.description ?? ""} onChange={(e) => updateDialog({ description: e.target.value })} className="min-h-[120px] resize-none text-sm" />
            <Label className="mb-1.5 mt-4 block text-xs">Kontekst rozmowy</Label>
            <Textarea value={dialog.context ?? ""} onChange={(e) => updateDialog({ context: e.target.value })} className="min-h-[120px] resize-none text-sm" />
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <Label className="mb-1.5 block text-xs">Styl rozmowy</Label>
            <select value={dialog.conversationStyle} onChange={(e) => updateDialog({ conversationStyle: e.target.value as ArticleDialogDraft["conversationStyle"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option value="swobodny">Swobodny</option>
              <option value="dynamiczny">Dynamiczny</option>
              <option value="formalny">Formalny</option>
              <option value="emocjonalny">Emocjonalny</option>
              <option value="miejski">Miejski</option>
            </select>
            <Label className="mb-1.5 mt-4 block text-xs">Miejsce / okolicznosci</Label>
            <Input value={dialog.place ?? ""} onChange={(e) => updateDialog({ place: e.target.value })} className="h-9 text-sm" />
          </div>
        </div>
      )}

      {tab === "participants" && (
        <div className="mt-4 space-y-3">
          {dialog.participants.map((participant, index) => (
            <div key={participant.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="grid gap-3 md:grid-cols-3">
                <Input value={participant.name} onChange={(e) => updateParticipant(index, { name: e.target.value })} className="h-9 text-sm" placeholder="Nazwa uczestnika" />
                <Input value={participant.role ?? ""} onChange={(e) => updateParticipant(index, { role: e.target.value })} className="h-9 text-sm" placeholder="Rola / opis" />
                <Input value={participant.color ?? ""} onChange={(e) => updateParticipant(index, { color: e.target.value })} className="h-9 text-sm" placeholder="#kolor" />
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => updateDialog({ participants: [...dialog.participants, createDefaultDialogParticipant(`Uczestnik ${String.fromCharCode(65 + dialog.participants.length)}`, { color: "#7c3aed" })] })} className="w-full justify-center">
            <Plus className="mr-1.5 h-4 w-4" />
            Dodaj uczestnika
          </Button>
        </div>
      )}

      {tab === "conversation" && (
        <div className="mt-4 space-y-3">
          {dialog.blocks.map((block, index) => (
            <div key={block.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="grid gap-3 md:grid-cols-[180px_180px_1fr]">
                <select value={block.type} onChange={(e) => updateBlock(index, { type: e.target.value as DialogBlockDraft["type"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="speaker_a">Wypowiedz A</option>
                  <option value="speaker_b">Wypowiedz B</option>
                  <option value="speaker_c">Wypowiedz C</option>
                  <option value="narrator">Komentarz narratora</option>
                  <option value="highlight_quote">Cytat wyrozniony</option>
                  <option value="editor_note">Notatka redakcyjna</option>
                </select>
                <select value={block.speakerId ?? ""} onChange={(e) => updateBlock(index, { speakerId: e.target.value })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="">Bez przypisania</option>
                  {dialog.participants.map((participant) => (
                    <option key={participant.id} value={participant.id}>{participant.name}</option>
                  ))}
                </select>
                <Input value={block.title ?? ""} onChange={(e) => updateBlock(index, { title: e.target.value })} className="h-9 text-sm" placeholder="Naglowek" />
              </div>
              <Textarea value={block.content} onChange={(e) => updateBlock(index, { content: e.target.value })} className="mt-3 min-h-[100px] resize-none text-sm" />
            </div>
          ))}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["speaker_a", "Dodaj wypowiedz A"],
              ["speaker_b", "Dodaj wypowiedz B"],
              ["narrator", "Dodaj komentarz"],
              ["highlight_quote", "Dodaj cytat"],
              ["editor_note", "Dodaj note"],
            ].map(([type, label]) => (
              <Button key={type} type="button" variant="outline" onClick={() => updateDialog({ blocks: [...dialog.blocks, createDefaultDialogBlock(type as DialogBlockDraft["type"], "Nowa tresc dialogu")] })} className="justify-center">
                <Plus className="mr-1.5 h-4 w-4" />
                {label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {tab === "ending" && (
        <div className="mt-4 rounded-2xl border border-border bg-background p-4">
          <Label className="mb-1.5 block text-xs">Zakonczenie</Label>
          <Textarea value={dialog.ending ?? ""} onChange={(e) => updateDialog({ ending: e.target.value })} className="min-h-[140px] resize-none text-sm" />
        </div>
      )}
    </div>
  );
}

function AnnouncementEditor({
  announcement,
  onChange,
}: {
  announcement: ArticleAnnouncementDraft;
  onChange: (next: ArticleAnnouncementDraft) => void;
}) {
  const updateAnnouncement = (patch: Partial<ArticleAnnouncementDraft>) => onChange({ ...announcement, ...patch });

  return (
    <div className="rounded-[28px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.98))] p-4 shadow-sm">
      <div className="border-b border-border pb-4">
        <div className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
          TRYB KOMUNIKAT
        </div>
        <h3 className="mt-2 text-xl font-black text-foreground">Uklad komunikatu</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Krotki, oficjalny lub wazny komunikat z priorytetem, data obowiazywania, zrodlem i CTA.
        </p>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-background p-4">
          <Label className="mb-1.5 block text-xs">Typ komunikatu</Label>
          <Input value={announcement.noticeType ?? ""} onChange={(e) => updateAnnouncement({ noticeType: e.target.value })} className="h-9 text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">Poziom waznosci</Label>
          <select value={announcement.priority} onChange={(e) => updateAnnouncement({ priority: e.target.value as ArticleAnnouncementDraft["priority"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="niski">Niski</option>
            <option value="standard">Standard</option>
            <option value="wazny">Wazny</option>
            <option value="pilny">Pilny</option>
          </select>
          <Label className="mb-1.5 mt-4 block text-xs">Data obowiazywania</Label>
          <Input value={announcement.validUntil ?? ""} onChange={(e) => updateAnnouncement({ validUntil: e.target.value })} className="h-9 text-sm" placeholder="np. do 20 marca 2026" />
          <Label className="mb-1.5 mt-4 block text-xs">Instytucja / zrodlo</Label>
          <Input value={announcement.institution ?? ""} onChange={(e) => updateAnnouncement({ institution: e.target.value })} className="h-9 text-sm" />
        </div>

        <div className="rounded-2xl border border-border bg-background p-4">
          <Label className="mb-1.5 block text-xs">Status komunikatu</Label>
          <select value={announcement.noticeStatus} onChange={(e) => updateAnnouncement({ noticeStatus: e.target.value as ArticleAnnouncementDraft["noticeStatus"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="aktywny">Aktywny</option>
            <option value="obowiazujacy">Obowiazujacy</option>
            <option value="zakonczony">Zakonczony</option>
            <option value="archiwalny">Archiwalny</option>
          </select>
          <Label className="mb-1.5 mt-4 block text-xs">CTA / etykieta linku</Label>
          <Input value={announcement.ctaLabel ?? ""} onChange={(e) => updateAnnouncement({ ctaLabel: e.target.value })} className="h-9 text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">CTA / URL</Label>
          <Input value={announcement.ctaUrl ?? ""} onChange={(e) => updateAnnouncement({ ctaUrl: e.target.value })} className="h-9 text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">Co trzeba wiedziec</Label>
          <Textarea value={announcement.mustKnow ?? ""} onChange={(e) => updateAnnouncement({ mustKnow: e.target.value })} className="min-h-[110px] resize-none text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">Styl komunikatu</Label>
          <select value={announcement.styleVariant} onChange={(e) => updateAnnouncement({ styleVariant: e.target.value as ArticleAnnouncementDraft["styleVariant"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="neutral">Neutralny</option>
            <option value="alert">Pilny / alert</option>
            <option value="official">Oficjalny</option>
            <option value="info">Informacyjny</option>
            <option value="local">Lokalny komunikat</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function SponsoredEditor({
  sponsored,
  onChange,
}: {
  sponsored: ArticleSponsoredDraft;
  onChange: (next: ArticleSponsoredDraft) => void;
}) {
  const updateSponsored = (patch: Partial<ArticleSponsoredDraft>) => onChange({ ...sponsored, ...patch });

  return (
    <div className="rounded-[28px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.98))] p-4 shadow-sm">
      <div className="border-b border-border pb-4">
        <div className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
          TRYB SPONSOROWANY
        </div>
        <h3 className="mt-2 text-xl font-black text-foreground">Material partnerski</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Konfiguracja brandingu partnera, disclaimera, CTA i boxu sponsora dla branded content.
        </p>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-background p-4">
          <Label className="mb-1.5 block text-xs">Etykieta sponsorowana</Label>
          <Input value={sponsored.sponsorLabel ?? ""} onChange={(e) => updateSponsored({ sponsorLabel: e.target.value })} className="h-9 text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">Nazwa partnera</Label>
          <Input value={sponsored.partnerName ?? ""} onChange={(e) => updateSponsored({ partnerName: e.target.value })} className="h-9 text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">Logo partnera</Label>
          <Input value={sponsored.partnerLogo ?? ""} onChange={(e) => updateSponsored({ partnerLogo: e.target.value })} className="h-9 text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">Link partnera</Label>
          <Input value={sponsored.partnerUrl ?? ""} onChange={(e) => updateSponsored({ partnerUrl: e.target.value })} className="h-9 text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">Opis partnera</Label>
          <Textarea value={sponsored.partnerDescription ?? ""} onChange={(e) => updateSponsored({ partnerDescription: e.target.value })} className="min-h-[110px] resize-none text-sm" />
        </div>

        <div className="rounded-2xl border border-border bg-background p-4">
          <Label className="mb-1.5 block text-xs">CTA partnera</Label>
          <Input value={sponsored.partnerCtaLabel ?? ""} onChange={(e) => updateSponsored({ partnerCtaLabel: e.target.value })} className="h-9 text-sm" placeholder="Etykieta przycisku" />
          <Label className="mb-1.5 mt-4 block text-xs">Link CTA</Label>
          <Input value={sponsored.partnerCtaUrl ?? ""} onChange={(e) => updateSponsored({ partnerCtaUrl: e.target.value })} className="h-9 text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">Tytul boxu sponsora</Label>
          <Input value={sponsored.sponsorBoxTitle ?? ""} onChange={(e) => updateSponsored({ sponsorBoxTitle: e.target.value })} className="h-9 text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">Disclaimer / wspolpraca</Label>
          <Textarea value={sponsored.sponsorDisclaimer ?? ""} onChange={(e) => updateSponsored({ sponsorDisclaimer: e.target.value })} className="min-h-[90px] resize-none text-sm" />
          <Label className="mb-1.5 mt-4 block text-xs">Sekcja kontakt / oferta</Label>
          <Textarea value={sponsored.contactOffer ?? ""} onChange={(e) => updateSponsored({ contactOffer: e.target.value })} className="min-h-[90px] resize-none text-sm" />
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div>
              <Label className="mb-1.5 block text-xs">Umiejscowienie sekcji sponsora</Label>
              <select value={sponsored.sectionPlacement} onChange={(e) => updateSponsored({ sectionPlacement: e.target.value as ArticleSponsoredDraft["sectionPlacement"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="start">Na poczatku</option>
                <option value="end">Na koncu</option>
              </select>
            </div>
            <div>
              <Label className="mb-1.5 block text-xs">Styl materialu</Label>
              <select value={sponsored.styleVariant} onChange={(e) => updateSponsored({ styleVariant: e.target.value as ArticleSponsoredDraft["styleVariant"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="classic">Partnerski klasyczny</option>
                <option value="premium">Premium branded</option>
                <option value="lifestyle">Lifestyle sponsorowany</option>
                <option value="business">Biznes sponsorowany</option>
                <option value="magazine">Magazynowy branded</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ArticleEditor({ article, onSave, onCancel }: ArticleEditorProps) {
  const createArticle = useMutation(api.articles.create);
  const updateArticle = useMutation(api.articles.update);
  const addUpdate = useMutation(api.articles.addUpdate);
  const updateArticleUpdate = useMutation(api.articles.updateArticleUpdate);
  const removeUpdate = useMutation(api.articles.removeUpdate);
  const clearInterviewBlocks = useMutation((api as any).articles.clearInterviewBlocks);
  const addInterviewBlocksBatch = useMutation((api as any).articles.addInterviewBlocksBatch);
  const generateUploadUrl = useMutation(api.articles.generateUploadUrl);
  const getFileUrl = useMutation(api.articles.getFileUrl);
  const createR2UploadUrl = useAction((api as any).media.createUploadUrl);
  const saveMediaAsset = useMutation((api as any).mediaLibrary.saveAsset);

  const updates = useQuery(api.articles.getUpdates, article?._id ? { articleId: article._id } : "skip");
  const currentUser = useQuery(api.users.currentUser);
  const dbCategories = useQuery(api.settings.getCategories);
  const sportTeams = useQuery(api.sportTeams.list) as any[] | undefined;
  const sportPlayers = useQuery(api.sportPlayers.list) as any[] | undefined;
  const politiciansDirectory = useQuery(api.politicians.list) as any[] | undefined;
  const investmentsDirectory = useQuery(api.investments.list) as any[] | undefined;
  const politicsEntities = useQuery(api.categoryEntities.byCategory, { categoryKey: "polityka" }) as any[] | undefined;
  const sportEntities = useQuery(api.categoryEntities.byCategory, { categoryKey: "sport" }) as any[] | undefined;
  const investmentEntities = useQuery(api.categoryEntities.byCategory, { categoryKey: "inwestycje" }) as any[] | undefined;
  const actionsEntities = useQuery(api.categoryEntities.byCategory, { categoryKey: "nasze_dzialania" }) as any[] | undefined;
  const mediaConfig = useQuery(api.settings.getMediaConfig, {}) as any;

  const [form, setForm] = useState<ArticleType>({
    title: article?.title ?? "",
    excerpt: article?.excerpt ?? "",
    content: article?.content ?? "",
    category: article?.category ?? "miasto",
    imageUrl: article?.imageUrl ?? "",
    imageAuthor: (article as any)?.imageAuthor ?? "",
    author: article?.author ?? "",
    coauthor: article?.coauthor ?? "",
    coauthor2: article?.coauthor2 ?? "",
    coauthor3: article?.coauthor3 ?? "",
    corrector: article?.corrector ?? "",
    publisher: article?.publisher ?? "",
    publishedAt: article?.publishedAt ?? Date.now(),
    updatedAt: article?.updatedAt,
    featured: article?.featured ?? false,
    isPatronage: article?.isPatronage ?? false,
    tags: article?.tags ?? [],
    hideInReels: article?.hideInReels ?? false,
    skipHomepage: article?.skipHomepage ?? false,
    personName: article?.personName ?? "",
    bydgoszczanie: (article as any)?.bydgoszczanie ?? {
      ...createDefaultBydgoszczanie(),
      displayName: article?.personName ?? "",
    },
    sport: (article as any)?.sport ?? createDefaultSport(),
    politics: (article as any)?.politics ?? createDefaultPolitics(),
    investment: (article as any)?.investment ?? createDefaultInvestment(),
    ourActions: (article as any)?.ourActions ?? createDefaultOurActions(),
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
    graphicsLayout: article?.graphicsLayout ?? "default",
    categoryLayout: article?.categoryLayout ?? "default",
    authorFooterStyle: article?.authorFooterStyle ?? "graphic",
    articleElements: article?.articleElements ?? DEFAULT_ARTICLE_ELEMENTS,
    poll: article?.poll ?? createDefaultPoll(),
    quiz: article?.quiz ?? createDefaultQuiz(),
    interview: article?.interview ?? createDefaultInterview(),
    analysis: article?.analysis ?? createDefaultAnalysis(),
    report: article?.report ?? createDefaultReport(),
    opinion: article?.opinion ?? createDefaultOpinion(),
    dialog: article?.dialog ?? createDefaultDialog(),
    announcement: article?.announcement ?? createDefaultAnnouncement(),
    sponsored: article?.sponsored ?? createDefaultSponsored(),
  });

  const [tagInput, setTagInput] = useState("");
  const [showCoauthor, setShowCoauthor] = useState(!!(article?.coauthor && article.coauthor.trim()));
  const [showCoauthor2, setShowCoauthor2] = useState(!!(article?.coauthor2 && article.coauthor2.trim()));
  const [showCoauthor3, setShowCoauthor3] = useState(!!(article?.coauthor3 && article.coauthor3.trim()));
  const [showCorrector, setShowCorrector] = useState(!!(article?.corrector && article.corrector.trim()));
  const [showPublisher, setShowPublisher] = useState(!!(article?.publisher && article.publisher.trim()));
  const [saving, setSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isPortraitUploading, setIsPortraitUploading] = useState(false);
  const [isGalleryUploading, setIsGalleryUploading] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [isPortraitMediaPickerOpen, setIsPortraitMediaPickerOpen] = useState(false);
  const [isGalleryMediaPickerOpen, setIsGalleryMediaPickerOpen] = useState(false);
  const [rightTab, setRightTab] = useState("basic");
  const [bottomTab, setBottomTab] = useState("settings");
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [publicationUpdates, setPublicationUpdates] = useState<PublicationUpdateDraft[]>([]);
  const [editorMode, setEditorMode] = useState<"visual" | "html">("visual");
  const [htmlContent, setHtmlContent] = useState(article?.content ?? "");
  const [slugCopied, setSlugCopied] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(!!article?.slug);
  const [blocksDropdownOpen, setBlocksDropdownOpen] = useState(false);
  const bottomPanelRef = useRef<HTMLElement | null>(null);
  const publicationUpdatesRef = useRef<HTMLDivElement | null>(null);
  const [showUpdateDateField, setShowUpdateDateField] = useState(!!article?.updatedAt);

  const set = (key: keyof ArticleType, value: any) => setForm(f => ({ ...f, [key]: value }));
  const updateBydgoszczanie = (patch: Partial<ArticleBydgoszczanieDraft>) =>
    setForm((current) => ({
      ...current,
      bydgoszczanie: {
        ...(current.bydgoszczanie ?? createDefaultBydgoszczanie()),
        ...patch,
      },
    }));
  const updateSport = (patch: Partial<ArticleSportDraft>) =>
    setForm((current) => ({
      ...current,
      sport: {
        ...(current.sport ?? createDefaultSport()),
        ...patch,
      },
    }));
  const updatePolitics = (patch: Partial<ArticlePoliticsDraft>) =>
    setForm((current) => ({
      ...current,
      politics: {
        ...(current.politics ?? createDefaultPolitics()),
        ...patch,
      },
    }));
  const updateInvestment = (patch: Partial<ArticleInvestmentDraft>) =>
    setForm((current) => ({
      ...current,
      investment: {
        ...(current.investment ?? createDefaultInvestment()),
        ...patch,
      },
    }));
  const updateOurActions = (patch: Partial<ArticleOurActionsDraft>) =>
    setForm((current) => ({
      ...current,
      ourActions: {
        ...(current.ourActions ?? createDefaultOurActions()),
        ...patch,
      },
    }));

  const categoryOptions = useMemo(() => {
    const activeCategories = dbCategories?.filter((category) => category.isActive !== false) ?? [];
    const staticMap = new Map(CATEGORIES.map((category) => [category.value, category]));
    const mapped = activeCategories
      .map((category) => {
        const fallback = staticMap.get(category.key);
        if (!fallback) return null;
        return {
          ...fallback,
          label: category.label || fallback.label,
        };
      })
      .filter(Boolean) as typeof CATEGORIES;

    if (mapped.length === 0) {
      return CATEGORIES;
    }

    if (!mapped.some((category) => category.value === form.category)) {
      const current = staticMap.get(form.category);
      if (current) {
        mapped.push(current);
      }
    }

    return mapped;
  }, [dbCategories, form.category]);

  const sportEntityOptions = useMemo(() => ({
    leagues: (sportEntities ?? []).filter((entity) => entity.entityType === "sport_league").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    seasons: (sportEntities ?? []).filter((entity) => entity.entityType === "sport_season").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    tables: (sportEntities ?? []).filter((entity) => entity.entityType === "sport_table").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    events: (sportEntities ?? []).filter((entity) => entity.entityType === "sport_event").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
  }), [sportEntities]);

  const politicsEntityOptions = useMemo(() => ({
    groups: (politicsEntities ?? []).filter((entity) => entity.entityType === "political_group").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    positions: (politicsEntities ?? []).filter((entity) => entity.entityType === "political_position").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    materialTypes: (politicsEntities ?? []).filter((entity) => entity.entityType === "political_material_type").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    events: (politicsEntities ?? []).filter((entity) => entity.entityType === "political_event").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
  }), [politicsEntities]);

  const investmentEntityOptions = useMemo(() => ({
    investments: (investmentsDirectory ?? []).map((inv: any) => ({ id: inv._id, label: inv.projectName, description: [inv.projectStatus, inv.location].filter(Boolean).join(" • ") })),
    contractors: (investmentEntities ?? []).filter((entity) => entity.entityType === "investment_contractor").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    locations: (investmentEntities ?? []).filter((entity) => entity.entityType === "investment_location").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    statuses: (investmentEntities ?? []).filter((entity) => entity.entityType === "investment_status").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    phases: (investmentEntities ?? []).filter((entity) => entity.entityType === "investment_phase").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    types: (investmentEntities ?? []).filter((entity) => entity.entityType === "investment_type").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
  }), [investmentEntities, investmentsDirectory]);

  const actionEntityOptions = useMemo(() => ({
    partners: (actionsEntities ?? []).filter((entity) => entity.entityType === "action_partner").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    projects: (actionsEntities ?? []).filter((entity) => entity.entityType === "action_project").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    campaigns: (actionsEntities ?? []).filter((entity) => entity.entityType === "action_campaign").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    actionTypes: (actionsEntities ?? []).filter((entity) => entity.entityType === "action_type").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
    results: (actionsEntities ?? []).filter((entity) => entity.entityType === "action_result").map((entity) => ({ id: entity._id, label: entity.name, description: entity.description })),
  }), [actionsEntities]);

  const sportTeamOptions = useMemo(
    () => (sportTeams ?? []).map((team) => ({ id: team._id, label: team.name, description: [team.sportType, team.league].filter(Boolean).join(" • ") })),
    [sportTeams],
  );
  const sportPlayerOptions = useMemo(
    () => (sportPlayers ?? []).map((player) => ({ id: player._id, label: player.fullName, description: [player.teamName, player.position].filter(Boolean).join(" • ") })),
    [sportPlayers],
  );
  const politicianOptions = useMemo(
    () => (politiciansDirectory ?? []).map((politician) => ({ id: politician._id, label: politician.fullName, description: [politician.party, politician.position].filter(Boolean).join(" • ") })),
    [politiciansDirectory],
  );

  // Auto-generate slug from title
  useEffect(() => {
    if (!slugManuallyEdited && form.title) {
      set("slug", generateSlug(form.title));
    }
  }, [form.title, slugManuallyEdited]);

  useEffect(() => {
    if (form.category !== "bydgoszczanie") return;
    const displayName = form.bydgoszczanie?.displayName?.trim() ?? "";
    if (displayName === (form.personName ?? "").trim()) return;
    set("personName", displayName);
  }, [form.category, form.bydgoszczanie?.displayName]);

  // Auto-assign logged-in user as author for new articles
  useEffect(() => {
    if (!article && currentUser?.name && !form.author) {
      set("author", currentUser.name);
    }
  }, [currentUser, article]);

  useEffect(() => {
    if (updates) {
      setPublicationUpdates(
        [...updates]
          .sort((a, b) => a.publishedAt - b.publishedAt)
          .map((update) => ({
            id: update._id,
            content: update.content,
            publishedAt: update.publishedAt,
          }))
      );
    }
  }, [updates]);

  useEffect(() => {
    const plainContent = form.content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    const autoDescription = (form.excerpt.trim() || plainContent).slice(0, 160);
    setForm((current) => {
      const nextSeoTitle = current.title;
      const nextSeoDescription = autoDescription;
      if (current.seoTitle === nextSeoTitle && current.seoDescription === nextSeoDescription) {
        return current;
      }
      return {
        ...current,
        seoTitle: nextSeoTitle,
        seoDescription: nextSeoDescription,
      };
    });
  }, [form.title, form.excerpt, form.content]);

  useEffect(() => {
    if (form.articleType === "quiz") {
      setForm((current) => {
        if (current.quiz?.enabled && current.quiz.title) return current;
        return {
          ...current,
          quiz: {
            ...(current.quiz ?? createDefaultQuiz()),
            enabled: true,
            title: current.quiz?.title || current.title,
            description: current.quiz?.description || current.excerpt,
          },
        };
      });
    }
  }, [form.articleType, form.title, form.excerpt]);

  useEffect(() => {
    if (form.articleType === "interview") {
      setForm((current) => {
        if (current.interview?.enabled) return current;
        return {
          ...current,
          interview: {
            ...(current.interview ?? createDefaultInterview()),
            enabled: true,
          },
        };
      });
    }
  }, [form.articleType]);

  useEffect(() => {
    if (form.articleType === "analysis") {
      setForm((current) => {
        if (current.analysis?.enabled) return current;
        return {
          ...current,
          analysis: {
            ...(current.analysis ?? createDefaultAnalysis()),
            enabled: true,
          },
        };
      });
    }
  }, [form.articleType]);

  useEffect(() => {
    if (form.articleType === "report") {
      setForm((current) => {
        if (current.report?.enabled) return current;
        return {
          ...current,
          report: {
            ...(current.report ?? createDefaultReport()),
            enabled: true,
          },
        };
      });
    }
  }, [form.articleType]);

  useEffect(() => {
    if (form.articleType === "opinion") {
      setForm((current) => {
        if (current.opinion?.enabled) return current;
        return {
          ...current,
          opinion: {
            ...(current.opinion ?? createDefaultOpinion()),
            enabled: true,
          },
        };
      });
    }
  }, [form.articleType]);

  useEffect(() => {
    if (form.articleType === "dialog") {
      setForm((current) => {
        if (current.dialog?.enabled) return current;
        return {
          ...current,
          dialog: {
            ...(current.dialog ?? createDefaultDialog()),
            enabled: true,
          },
        };
      });
    }
  }, [form.articleType]);

  useEffect(() => {
    if (form.articleType === "press_release") {
      setForm((current) => {
        if (current.announcement?.enabled) return current;
        return {
          ...current,
          announcement: {
            ...(current.announcement ?? createDefaultAnnouncement()),
            enabled: true,
          },
        };
      });
    }
  }, [form.articleType]);

  useEffect(() => {
    if (form.articleType === "sponsored") {
      setForm((current) => {
        if (current.sponsored?.enabled) return current;
        return {
          ...current,
          sponsored: {
            ...(current.sponsored ?? createDefaultSponsored()),
            enabled: true,
          },
        };
      });
    }
  }, [form.articleType]);

  useEffect(() => {
    if (form.publishedAt > Date.now()) {
      if (form.status !== "published" && form.status !== "scheduled") {
        set("status", "scheduled");
      }
      return;
    }

    if (form.status === "scheduled") {
      set("status", article?.status === "published" ? "published" : "draft");
    }
  }, [form.publishedAt]);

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

  const bydgoszczanieAboutEditor = useEditor({
    extensions: [
      StarterKit,
      UnderlineExtension,
      LinkExtension.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Opisz bohatera: kim jest, czym sie zajmuje, skad pochodzi, co go wyroznia..." }),
    ],
    content: form.bydgoszczanie?.aboutHero ?? "",
    onUpdate: ({ editor }) => updateBydgoszczanie({ aboutHero: editor.getHTML() }),
  });

  const bydgoszczanieStoryEditor = useEditor({
    extensions: [
      StarterKit,
      UnderlineExtension,
      LinkExtension.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Dodaj ciekawostki, osiagniecia, biografie lub inna dodatkowa sekcje..." }),
    ],
    content: form.bydgoszczanie?.storyDescription ?? "",
    onUpdate: ({ editor }) => updateBydgoszczanie({ storyDescription: editor.getHTML() }),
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

  useEffect(() => {
    const nextContent = form.bydgoszczanie?.aboutHero ?? "";
    if (bydgoszczanieAboutEditor && bydgoszczanieAboutEditor.getHTML() !== nextContent) {
      bydgoszczanieAboutEditor.commands.setContent(nextContent || "<p></p>");
    }
  }, [bydgoszczanieAboutEditor, form.bydgoszczanie?.aboutHero]);

  useEffect(() => {
    const nextContent = form.bydgoszczanie?.storyDescription ?? "";
    if (bydgoszczanieStoryEditor && bydgoszczanieStoryEditor.getHTML() !== nextContent) {
      bydgoszczanieStoryEditor.commands.setContent(nextContent || "<p></p>");
    }
  }, [bydgoszczanieStoryEditor, form.bydgoszczanie?.storyDescription]);

  const wordCount = form.content.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));
  const isQuizArticle = form.articleType === "quiz";
  const isInterviewArticle = form.articleType === "interview";
  const isAnalysisArticle = form.articleType === "analysis";
  const isReportArticle = form.articleType === "report";
  const isOpinionArticle = form.articleType === "opinion";
  const isDialogArticle = form.articleType === "dialog";
  const isAnnouncementArticle = form.articleType === "press_release";
  const isSponsoredArticle = form.articleType === "sponsored";
  const isBydgoszczanieCategory = form.category === "bydgoszczanie";
  const isSportCategory = form.category === "sport";
  const isPoliticsCategory = form.category === "polityka";
  const isInvestmentCategory = form.category === "inwestycje";
  const isOurActionsCategory = form.category === "nasze_dzialania";
  const now = Date.now();
  const isFuturePublication = form.publishedAt > now;
  const activeLabelsCount = [
    form.labelUrgent,
    form.labelImportant,
    form.labelOurNews,
    form.labelMustKnow,
    form.labelAuthorArticle,
    form.label18Plus,
  ].filter(Boolean).length;

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (tag && !form.tags?.includes(tag)) set("tags", [...(form.tags ?? []), tag]);
    setTagInput("");
  };
  const removeTag = (tag: string) => set("tags", form.tags?.filter(t => t !== tag) ?? []);
  const addPublicationUpdateDraft = () => {
    set("showUpdates", true);
    setPublicationUpdates((items) => [
      ...items,
      {
        content: "",
        publishedAt: Date.now(),
      },
    ]);
    requestAnimationFrame(() => {
      publicationUpdatesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };
  const togglePublicationUpdates = () => {
    const nextValue = !form.showUpdates;
    set("showUpdates", nextValue);
    if (nextValue && publicationUpdates.length === 0) {
      setPublicationUpdates([{ content: "", publishedAt: Date.now() }]);
    }
    if (nextValue) {
      requestAnimationFrame(() => {
        publicationUpdatesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  };
  const updatePublicationUpdateDraft = (index: number, patch: Partial<PublicationUpdateDraft>) => {
    setPublicationUpdates((items) => items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  };
  const removePublicationUpdateDraft = async (index: number) => {
    const target = publicationUpdates[index];
    if (target?.id) {
      await removeUpdate({ id: target.id });
      return;
    }
    setPublicationUpdates((items) => items.filter((_, itemIndex) => itemIndex !== index));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const upload = await uploadMediaAsset({
        file,
        kind: "article",
        mediaConfig,
        createR2Upload: createR2UploadUrl,
        fallbackGenerateUploadUrl: generateUploadUrl,
        fallbackGetFileUrl: getFileUrl,
      });
      await saveMediaAsset({
        name: upload.file.name,
        originalFileName: file.name,
        url: upload.url,
        storageProvider: upload.storageProvider,
        mediaType: "image",
        sourceKind: "article",
        folder: form.category ? `Artykuly / ${form.category}` : "Artykuly / glowny",
        mimeType: upload.file.type,
        size: upload.file.size,
        width: upload.width,
        height: upload.height,
      });
      if (upload.url) set("imageUrl", upload.url);
      if (upload.storageProvider === "r2") {
        toast.success("Zdjecie przeslane do Cloudflare R2");
      } else {
        toast.warning("R2 nie odpowiedzialo. Uzyto zapasowego storage Convex.");
      }
    } catch (error: any) {
      toast.error(error?.message || "Błąd przesyłania zdjęcia");
    } finally {
      e.target.value = "";
      setIsUploading(false);
    }
  };

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsPortraitUploading(true);
    try {
      const upload = await uploadMediaAsset({
        file,
        kind: "article",
        mediaConfig,
        createR2Upload: createR2UploadUrl,
        fallbackGenerateUploadUrl: generateUploadUrl,
        fallbackGetFileUrl: getFileUrl,
      });
      await saveMediaAsset({
        name: upload.file.name,
        originalFileName: file.name,
        url: upload.url,
        storageProvider: upload.storageProvider,
        mediaType: "image",
        sourceKind: "article",
        folder: "Artykuly / Bydgoszczanie / portrety",
        mimeType: upload.file.type,
        size: upload.file.size,
        width: upload.width,
        height: upload.height,
      });
      if (upload.url) updateBydgoszczanie({ portraitUrl: upload.url });
      if (upload.storageProvider === "r2") {
        toast.success("Portret bohatera przeslany do Cloudflare R2");
      } else {
        toast.warning("R2 nie odpowiedzialo. Uzyto zapasowego storage Convex.");
      }
    } catch (error: any) {
      toast.error(error?.message || "Blad przesylania portretu");
    } finally {
      e.target.value = "";
      setIsPortraitUploading(false);
    }
  };

  const handleBydgoszczanieGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setIsGalleryUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const upload = await uploadMediaAsset({
          file,
          kind: "article",
          mediaConfig,
          createR2Upload: createR2UploadUrl,
          fallbackGenerateUploadUrl: generateUploadUrl,
          fallbackGetFileUrl: getFileUrl,
        });
        await saveMediaAsset({
          name: upload.file.name,
          originalFileName: file.name,
          url: upload.url,
          storageProvider: upload.storageProvider,
          mediaType: "image",
          sourceKind: "article",
          folder: "Artykuly / Bydgoszczanie / galeria",
          mimeType: upload.file.type,
          size: upload.file.size,
          width: upload.width,
          height: upload.height,
        });
        if (upload.url) uploadedUrls.push(upload.url);
      }
      if (uploadedUrls.length) {
        updateBydgoszczanie({
          gallery: [...(form.bydgoszczanie?.gallery ?? []), ...uploadedUrls],
        });
        toast.success(uploadedUrls.length === 1 ? "Zdjecie dodane do galerii" : `Dodano ${uploadedUrls.length} zdjec do galerii`);
      }
    } catch (error: any) {
      toast.error(error?.message || "Blad przesylania galerii");
    } finally {
      e.target.value = "";
      setIsGalleryUploading(false);
    }
  };

  const handleSave = async (statusOverride?: string) => {
    const normalizedInterviewDraft = isInterviewArticle ? normalizeInterviewDraft(form.interview) : undefined;
    if (!form.title.trim()) { toast.error("Tytuł jest wymagany"); return; }
    if (!form.excerpt.trim()) { toast.error("Lead jest wymagany"); return; }
    if (!isQuizArticle && !isInterviewArticle && !isAnalysisArticle && !isReportArticle && !isOpinionArticle && !isDialogArticle && !isAnnouncementArticle && !isSponsoredArticle && (!form.content.trim() || form.content === "<p></p>")) { toast.error("Treść jest wymagana"); return; }
    if (!form.author.trim()) { toast.error("Autor jest wymagany"); return; }
    if (isBydgoszczanieCategory && !form.bydgoszczanie?.displayName?.trim()) { toast.error("W kategorii Bydgoszczanie podaj imie i nazwisko lub pseudonim"); return; }
    if (isSportCategory && !form.sport?.sportType) { toast.error("W artykule sportowym wybierz dyscyplinę"); return; }
    if (isInvestmentCategory && !form.investment?.projectName?.trim()) { toast.error("W inwestycjach podaj nazwę projektu"); return; }
    if (isQuizArticle) {
      if (!form.quiz?.title.trim()) { toast.error("Tytuł quizu jest wymagany"); return; }
      if (!form.quiz?.questions.length) { toast.error("Quiz musi mieć przynajmniej jedno pytanie"); return; }
      if (form.quiz.questions.some((question) => !question.question.trim() || question.answers.length < 2)) {
        toast.error("Każde pytanie quizu musi mieć treść i minimum 2 odpowiedzi");
        return;
      }
    }
    if (isInterviewArticle) {
      if (!normalizedInterviewDraft?.participants.length) { toast.error("Wywiad musi mieć przynajmniej jednego rozmowce"); return; }
      if (!normalizedInterviewDraft?.blocks.length) { toast.error("Wywiad musi miec przynajmniej jeden blok rozmowy"); return; }
    }
    if (isAnalysisArticle) {
      if (!form.analysis?.thesis?.trim() && !form.analysis?.mainQuestion?.trim()) {
        toast.error("Analiza musi mieć tezę albo główne pytanie");
        return;
      }
      if (!form.analysis?.arguments.some((item) => item.trim()) && !form.analysis?.blocks.some((block) => block.content.trim())) {
        toast.error("Analiza musi zawierać przynajmniej jeden argument lub blok analityczny");
        return;
      }
    }
    if (isReportArticle) {
      if (!form.report?.intro?.trim()) { toast.error("Reportaz musi miec intro"); return; }
      if (!form.report?.blocks.some((block) => block.content.trim())) {
        toast.error("Reportaz musi miec przynajmniej jedna scene lub blok reportazowy");
        return;
      }
    }
    if (isOpinionArticle) {
      if (!form.opinion?.thesis?.trim()) { toast.error("Opinia musi miec teze autora"); return; }
      if (!form.opinion?.arguments.some((item) => item.trim()) && !form.opinion?.blocks.some((block) => block.content.trim())) {
        toast.error("Opinia musi miec przynajmniej jeden argument lub blok");
        return;
      }
    }
    if (isDialogArticle) {
      if (!form.dialog?.participants.length || !form.dialog.blocks.some((block) => block.content.trim())) {
        toast.error("Dialog musi miec uczestnikow i przynajmniej jedna wypowiedz");
        return;
      }
    }
    if (isAnnouncementArticle) {
      if (!form.announcement?.institution?.trim()) { toast.error("Komunikat musi miec instytucje lub zrodlo"); return; }
    }
    if (isSponsoredArticle) {
      if (!form.sponsored?.partnerName?.trim()) { toast.error("Material sponsorowany musi miec nazwe partnera"); return; }
    }
    setSaving(true);
    try {
      const queuedUpdates = publicationUpdates.filter((item) => item.content.trim());
      const finalStatus = (statusOverride ?? form.status ?? "draft") as any;
      const normalizedQuiz = isQuizArticle && form.quiz && (form.quiz.enabled || form.quiz.title.trim())
        ? {
            ...form.quiz,
            enabled: true,
            status: finalStatus === "published" || finalStatus === "scheduled"
              ? "active"
              : form.quiz.status,
          }
        : undefined;
      const normalizedInterview = isInterviewArticle && normalizedInterviewDraft && (normalizedInterviewDraft.enabled || normalizedInterviewDraft.blocks.length > 0)
        ? {
            ...normalizedInterviewDraft,
            blocks: [],
            enabled: true,
            status: finalStatus === "published" || finalStatus === "scheduled"
              ? "active"
              : normalizedInterviewDraft.status,
          }
        : undefined;
      const normalizedBydgoszczanie = isBydgoszczanieCategory && form.bydgoszczanie && (
        form.bydgoszczanie.displayName?.trim()
        || form.bydgoszczanie.aboutHero?.trim()
        || form.bydgoszczanie.portraitUrl?.trim()
        || form.bydgoszczanie.storyTitle?.trim()
        || form.bydgoszczanie.storyDescription?.trim()
        || form.bydgoszczanie.gallery?.length
      ) ? {
        displayName: form.bydgoszczanie.displayName?.trim() || undefined,
        aboutHero: form.bydgoszczanie.aboutHero?.trim() || undefined,
        portraitUrl: form.bydgoszczanie.portraitUrl?.trim() || undefined,
        storyTitle: form.bydgoszczanie.storyTitle?.trim() || undefined,
        storyDescription: form.bydgoszczanie.storyDescription?.trim() || undefined,
        gallery: form.bydgoszczanie.gallery?.filter((item) => item.trim()) || undefined,
      } : undefined;
      const normalizedSport = isSportCategory && form.sport ? {
        ...form.sport,
        teamIds: form.sport.teamIds?.filter(Boolean) || undefined,
        playerIds: form.sport.playerIds?.filter(Boolean) || undefined,
        leagueId: form.sport.leagueId || undefined,
        seasonId: form.sport.seasonId || undefined,
        tableId: form.sport.tableId || undefined,
        eventId: form.sport.eventId || undefined,
        matchDate: form.sport.matchDate?.trim() || undefined,
        matchLocation: form.sport.matchLocation?.trim() || undefined,
        league: form.sport.league?.trim() || undefined,
        round: form.sport.round?.trim() || undefined,
        leagueTableUrl: form.sport.leagueTableUrl?.trim() || undefined,
        homeScore: form.sport.homeScore?.trim() || undefined,
        awayScore: form.sport.awayScore?.trim() || undefined,
        scorers: form.sport.scorers?.filter(Boolean).length ? form.sport.scorers.filter(Boolean) : undefined,
        yellowCards: form.sport.yellowCards?.filter(Boolean).length ? form.sport.yellowCards.filter(Boolean) : undefined,
        redCards: form.sport.redCards?.filter(Boolean).length ? form.sport.redCards.filter(Boolean) : undefined,
        matchHighlights: form.sport.matchHighlights?.filter(Boolean).length ? form.sport.matchHighlights.filter(Boolean) : undefined,
        homeLineup: form.sport.homeLineup?.filter((p) => p.name?.trim()).length ? form.sport.homeLineup.filter((p) => p.name?.trim()) : undefined,
        awayLineup: form.sport.awayLineup?.filter((p) => p.name?.trim()).length ? form.sport.awayLineup.filter((p) => p.name?.trim()) : undefined,
        matchStats: form.sport.matchStats?.filter((s) => s.label?.trim()).length ? form.sport.matchStats.filter((s) => s.label?.trim()) : undefined,
      } : undefined;
      const normalizedPoliticalTimeline = [
        ...politicsEntityOptions.events
          .filter((item) => (form.politics?.eventIds ?? []).includes(item.id))
          .map((item) => ({ id: item.id, date: new Date().toISOString(), title: item.label, description: item.description ?? "", type: "inne" as const })),
        ...(form.politics?.timeline?.filter((item) => item.title?.trim()).map((item) => ({ ...item, description: item.description ?? "", type: item.type ?? "inne" })) ?? []),
      ];
      const normalizedPoliticalParties = politicsEntityOptions.groups
        .filter((item) => (form.politics?.groupIds ?? []).includes(item.id))
        .map((item) => item.label)
        .filter(Boolean);
      const normalizedRelatedPoliticians = (politiciansDirectory ?? [])
        .filter((item) => (form.politics?.politicianIds ?? []).includes(item._id))
        .map((item) => ({
          id: item._id,
          fullName: item.fullName,
          firstName: item.firstName,
          lastName: item.lastName,
          photo: item.photo,
          party: item.party,
          position: item.position,
          bio: item.bio,
          facebookUrl: item.facebookUrl,
          twitterUrl: item.twitterUrl,
          websiteUrl: item.websiteUrl,
        }));
      const normalizedActionPartners = actionEntityOptions.partners
        .filter((item) => (form.ourActions?.partnerIds ?? []).includes(item.id))
        .map((item) => ({ id: item.id, name: item.label, url: undefined, logo: undefined }));
      const normalizedPolitics = isPoliticsCategory && form.politics ? {
        ...form.politics,
        politicianIds: form.politics.politicianIds?.filter(Boolean) || undefined,
        groupIds: form.politics.groupIds?.filter(Boolean) || undefined,
        positionIds: form.politics.positionIds?.filter(Boolean) || undefined,
        materialTypeId: form.politics.materialTypeId?.trim() || undefined,
        eventIds: form.politics.eventIds?.filter(Boolean) || undefined,
        politicalContext: form.politics.politicalContext?.trim() || undefined,
        parties: normalizedPoliticalParties.length ? normalizedPoliticalParties : undefined,
        topic: form.politics.topic?.trim() || undefined,
        timeline: normalizedPoliticalTimeline.length ? normalizedPoliticalTimeline : undefined,
        relatedLegislation: form.politics.relatedLegislation?.trim() || undefined,
        politicians: normalizedRelatedPoliticians.length ? normalizedRelatedPoliticians : undefined,
        mainPoliticianId: form.politics.mainPoliticianId?.trim() || undefined,
        party: form.politics.party?.trim() || undefined,
      } : undefined;
      const normalizedInvestment = isInvestmentCategory && form.investment ? {
        ...form.investment,
        investmentIds: form.investment.investmentIds?.filter(Boolean) || undefined,
        contractorIds: form.investment.contractorIds?.filter(Boolean) || undefined,
        locationIds: form.investment.locationIds?.filter(Boolean) || undefined,
        statusIds: form.investment.statusIds?.filter(Boolean) || undefined,
        phaseIds: form.investment.phaseIds?.filter(Boolean) || undefined,
        typeIds: form.investment.typeIds?.filter(Boolean) || undefined,
        projectName: form.investment.projectName.trim(),
        location: form.investment.location?.trim() || undefined,
        startDate: form.investment.startDate?.trim() || undefined,
        endDate: form.investment.endDate?.trim() || undefined,
        estimatedEndDate: form.investment.estimatedEndDate?.trim() || undefined,
        budget: form.investment.budget?.trim() || undefined,
        contractor: form.investment.contractor?.trim() || undefined,
        investor: form.investment.investor?.trim() || undefined,
        mapUrl: form.investment.mapUrl?.trim() || undefined,
        impactDescription: form.investment.impactDescription?.trim() || undefined,
        timeline: form.investment.timeline?.filter((item) => item.title?.trim()) || undefined,
        beforeImages: form.investment.beforeImages?.filter(Boolean) || undefined,
        afterImages: form.investment.afterImages?.filter(Boolean) || undefined,
        district: form.investment.district?.trim() || undefined,
        linkedInvestmentId: form.investment.linkedInvestmentId?.trim() || undefined,
      } : undefined;
      const normalizedOurActions = isOurActionsCategory && form.ourActions ? {
        ...form.ourActions,
        partnerIds: form.ourActions.partnerIds?.filter(Boolean) || undefined,
        projectIds: form.ourActions.projectIds?.filter(Boolean) || undefined,
        campaignIds: form.ourActions.campaignIds?.filter(Boolean) || undefined,
        actionTypeId: form.ourActions.actionTypeId?.trim() || undefined,
        resultIds: form.ourActions.resultIds?.filter(Boolean) || undefined,
        startDate: form.ourActions.startDate?.trim() || undefined,
        endDate: form.ourActions.endDate?.trim() || undefined,
        results: form.ourActions.results?.trim() || undefined,
        participants: form.ourActions.participants?.trim() || undefined,
        impact: form.ourActions.impact?.trim() || undefined,
        ctaLabel: form.ourActions.ctaLabel?.trim() || undefined,
        ctaUrl: form.ourActions.ctaUrl?.trim() || undefined,
        videoUrl: form.ourActions.videoUrl?.trim() || undefined,
        partners: normalizedActionPartners.length ? normalizedActionPartners : undefined,
        milestones: form.ourActions.milestones?.filter((item) => item.title?.trim()) || undefined,
        gallery: form.ourActions.gallery?.filter(Boolean) || undefined,
      } : undefined;
      const normalizedContent = isInterviewArticle ? "<p>[interview]</p>" : form.content;
      const payload = {
        title: form.title,
        excerpt: form.excerpt,
        content: normalizedContent,
        author: form.author,
        publishedAt: form.publishedAt,
        status: finalStatus,
        category: form.category as any,
        articleType: form.articleType as any,
        layout: form.layout as any,
        featured: form.featured,
        isPatronage: form.isPatronage,
        tags: form.tags?.length ? form.tags : undefined,
        hideInReels: form.hideInReels,
        skipHomepage: form.skipHomepage,
        imageUrl: form.imageUrl || undefined,
        imageAuthor: form.imageAuthor || undefined,
        coauthor: form.coauthor || undefined,
        coauthor2: form.coauthor2 || undefined,
        coauthor3: form.coauthor3 || undefined,
        corrector: form.corrector || undefined,
        publisher: form.publisher || undefined,
        updatedAt: form.updatedAt || undefined,
        personName: (isBydgoszczanieCategory ? normalizedBydgoszczanie?.displayName : form.personName)?.trim() || undefined,
        bydgoszczanie: normalizedBydgoszczanie,
        sport: normalizedSport,
        politics: normalizedPolitics,
        investment: normalizedInvestment,
        ourActions: normalizedOurActions,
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
        allowComments: form.allowComments,
        showUpdates: form.showUpdates,
        labelUrgent: form.labelUrgent,
        labelImportant: form.labelImportant,
        labelOurNews: form.labelOurNews,
        labelMustKnow: form.labelMustKnow,
        labelAuthorArticle: form.labelAuthorArticle,
        label18Plus: form.label18Plus,
        bibliography: form.bibliography || undefined,
        sources: form.sources || undefined,
        footerInfo: form.footerInfo || undefined,
        sourceFromContact: form.sourceFromContact || undefined,
        graphicsLayout: form.graphicsLayout || undefined,
        categoryLayout: form.categoryLayout || undefined,
        authorFooterStyle: form.authorFooterStyle || undefined,
        articleElements: form.articleElements?.length ? form.articleElements : undefined,
        poll: form.poll && (form.poll.enabled || form.poll.title.trim()) ? form.poll : undefined,
        quiz: normalizedQuiz,
        interview: normalizedInterview,
        analysis: isAnalysisArticle && form.analysis && (
          form.analysis.enabled
          || !!form.analysis.thesis?.trim()
          || !!form.analysis.mainQuestion?.trim()
          || form.analysis.blocks.length > 0
        ) ? form.analysis : undefined,
        report: isReportArticle && form.report && (
          form.report.enabled
          || !!form.report.intro?.trim()
          || form.report.blocks.length > 0
        ) ? form.report : undefined,
        opinion: isOpinionArticle && form.opinion && (
          form.opinion.enabled
          || !!form.opinion.thesis?.trim()
          || form.opinion.blocks.length > 0
        ) ? form.opinion : undefined,
        dialog: isDialogArticle && form.dialog && (
          form.dialog.enabled
          || !!form.dialog.description?.trim()
          || form.dialog.blocks.length > 0
        ) ? form.dialog : undefined,
        announcement: isAnnouncementArticle && form.announcement && (
          form.announcement.enabled
          || !!form.announcement.institution?.trim()
        ) ? form.announcement : undefined,
        sponsored: isSponsoredArticle && form.sponsored && (
          form.sponsored.enabled
          || !!form.sponsored.partnerName?.trim()
        ) ? form.sponsored : undefined,
      };
      let targetArticleId = article?._id;

      if (targetArticleId) {
        await updateArticle({ id: targetArticleId, ...payload });
        toast.success("Artykuł zaktualizowany");
      } else {
        const id = await createArticle(payload);
        targetArticleId = id;
        toast.success("Artykuł zapisany");
      }

      if (targetArticleId && queuedUpdates.length > 0) {
        for (let index = 0; index < queuedUpdates.length; index += 1) {
          const updateItem = queuedUpdates[index];
          if (updateItem.id) {
            await updateArticleUpdate({
              id: updateItem.id,
              content: updateItem.content.trim(),
              publishedAt: updateItem.publishedAt,
            });
          } else {
            await addUpdate({
              articleId: targetArticleId,
              title: `Aktualizacja ${index + 1}`,
              content: updateItem.content.trim(),
              author: form.author,
              publishedAt: updateItem.publishedAt,
            });
          }
        }
      }

      if (targetArticleId && isInterviewArticle && normalizedInterviewDraft) {
        await clearInterviewBlocks({ articleId: targetArticleId });
        const blocks = normalizedInterviewDraft.blocks.map(({ type, content, title, speakerId, hidden }) => ({
          type,
          content,
          title,
          speakerId,
          hidden,
        }));
        const batchSize = 20;
        for (let index = 0; index < blocks.length; index += batchSize) {
          await addInterviewBlocksBatch({
            articleId: targetArticleId,
            startOrder: index,
            blocks: blocks.slice(index, index + batchSize),
          });
        }
      }

      onSave?.(targetArticleId!);
    } catch (err: any) { toast.error(err.message ?? "Błąd zapisu"); }
    finally { setSaving(false); }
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
    const updated = extraSources.map((src, idx) => idx === i ? { ...src, [field]: val } : src);
    setExtraSources(updated);
    set("sourceFromContact", JSON.stringify(updated));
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
      case "separator":
        editor.chain().focus().insertContent(`<hr class="article-divider" />`).run();
        break;
      case "quote":
        editor.chain().focus().insertContent(`<blockquote class="article-pullquote"><p>To miejsce na mocny cytat, który buduje narrację tekstu.</p></blockquote>`).run();
        break;
      case "list":
        editor.chain().focus().insertContent(`<ul><li>Pierwszy ważny punkt dla czytelnika</li><li>Drugi punkt z konkretem lub liczbą</li><li>Trzeci punkt podsumowujący</li></ul>`).run();
        break;
      case "orderedlist":
        editor.chain().focus().insertContent(`<ol><li>Pierwszy etap wydarzeń</li><li>Drugi etap z rozwinięciem</li><li>Trzeci etap i finał</li></ol>`).run();
        break;
      case "h2":
        editor.chain().focus().insertContent(`<h2>Nowa sekcja artykułu</h2><p>Krótki akapit wprowadzający do sekcji.</p>`).run();
        break;
      case "h3":
        editor.chain().focus().insertContent(`<h3>Śródtytuł rozwijający temat</h3><p>Treść rozwijająca konkretny wątek.</p>`).run();
        break;
      case "bold":
        editor.chain().focus().insertContent(`<p><strong>Najważniejsza informacja:</strong> wpisz tutaj zdanie, które ma być mocno wyróżnione.</p>`).run();
        break;
      case "code":
        editor.chain().focus().insertContent(`<pre class="article-code"><code>// fragment kodu lub osadzona instrukcja\nconst wynik = "przyklad";</code></pre>`).run();
        break;
      case "expertquote":
        editor.chain().focus().insertContent(`<blockquote class="article-expert-quote"><p>„Wpisz tutaj ekspercki komentarz lub cytat, który wnosi kontekst do materiału.”</p><cite>Imię i nazwisko, funkcja / instytucja</cite></blockquote>`).run();
        break;
      case "info_box":
        editor.chain().focus().insertContent(`<aside class="article-info-box"><h3>Co warto wiedzieć?</h3><p>Krótki kontekst, definicja pojęcia albo doprecyzowanie dla czytelnika.</p></aside>`).run();
        break;
      case "official_note":
        editor.chain().focus().insertContent(`<aside class="article-official-note"><strong>Stanowisko instytucji</strong><p>W tym miejscu wstaw komunikat urzędu, rzecznika lub partnera wydarzenia.</p></aside>`).run();
        break;
      case "key_points":
        editor.chain().focus().insertContent(`<section class="article-key-points"><h3>Najważniejsze punkty</h3><ul><li>Najważniejsza informacja dla mieszkańców</li><li>Druga najważniejsza rzecz w skrócie</li><li>Trzeci punkt do zapamiętania</li></ul></section>`).run();
        break;
      case "timeline":
        editor.chain().focus().insertContent(`<section class="article-timeline"><div class="timeline-item"><strong>08:00</strong><p>Początek wydarzeń lub pierwszy komunikat.</p></div><div class="timeline-item"><strong>11:30</strong><p>Najważniejszy zwrot akcji lub decyzja.</p></div><div class="timeline-item"><strong>15:00</strong><p>Stan obecny i co dalej.</p></div></section>`).run();
        break;
      case "stats_grid":
        editor.chain().focus().insertContent(`<section class="article-stats-grid"><div><strong>12</strong><span>dni prac</span></div><div><strong>3,2 mln</strong><span>wartość inwestycji</span></div><div><strong>7</strong><span>nowych miejsc</span></div></section>`).run();
        break;
      case "image": {
        const url = window.prompt("URL zdjęcia:");
        if (url) {
          editor.chain().focus().insertContent(`<figure class="article-media"><img src="${url}" alt="Zdjęcie do artykułu" /><figcaption>Podpis zdjęcia lub źródło fotografii.</figcaption></figure>`).run();
        }
        break;
      }
      case "link": {
        const url = window.prompt("URL linku:");
        if (url) editor.chain().focus().insertContent(`<p><a class="article-inline-link" href="${url}" target="_blank" rel="noreferrer">Przejdź do źródła lub materiału powiązanego</a></p>`).run();
        break;
      }
      case "table_info":
        editor.chain().focus().insertContent(`<table class="article-data-table"><thead><tr><th>Zakres</th><th>Dane</th></tr></thead><tbody><tr><td><strong>Lokalizacja</strong></td><td>Bydgoszcz</td></tr><tr><td><strong>Termin</strong></td><td>16 marca 2026</td></tr><tr><td><strong>Status</strong></td><td>W toku</td></tr></tbody></table>`).run();
        break;
    }
  };

  return (
    <div className="flex flex-col h-full min-h-screen bg-background">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <button type="button" onClick={onCancel} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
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
            <SelectContent>
              {STATUS_OPTIONS.map(s => (
                <SelectItem key={s.value} value={s.value}>
                  <span className="flex items-center gap-2"><s.icon className="w-3.5 h-3.5" />{s.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="button" variant="outline" size="sm" onClick={() => handleSave()} disabled={saving}>
            <Save className="w-4 h-4 mr-1.5" />Zapisz
          </Button>
          <Button type="button" size="sm" onClick={() => handleSave("published")} disabled={saving}>
            <Send className="w-4 h-4 mr-1.5" />Opublikuj
          </Button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-start">
          <div className="min-w-0 flex-1">
            <div className="max-w-3xl mx-auto w-full px-6 pt-6 pb-8">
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

              {form.showUpdates && (
                <div ref={publicationUpdatesRef} className="mb-6 rounded-2xl border border-border bg-muted/20 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-foreground">Aktualizacje publikacji</p>
                      <p className="text-xs text-muted-foreground">Ten moduł pojawia się dopiero po wybraniu akcji z dolnego menu i służy do dopisywania kolejnych zmian po publikacji artykułu.</p>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={addPublicationUpdateDraft}>
                      <Plus className="w-4 h-4 mr-1.5" />
                      Dodaj kolejną
                    </Button>
                  </div>

                  {publicationUpdates.length > 0 && (
                    <div className="mt-4 space-y-3">
                      {publicationUpdates.map((update, index) => (
                        <div key={`pending-update-${index}`} className="rounded-xl border border-border bg-background p-3">
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-semibold text-foreground">Aktualizacja #{index + 1}</p>
                              <p className="text-[11px] text-muted-foreground">Możesz edytować treść oraz termin aktualizacji.</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removePublicationUpdateDraft(index)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-red-100 hover:text-red-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="datetime-local"
                            value={new Date(update.publishedAt).toISOString().slice(0, 16)}
                            onChange={(event) => updatePublicationUpdateDraft(index, { publishedAt: new Date(event.target.value).getTime() })}
                            className="mb-2 h-9 text-sm w-full rounded-md border border-input bg-background px-3 py-1 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                          />
                          <Textarea
                            value={update.content}
                            onChange={(event) => updatePublicationUpdateDraft(index, { content: event.target.value })}
                            placeholder="Treść aktualizacji dla czytelników..."
                            className="min-h-[90px] resize-none text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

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
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <Input placeholder="lub wklej URL zdjęcia..." value={form.imageUrl ?? ""} onChange={e => set("imageUrl", e.target.value)} className="text-sm" />
                  <Button type="button" variant="outline" onClick={() => setIsMediaPickerOpen(true)} className="shrink-0">
                    Biblioteka mediow
                  </Button>
                </div>
                <Input
                  placeholder="Autor zdjecia / grafiki, np. Jan Kowalski"
                  value={form.imageAuthor ?? ""}
                  onChange={e => set("imageAuthor", e.target.value)}
                  className="mt-2 text-sm"
                />
              </div>

              <MediaLibraryPicker
                open={isMediaPickerOpen}
                onClose={() => setIsMediaPickerOpen(false)}
                onSelect={(asset) => {
                  set("imageUrl", asset.url);
                  setIsMediaPickerOpen(false);
                }}
                sourceKind="article"
                accept="image"
                title="Wybierz zdjecie glowne artykulu"
              />

              {isBydgoszczanieCategory && (
                <>
                  <div className="mb-6 rounded-[28px] border border-rose-200 bg-[linear-gradient(180deg,rgba(255,247,250,1),rgba(255,255,255,0.98))] p-4 shadow-sm sm:p-5">
                    <div className="mb-4 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-[0.22em] text-rose-600">Tryb Bydgoszczanie</p>
                        <h3 className="mt-1 text-xl font-black text-slate-900">Bohater publikacji</h3>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500">
                          Ten układ dodaje osobny portret, sekcję o bohaterze i wyróżnioną zapowiedź historii dla kategorii Bydgoszczanie.
                        </p>
                      </div>
                      <div className="rounded-full border border-rose-200 bg-white/90 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-rose-500">
                        Specjalny layout
                      </div>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
                      <div className="space-y-4">
                        <div>
                          <Label className="mb-1.5 block text-xs">Imie i nazwisko lub pseudonim</Label>
                          <Input
                            value={form.bydgoszczanie?.displayName ?? ""}
                            onChange={(e) => updateBydgoszczanie({ displayName: e.target.value })}
                            placeholder="Np. Katarzyna Nowak lub DJ Metro"
                            className="h-10 text-sm"
                          />
                        </div>

                        <div>
                          <Label className="mb-1.5 block text-xs">Dzisiaj o naszym bohaterze</Label>
                          <div className="overflow-hidden rounded-[24px] border border-rose-100 bg-white shadow-sm">
                            <WysiwygToolbar editor={bydgoszczanieAboutEditor} />
                            <EditorContent
                              editor={bydgoszczanieAboutEditor}
                              className="article-content prose prose-sm max-w-none min-h-[220px] p-4 focus:outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[200px]"
                            />
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-500">
                            Ta sekcja jest osobnym wprowadzeniem do bohatera: kim jest, co robi, ile ma lat, skad pochodzi i dlaczego jest wazny dla czytelnika.
                          </p>
                        </div>

                        <div className="rounded-[24px] border border-rose-100 bg-white p-4 shadow-sm">
                          <Label className="mb-1.5 block text-xs">Dodatkowa sekcja: tytul</Label>
                          <Input
                            value={form.bydgoszczanie?.storyTitle ?? ""}
                            onChange={(e) => updateBydgoszczanie({ storyTitle: e.target.value })}
                            placeholder="Np. Ciekawostki, Osiagniecia, Biografia"
                            className="h-10 text-sm"
                          />
                          <Label className="mb-3 mt-4 block text-xs">Dodatkowa sekcja: opis</Label>
                          <div className="overflow-hidden rounded-[20px] border border-slate-100 bg-slate-50/40">
                            <WysiwygToolbar editor={bydgoszczanieStoryEditor} />
                            <EditorContent
                              editor={bydgoszczanieStoryEditor}
                              className="article-content prose prose-sm max-w-none min-h-[180px] p-4 focus:outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[160px]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label className="mb-1.5 block text-xs">Zdjecie osoby</Label>
                        {form.bydgoszczanie?.portraitUrl ? (
                          <div className="relative mx-auto h-52 w-52 overflow-hidden rounded-full border-4 border-white shadow-[0_24px_60px_rgba(244,63,94,0.18)]">
                            <img src={form.bydgoszczanie.portraitUrl} alt="" className="h-full w-full object-cover" />
                            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/35 opacity-0 transition-opacity hover:opacity-100">
                              <label className="cursor-pointer rounded-full bg-white/92 px-3 py-2 text-xs font-bold text-slate-900 transition-colors hover:bg-white">
                                Zmien
                                <input type="file" accept="image/*" className="hidden" onChange={handlePortraitUpload} />
                              </label>
                              <button
                                type="button"
                                onClick={() => updateBydgoszczanie({ portraitUrl: "" })}
                                className="rounded-full bg-red-500/90 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-red-500"
                              >
                                Usun
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label className="flex h-52 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-dashed border-rose-200 bg-white text-center transition-all hover:border-rose-300 hover:bg-rose-50/70">
                            {isPortraitUploading ? (
                              <span className="text-sm text-slate-500">Przesylanie...</span>
                            ) : (
                              <>
                                <User className="mb-2 h-8 w-8 text-rose-300" />
                                <span className="text-sm font-medium text-slate-600">Dodaj portret osoby</span>
                                <span className="mt-1 text-xs text-slate-400">Upload lub link ponizej</span>
                              </>
                            )}
                            <input type="file" accept="image/*" className="hidden" onChange={handlePortraitUpload} />
                          </label>
                        )}

                        <Input
                          value={form.bydgoszczanie?.portraitUrl ?? ""}
                          onChange={(e) => updateBydgoszczanie({ portraitUrl: e.target.value })}
                          placeholder="lub wklej URL portretu"
                          className="text-sm"
                        />
                        <Button type="button" variant="outline" onClick={() => setIsPortraitMediaPickerOpen(true)} className="w-full">
                          Biblioteka mediow
                        </Button>
                      </div>
                    </div>

                    <div className="mt-5 rounded-[24px] border border-rose-100 bg-white p-4 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-black uppercase tracking-[0.22em] text-rose-500">Galeria zdjec</p>
                          <p className="mt-1 text-sm text-slate-500">Dodaj dodatkowe fotografie bohatera lub materialy do sekcji galerii na koncu artykulu.</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100">
                            <Upload className="h-4 w-4" />
                            {isGalleryUploading ? "Przesylanie..." : "Dodaj zdjecia"}
                            <input type="file" accept="image/*" multiple className="hidden" onChange={handleBydgoszczanieGalleryUpload} />
                          </label>
                          <Button type="button" variant="outline" onClick={() => setIsGalleryMediaPickerOpen(true)}>
                            Biblioteka mediow
                          </Button>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {(form.bydgoszczanie?.gallery ?? []).map((imageUrl, index) => (
                          <div key={`${imageUrl}-${index}`} className="overflow-hidden rounded-[22px] border border-slate-200 bg-slate-50">
                            <div className="relative h-44">
                              <img src={imageUrl} alt="" className="h-full w-full object-cover" />
                              <button
                                type="button"
                                onClick={() => updateBydgoszczanie({ gallery: (form.bydgoszczanie?.gallery ?? []).filter((_, imageIndex) => imageIndex !== index) })}
                                className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-red-500"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="p-3">
                              <Input
                                value={imageUrl}
                                onChange={(e) => updateBydgoszczanie({
                                  gallery: (form.bydgoszczanie?.gallery ?? []).map((item, imageIndex) => imageIndex === index ? e.target.value : item),
                                })}
                                className="text-xs"
                              />
                            </div>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => updateBydgoszczanie({ gallery: [...(form.bydgoszczanie?.gallery ?? []), ""] })}
                          className="flex min-h-[220px] flex-col items-center justify-center rounded-[22px] border-2 border-dashed border-rose-200 bg-rose-50/50 text-center transition-colors hover:border-rose-300 hover:bg-rose-50"
                        >
                          <Image className="mb-2 h-7 w-7 text-rose-300" />
                          <span className="text-sm font-semibold text-slate-700">Dodaj puste pole URL</span>
                          <span className="mt-1 text-xs text-slate-400">Mozesz tez wkleić link recznie</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <MediaLibraryPicker
                    open={isPortraitMediaPickerOpen}
                    onClose={() => setIsPortraitMediaPickerOpen(false)}
                    onSelect={(asset) => {
                      updateBydgoszczanie({ portraitUrl: asset.url });
                      setIsPortraitMediaPickerOpen(false);
                    }}
                    sourceKind="article"
                    accept="image"
                    title="Wybierz portret bohatera"
                  />

                  <MediaLibraryPicker
                    open={isGalleryMediaPickerOpen}
                    onClose={() => setIsGalleryMediaPickerOpen(false)}
                    onSelect={(asset) => {
                      updateBydgoszczanie({ gallery: [...(form.bydgoszczanie?.gallery ?? []), asset.url] });
                      setIsGalleryMediaPickerOpen(false);
                    }}
                    sourceKind="article"
                    accept="image"
                    title="Wybierz zdjecie do galerii Bydgoszczanie"
                  />
                </>
              )}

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
                {isQuizArticle || isInterviewArticle || isAnalysisArticle || isReportArticle || isOpinionArticle || isDialogArticle || isAnnouncementArticle || isSponsoredArticle ? (
                  <span className="text-xs text-muted-foreground">
                    {isQuizArticle ? "Tryb quizowy aktywny" : isInterviewArticle ? "Tryb wywiadu aktywny" : isAnalysisArticle ? "Tryb analizy aktywny" : isReportArticle ? "Tryb reportazu aktywny" : isOpinionArticle ? "Tryb opinii aktywny" : isDialogArticle ? "Tryb dialogu aktywny" : isAnnouncementArticle ? "Tryb komunikatu aktywny" : "Tryb sponsorowany aktywny"}
                  </span>
                ) : (
                  <>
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
                  </>
                )}
              </div>

              {isQuizArticle ? (
                <div className="mt-4">
                  <QuizEditor
                    quiz={form.quiz ?? createDefaultQuiz()}
                    articleTitle={form.title}
                    articleLead={form.excerpt}
                    onChange={(next) => set("quiz", next)}
                  />
                </div>
              ) : isInterviewArticle ? (
                <div className="mt-4">
                  <InterviewEditor
                    interview={form.interview ?? createDefaultInterview()}
                    onChange={(next) => set("interview", next)}
                  />
                </div>
              ) : isAnalysisArticle ? (
                <div className="mt-4">
                  <AnalysisEditor
                    analysis={form.analysis ?? createDefaultAnalysis()}
                    onChange={(next) => set("analysis", next)}
                  />
                </div>
              ) : isReportArticle ? (
                <div className="mt-4">
                  <ReportEditor
                    report={form.report ?? createDefaultReport()}
                    onChange={(next) => set("report", next)}
                  />
                </div>
              ) : isOpinionArticle ? (
                <div className="mt-4">
                  <OpinionEditor
                    opinion={form.opinion ?? createDefaultOpinion()}
                    onChange={(next) => set("opinion", next)}
                  />
                </div>
              ) : isDialogArticle ? (
                <div className="mt-4">
                  <DialogEditor
                    dialog={form.dialog ?? createDefaultDialog()}
                    onChange={(next) => set("dialog", next)}
                  />
                </div>
              ) : isAnnouncementArticle ? (
                <div className="mt-4">
                  <AnnouncementEditor
                    announcement={form.announcement ?? createDefaultAnnouncement()}
                    onChange={(next) => set("announcement", next)}
                  />
                </div>
              ) : isSponsoredArticle ? (
                <div className="mt-4">
                  <SponsoredEditor
                    sponsored={form.sponsored ?? createDefaultSponsored()}
                    onChange={(next) => set("sponsored", next)}
                  />
                </div>
              ) : (
                <>
                  {editorMode === "visual" ? (
                    <div className="rounded-b-xl border border-border overflow-hidden">
                      <WysiwygToolbar editor={editor} />
                      <div className="bg-background">
                        <EditorContent
                          editor={editor}
                          className="article-content prose prose-sm max-w-none min-h-[400px] p-4 focus:outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[380px] [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-muted-foreground/50 [&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0"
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

                  <div className="mt-4 mb-2">
                    <Label className="text-xs text-muted-foreground mb-1.5 block">Cytat eksperta (opcjonalnie)</Label>
                    <Textarea
                      placeholder="Cytat eksperta lub ważna wypowiedź..."
                      value={form.expertQuote ?? ""}
                      onChange={e => set("expertQuote", e.target.value)}
                      className="min-h-[80px] resize-none text-sm"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <AnimatePresence initial={false}>
            {!rightCollapsed && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 320, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="border-l border-border bg-slate-50/80 flex-shrink-0 overflow-hidden self-start"
              >
                <div className="flex h-full flex-col">
                  <div className="border-b border-border bg-background/95 p-4 backdrop-blur">
                  <div className="rounded-2xl border border-border bg-muted/30 p-1">
                    <div className="flex gap-1">
                      {RIGHT_TABS.map(tab => (
                        <button key={tab.id} type="button" onClick={() => setRightTab(tab.id)}
                          className={`flex-1 rounded-xl py-2.5 flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors relative ${
                            rightTab === tab.id ? "text-foreground bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <tab.icon className="w-3.5 h-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                  <div className="flex-1 overflow-y-auto">
                  {/* Podstawowe Tab */}
                  {rightTab === "basic" && (
                    <div className="p-4 space-y-4">
                      <div className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                        <div>
                          <Label className="text-xs mb-1.5 block">Kategoria</Label>
                          <CategoryPicker value={form.category} onChange={v => set("category", v)} options={categoryOptions} />
                        </div>

                        <div className="mt-4">
                          <Label className="text-xs mb-1.5 block">Typ Artykułu (szablon)</Label>
                          <ArticleTypePicker value={form.articleType ?? "news"} onChange={v => set("articleType", v)} />
                        </div>
                        <div className="mt-4">
                          <Label className="text-xs mb-1.5 block">Data i Godzina Publikacji</Label>
                          <p className="mb-2 text-[11px] text-muted-foreground">
                            Teraz: {new Date(now).toLocaleString("pl-PL", { dateStyle: "short", timeStyle: "short" })}
                          </p>
                          <input
                            type="datetime-local"
                            value={new Date(form.publishedAt).toISOString().slice(0, 16)}
                            onChange={e => set("publishedAt", new Date(e.target.value).getTime())}
                            className="h-9 text-sm w-full rounded-md border border-input bg-background px-3 py-1 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                          />
                          {isFuturePublication && (
                            <div className="mt-2 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-2 text-[11px] font-semibold text-blue-700">
                              Zaplanowana publikacja
                            </div>
                          )}

                          {article?._id && !showUpdateDateField && (
                            <button
                              type="button"
                              onClick={() => {
                                set("updatedAt", Date.now());
                                setShowUpdateDateField(true);
                              }}
                              className="mt-2 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                            >
                              Aktualizacja daty publikacji
                            </button>
                          )}

                          {showUpdateDateField && (
                            <div className="mt-3 rounded-xl border border-border bg-muted/20 p-3">
                              <Label className="text-[11px] mb-1.5 block text-muted-foreground">Data i godzina aktualizacji artykułu</Label>
                              <input
                                type="datetime-local"
                                value={new Date(form.updatedAt ?? Date.now()).toISOString().slice(0, 16)}
                                onChange={e => set("updatedAt", new Date(e.target.value).getTime())}
                                className="h-9 text-sm w-full rounded-md border border-input bg-background px-3 py-1 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              />
                            </div>
                          )}

                          {form.updatedAt && (
                            <p className="mt-2 text-[11px] text-muted-foreground">
                              Aktualizowano: {new Date(form.updatedAt).toLocaleString("pl-PL", { dateStyle: "short", timeStyle: "short" })}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-3">Autorzy</p>
                        <div>
                          <Label className="text-xs mb-1.5 block">Autor</Label>
                          <AuthorAutocomplete value={form.author} onChange={v => set("author", v)} />
                        </div>

                        <div className="mt-4">
                          <div className="flex items-center justify-between mb-1.5">
                            <Label className="text-xs">Współautor</Label>
                          </div>
                          {showCoauthor ? (
                            <div className="space-y-2">
                              <div className="flex gap-1">
                                <AuthorAutocomplete value={form.coauthor ?? ""} onChange={v => set("coauthor", v)} placeholder="Współautor (opcjonalnie)" />
                                <button type="button" onClick={() => { setShowCoauthor(false); setShowCoauthor2(false); setShowCoauthor3(false); set("coauthor", ""); set("coauthor2", ""); set("coauthor3", ""); }}
                                  className="h-9 w-9 flex items-center justify-center rounded-md hover:bg-red-100 hover:text-red-600 text-muted-foreground transition-colors flex-shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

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

                              {showCoauthor2 && (showCoauthor3 ? (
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
                              ))}
                            </div>
                          ) : (
                            <button type="button" onClick={() => setShowCoauthor(true)}
                              className="w-full h-9 border border-dashed border-border rounded-md text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                            >
                              <Plus className="w-3.5 h-3.5" /> Dodaj współautora
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {rightTab === "labels" && (
                    <div className="p-4 space-y-4">
                      <div className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-3">Etykiety artykułu</p>
                        <div className="flex flex-wrap gap-2">
                          {[
                            { key: "labelUrgent", label: "PILNE", active: "bg-red-100 text-red-700 border-red-200" },
                            { key: "labelImportant", label: "WAŻNE", active: "bg-orange-100 text-orange-700 border-orange-200" },
                            { key: "labelOurNews", label: "NASZA", active: "bg-blue-100 text-blue-700 border-blue-200" },
                            { key: "labelMustKnow", label: "MUSISZ WIEDZIEĆ", active: "bg-purple-100 text-purple-700 border-purple-200" },
                            { key: "labelAuthorArticle", label: "ARTYKUŁ AUTORA", active: "bg-teal-100 text-teal-700 border-teal-200" },
                            { key: "label18Plus", label: "18+", active: "bg-rose-100 text-rose-700 border-rose-200" },
                          ].map(({ key, label, active }) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => set(key as keyof ArticleType, !(form as any)[key])}
                              className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                                (form as any)[key] ? active : "border-border bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted"
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-3">Wyróżnienia</p>
                        <div className="space-y-2">
                          {[
                            { key: "featured", label: "Wyróżniony artykuł", desc: "Pokaż w sekcji wyróżnionych" },
                            { key: "isPatronage", label: "Patronat medialny", desc: "Dodaj oznaczenie patronatu" },
                          ].map(({ key, label, desc }) => (
                            <div key={key} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 px-3 py-2.5">
                              <div>
                                <p className="text-xs font-semibold text-foreground">{label}</p>
                                <p className="text-xs text-muted-foreground">{desc}</p>
                              </div>
                              <Switch checked={(form as any)[key] ?? false} onCheckedChange={v => set(key as keyof ArticleType, v)} />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-3">Tagi</p>
                        <div className="flex gap-2 mb-2">
                          <Input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTag())} placeholder="Dodaj tag..." className="h-8 text-sm flex-1" />
                          <Button size="sm" variant="outline" onClick={addTag} className="h-8 px-2"><Plus className="w-3.5 h-3.5" /></Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {form.tags?.map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs gap-1 cursor-pointer" onClick={() => removeTag(tag)}>#{tag}<span className="text-muted-foreground hover:text-foreground">×</span></Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sidebar collapse toggle button */}
          <button
            type="button"
            onClick={() => setRightCollapsed(c => !c)}
            className="flex-shrink-0 w-5 self-start bg-muted/30 border-l border-border hover:bg-muted/60 transition-colors flex items-center justify-center text-muted-foreground hover:text-foreground"
            title={rightCollapsed ? "Rozwiń panel" : "Zwiń panel"}
          >
            {rightCollapsed ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>
        </div>

        <section ref={bottomPanelRef} className="border-t border-border bg-[linear-gradient(180deg,rgba(248,250,252,0.96),rgba(255,255,255,1))]">
          <div className="flex items-center border-b border-border bg-muted/20 w-full px-3 py-3">
          <div className="flex-1 overflow-x-auto">
            <div className="flex min-w-max gap-2">
              {BOTTOM_TABS.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBottomTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors border ${
                    bottomTab === tab.id ? "bg-background text-primary shadow-sm border-border" : "text-muted-foreground hover:text-foreground hover:bg-background border-transparent"
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
          </div>

          <div className="p-4">
                {bottomTab === "settings" && (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_1fr]">
                    <div className="space-y-4">
                      <CollapsibleSection title="Podstawowe ustawienia publikacji" defaultOpen={true}>
                        <div className="grid gap-3 md:grid-cols-2">
                          <div>
                            <Label className="text-xs mb-1.5 block">Kategoria</Label>
                            <CategoryPicker value={form.category} onChange={v => set("category", v)} options={categoryOptions} />
                          </div>
                          <div>
                            <Label className="text-xs mb-1.5 block">Typ artykułu</Label>
                            <ArticleTypePicker value={form.articleType ?? "news"} onChange={v => set("articleType", v)} />
                          </div>
                          <div>
                            <Label className="text-xs mb-1.5 block">Data i Godzina Publikacji</Label>
                            <input
                              type="datetime-local"
                              value={new Date(form.publishedAt).toISOString().slice(0, 16)}
                              onChange={e => set("publishedAt", new Date(e.target.value).getTime())}
                              className="h-9 text-sm w-full rounded-md border border-input bg-background px-3 py-1 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            />
                            {isFuturePublication && (
                              <div className="mt-2 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-2 text-[11px] font-semibold text-blue-700">
                                Zaplanowana publikacja
                              </div>
                            )}
                            <div className="mt-3">
                              <Label className="text-xs mb-1.5 block">Data aktualizacji artykułu</Label>
                              {!article?._id && (
                                <div className="rounded-xl border border-dashed border-border bg-muted/10 px-3 py-3 text-[11px] text-muted-foreground">
                                  Pole pojawia się po zapisaniu artykułu i służy do dodania drugiej daty aktualizacji.
                                </div>
                              )}
                              {article?._id && !showUpdateDateField && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    set("updatedAt", Date.now());
                                    setShowUpdateDateField(true);
                                  }}
                                  className="text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                                >
                                  Aktualizacja daty publikacji
                                </button>
                              )}
                              {article?._id && showUpdateDateField && (
                                <div className="rounded-xl border border-border bg-muted/20 p-3">
                                  <input
                                    type="datetime-local"
                                    value={new Date(form.updatedAt ?? Date.now()).toISOString().slice(0, 16)}
                                    onChange={e => set("updatedAt", new Date(e.target.value).getTime())}
                                    className="h-9 text-sm w-full rounded-md border border-input bg-background px-3 py-1 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                          <div>
                            <Label className="text-xs mb-1.5 block">Status publikacji</Label>
                            <div className="rounded-xl border border-border bg-muted/10 px-3 py-3 text-xs text-muted-foreground">
                              {isFuturePublication ? "Artykuł zostanie opublikowany zgodnie z ustawionym terminem." : "Publikacja korzysta z ustawionej daty i godziny artykułu."}
                            </div>
                          </div>
                        </div>
                      </CollapsibleSection>

                      {(isSportCategory || isPoliticsCategory || isInvestmentCategory || isOurActionsCategory) && (
                        <CollapsibleSection title="Rozszerzenia kategorii" defaultOpen={true}>
                          <div className="space-y-6">

                            {/* ── SPORT ── */}
                            {isSportCategory && (
                              <div className="space-y-5">

                                {/* A. Podstawy wydarzenia */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">A. Podstawy wydarzenia</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Dyscyplina</Label>
                                      <select value={form.sport?.sportType ?? "pilka_nozna"} onChange={e => updateSport({ sportType: e.target.value as ArticleSportDraft["sportType"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                        <option value="pilka_nozna">Piłka nożna</option>
                                        <option value="siatkowka">Siatkówka</option>
                                        <option value="zuzel">Żużel</option>
                                        <option value="inne">Inne</option>
                                      </select>
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Status meczu / wydarzenia</Label>
                                      <select value={form.sport?.matchStatus ?? "zaplanowany"} onChange={e => updateSport({ matchStatus: e.target.value as ArticleSportDraft["matchStatus"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                        <option value="zaplanowany">Zaplanowany</option>
                                        <option value="trwa">Trwa</option>
                                        <option value="zakonczony">Zakończony</option>
                                        <option value="odwolany">Odwołany</option>
                                      </select>
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Liga / rozgrywki</Label>
                                      <RelationSingleSelect value={form.sport?.leagueId} onChange={(value) => updateSport({ leagueId: value, league: sportEntityOptions.leagues.find((item) => item.id === value)?.label ?? form.sport?.league })} options={sportEntityOptions.leagues} placeholder="Wybierz ligę" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Sezon</Label>
                                      <RelationSingleSelect value={form.sport?.seasonId} onChange={(value) => updateSport({ seasonId: value })} options={sportEntityOptions.seasons} placeholder="Wybierz sezon" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Wydarzenie / mecz</Label>
                                      <RelationSingleSelect value={form.sport?.eventId} onChange={(value) => updateSport({ eventId: value })} options={sportEntityOptions.events} placeholder="Wybierz wydarzenie" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Tabela / ranking</Label>
                                      <RelationSingleSelect value={form.sport?.tableId} onChange={(value) => updateSport({ tableId: value })} options={sportEntityOptions.tables} placeholder="Wybierz tabelę" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Kolejka / etap</Label>
                                      <Input value={form.sport?.round ?? ""} onChange={e => updateSport({ round: e.target.value })} placeholder="np. 12. kolejka" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Data wydarzenia</Label>
                                      <Input value={form.sport?.matchDate ?? ""} onChange={e => updateSport({ matchDate: e.target.value })} placeholder="np. 2025-03-15" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Miejsce</Label>
                                      <Input value={form.sport?.matchLocation ?? ""} onChange={e => updateSport({ matchLocation: e.target.value })} placeholder="np. Stadion Zawisza" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Nazwa ligi (wyświetlana)</Label>
                                      <Input value={form.sport?.league ?? ""} onChange={e => updateSport({ league: e.target.value })} placeholder="np. Ekstraliga" className="h-9 text-sm" />
                                    </div>
                                  </div>
                                </div>

                                {/* B. Drużyny i wynik */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">B. Drużyny i wynik</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Gospodarz</Label>
                                      <RelationSingleSelect value={form.sport?.homeTeam?.id ?? ""} onChange={(value) => {
                                        const team = sportTeams?.find((item) => item._id === value);
                                        const existingTeamIds = new Set(form.sport?.teamIds ?? []);
                                        if (value) existingTeamIds.add(value);
                                        updateSport({ teamIds: Array.from(existingTeamIds), homeTeam: team ? { id: team._id, name: team.name, shortName: team.shortName, logo: team.logo, color: team.primaryColor, type: "home" } : undefined });
                                      }} options={sportTeamOptions} placeholder="Wybierz drużynę" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Gość</Label>
                                      <RelationSingleSelect value={form.sport?.awayTeam?.id ?? ""} onChange={(value) => {
                                        const team = sportTeams?.find((item) => item._id === value);
                                        const existingTeamIds = new Set(form.sport?.teamIds ?? []);
                                        if (value) existingTeamIds.add(value);
                                        updateSport({ teamIds: Array.from(existingTeamIds), awayTeam: team ? { id: team._id, name: team.name, shortName: team.shortName, logo: team.logo, color: team.primaryColor, type: "away" } : undefined });
                                      }} options={sportTeamOptions} placeholder="Wybierz drużynę" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Wynik gospodarzy</Label>
                                      <Input value={form.sport?.homeScore ?? ""} onChange={e => updateSport({ homeScore: e.target.value })} placeholder="np. 2" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Wynik gości</Label>
                                      <Input value={form.sport?.awayScore ?? ""} onChange={e => updateSport({ awayScore: e.target.value })} placeholder="np. 1" className="h-9 text-sm" />
                                    </div>
                                  </div>
                                </div>

                                {/* C. Relacje sportowe */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">C. Relacje sportowe</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <RelationMultiSelect label="Powiązane drużyny" values={form.sport?.teamIds ?? []} onChange={(next) => updateSport({ teamIds: next })} options={sportTeamOptions} placeholder="Szukaj drużyny" />
                                    <RelationMultiSelect label="Powiązani zawodnicy" values={form.sport?.playerIds ?? []} onChange={(next) => updateSport({ playerIds: next })} options={sportPlayerOptions} placeholder="Szukaj zawodnika" />
                                  </div>
                                </div>

                                {/* D. Bloki redakcyjne */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">D. Bloki redakcyjne</p>
                                  <div className="space-y-3">
                                    {/* Strzelcy */}
                                    <div>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <Label className="text-xs">Strzelcy / autorzy punktów</Label>
                                        <button type="button" onClick={() => updateSport({ scorers: [...(form.sport?.scorers ?? []), ""] })} className="text-xs text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" />Dodaj</button>
                                      </div>
                                      {(form.sport?.scorers ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak strzelców</p>}
                                      {(form.sport?.scorers ?? []).map((scorer, idx) => (
                                        <div key={idx} className="flex gap-1.5 mb-1.5">
                                          <Input value={scorer} onChange={e => { const next = [...(form.sport?.scorers ?? [])]; next[idx] = e.target.value; updateSport({ scorers: next }); }} placeholder="np. Jan Kowalski 45'" className="h-8 text-sm flex-1" />
                                          <button type="button" onClick={() => { const next = (form.sport?.scorers ?? []).filter((_, i) => i !== idx); updateSport({ scorers: next.length ? next : undefined }); }} className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      ))}
                                    </div>
                                    {/* Żółte kartki */}
                                    <div>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <Label className="text-xs">Żółte kartki</Label>
                                        <button type="button" onClick={() => updateSport({ yellowCards: [...(form.sport?.yellowCards ?? []), ""] })} className="text-xs text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" />Dodaj</button>
                                      </div>
                                      {(form.sport?.yellowCards ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak</p>}
                                      {(form.sport?.yellowCards ?? []).map((card, idx) => (
                                        <div key={idx} className="flex gap-1.5 mb-1.5">
                                          <Input value={card} onChange={e => { const next = [...(form.sport?.yellowCards ?? [])]; next[idx] = e.target.value; updateSport({ yellowCards: next }); }} placeholder="np. Jan Kowalski 67'" className="h-8 text-sm flex-1" />
                                          <button type="button" onClick={() => { const next = (form.sport?.yellowCards ?? []).filter((_, i) => i !== idx); updateSport({ yellowCards: next.length ? next : undefined }); }} className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      ))}
                                    </div>
                                    {/* Czerwone kartki */}
                                    <div>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <Label className="text-xs">Czerwone kartki</Label>
                                        <button type="button" onClick={() => updateSport({ redCards: [...(form.sport?.redCards ?? []), ""] })} className="text-xs text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" />Dodaj</button>
                                      </div>
                                      {(form.sport?.redCards ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak</p>}
                                      {(form.sport?.redCards ?? []).map((card, idx) => (
                                        <div key={idx} className="flex gap-1.5 mb-1.5">
                                          <Input value={card} onChange={e => { const next = [...(form.sport?.redCards ?? [])]; next[idx] = e.target.value; updateSport({ redCards: next }); }} placeholder="np. Piotr Nowak 80'" className="h-8 text-sm flex-1" />
                                          <button type="button" onClick={() => { const next = (form.sport?.redCards ?? []).filter((_, i) => i !== idx); updateSport({ redCards: next.length ? next : undefined }); }} className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      ))}
                                    </div>
                                    {/* Highlights */}
                                    <div>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <Label className="text-xs">Skrót / highlights (linki)</Label>
                                        <button type="button" onClick={() => updateSport({ matchHighlights: [...(form.sport?.matchHighlights ?? []), ""] })} className="text-xs text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" />Dodaj</button>
                                      </div>
                                      {(form.sport?.matchHighlights ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak linków</p>}
                                      {(form.sport?.matchHighlights ?? []).map((url, idx) => (
                                        <div key={idx} className="flex gap-1.5 mb-1.5">
                                          <Input value={url} onChange={e => { const next = [...(form.sport?.matchHighlights ?? [])]; next[idx] = e.target.value; updateSport({ matchHighlights: next }); }} placeholder="https://youtube.com/..." className="h-8 text-sm flex-1" />
                                          <button type="button" onClick={() => { const next = (form.sport?.matchHighlights ?? []).filter((_, i) => i !== idx); updateSport({ matchHighlights: next.length ? next : undefined }); }} className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      ))}
                                    </div>
                                    {/* Tabela URL */}
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Link do tabeli / rankingu</Label>
                                      <Input value={form.sport?.leagueTableUrl ?? ""} onChange={e => updateSport({ leagueTableUrl: e.target.value })} placeholder="https://..." className="h-9 text-sm" />
                                    </div>
                                    {/* Skład gospodarzy */}
                                    <div>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <Label className="text-xs">Skład gospodarzy</Label>
                                        <button type="button" onClick={() => updateSport({ homeLineup: [...(form.sport?.homeLineup ?? []), { id: crypto.randomUUID(), name: "", number: "", position: undefined }] })} className="text-xs text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" />Dodaj</button>
                                      </div>
                                      {(form.sport?.homeLineup ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak zawodników</p>}
                                      {(form.sport?.homeLineup ?? []).map((player, idx) => (
                                        <div key={player.id ?? idx} className="flex gap-1.5 mb-1.5 items-center">
                                          <Input value={player.number ?? ""} onChange={e => { const next = [...(form.sport?.homeLineup ?? [])]; next[idx] = { ...next[idx], number: e.target.value || undefined }; updateSport({ homeLineup: next }); }} placeholder="#" className="h-8 text-sm w-14 flex-shrink-0" />
                                          <Input value={player.name} onChange={e => { const next = [...(form.sport?.homeLineup ?? [])]; next[idx] = { ...next[idx], name: e.target.value }; updateSport({ homeLineup: next }); }} placeholder="Imię i nazwisko" className="h-8 text-sm flex-1" />
                                          <Input value={player.position ?? ""} onChange={e => { const next = [...(form.sport?.homeLineup ?? [])]; next[idx] = { ...next[idx], position: e.target.value || undefined }; updateSport({ homeLineup: next }); }} placeholder="Pozycja" className="h-8 text-sm w-24 flex-shrink-0" />
                                          <button type="button" onClick={() => { const next = (form.sport?.homeLineup ?? []).filter((_, i) => i !== idx); updateSport({ homeLineup: next.length ? next : undefined }); }} className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground flex-shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      ))}
                                    </div>
                                    {/* Skład gości */}
                                    <div>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <Label className="text-xs">Skład gości</Label>
                                        <button type="button" onClick={() => updateSport({ awayLineup: [...(form.sport?.awayLineup ?? []), { id: crypto.randomUUID(), name: "", number: "", position: undefined }] })} className="text-xs text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" />Dodaj</button>
                                      </div>
                                      {(form.sport?.awayLineup ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak zawodników</p>}
                                      {(form.sport?.awayLineup ?? []).map((player, idx) => (
                                        <div key={player.id ?? idx} className="flex gap-1.5 mb-1.5 items-center">
                                          <Input value={player.number ?? ""} onChange={e => { const next = [...(form.sport?.awayLineup ?? [])]; next[idx] = { ...next[idx], number: e.target.value || undefined }; updateSport({ awayLineup: next }); }} placeholder="#" className="h-8 text-sm w-14 flex-shrink-0" />
                                          <Input value={player.name} onChange={e => { const next = [...(form.sport?.awayLineup ?? [])]; next[idx] = { ...next[idx], name: e.target.value }; updateSport({ awayLineup: next }); }} placeholder="Imię i nazwisko" className="h-8 text-sm flex-1" />
                                          <Input value={player.position ?? ""} onChange={e => { const next = [...(form.sport?.awayLineup ?? [])]; next[idx] = { ...next[idx], position: e.target.value || undefined }; updateSport({ awayLineup: next }); }} placeholder="Pozycja" className="h-8 text-sm w-24 flex-shrink-0" />
                                          <button type="button" onClick={() => { const next = (form.sport?.awayLineup ?? []).filter((_, i) => i !== idx); updateSport({ awayLineup: next.length ? next : undefined }); }} className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground flex-shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      ))}
                                    </div>
                                    {/* Statystyki meczu */}
                                    <div>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <Label className="text-xs">Statystyki meczu</Label>
                                        <button type="button" onClick={() => updateSport({ matchStats: [...(form.sport?.matchStats ?? []), { label: "", homeValue: "", awayValue: "" }] })} className="text-xs text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" />Dodaj</button>
                                      </div>
                                      {(form.sport?.matchStats ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak statystyk</p>}
                                      {(form.sport?.matchStats ?? []).map((stat, idx) => (
                                        <div key={idx} className="flex gap-1.5 mb-1.5 items-center">
                                          <Input value={stat.label} onChange={e => { const next = [...(form.sport?.matchStats ?? [])]; next[idx] = { ...next[idx], label: e.target.value }; updateSport({ matchStats: next }); }} placeholder="Statystyka (np. Posiadanie piłki)" className="h-8 text-sm flex-1" />
                                          <Input value={stat.homeValue} onChange={e => { const next = [...(form.sport?.matchStats ?? [])]; next[idx] = { ...next[idx], homeValue: e.target.value }; updateSport({ matchStats: next }); }} placeholder="Gosp." className="h-8 text-sm w-20 flex-shrink-0" />
                                          <Input value={stat.awayValue} onChange={e => { const next = [...(form.sport?.matchStats ?? [])]; next[idx] = { ...next[idx], awayValue: e.target.value }; updateSport({ matchStats: next }); }} placeholder="Gość" className="h-8 text-sm w-20 flex-shrink-0" />
                                          <button type="button" onClick={() => { const next = (form.sport?.matchStats ?? []).filter((_, i) => i !== idx); updateSport({ matchStats: next.length ? next : undefined }); }} className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground flex-shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* ── POLITYKA ── */}
                            {isPoliticsCategory && (
                              <div className="space-y-5">

                                {/* A. Klasyfikacja */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">A. Klasyfikacja</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Temat</Label>
                                      <Input value={form.politics?.topic ?? ""} onChange={e => updatePolitics({ topic: e.target.value })} placeholder="Temat polityczny" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Główne ugrupowanie / partia</Label>
                                      <Input value={form.politics?.party ?? ""} onChange={e => updatePolitics({ party: e.target.value })} placeholder="np. PiS, KO, TD..." className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Typ materiału</Label>
                                      <RelationSingleSelect value={form.politics?.materialTypeId} onChange={(value) => updatePolitics({ materialTypeId: value })} options={politicsEntityOptions.materialTypes} placeholder="Wybierz typ materiału" />
                                    </div>
                                  </div>
                                </div>

                                {/* B. Kontekst redakcyjny */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">B. Kontekst redakcyjny</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Kontekst polityczny</Label>
                                      <Textarea value={form.politics?.politicalContext ?? ""} onChange={e => updatePolitics({ politicalContext: e.target.value })} placeholder="Opisz kontekst polityczny artykułu..." className="min-h-[90px] resize-none text-sm" />
                                    </div>
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Powiązana uchwała / ustawa / sprawa</Label>
                                      <Input value={form.politics?.relatedLegislation ?? ""} onChange={e => updatePolitics({ relatedLegislation: e.target.value })} placeholder="np. Uchwała nr 123/2025..." className="h-9 text-sm" />
                                    </div>
                                  </div>
                                </div>

                                {/* C. Relacje polityczne */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">C. Relacje polityczne</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Główny polityk</Label>
                                      <RelationSingleSelect value={form.politics?.mainPoliticianId} onChange={(value) => {
                                        const uniqueIds = new Set(form.politics?.politicianIds ?? []);
                                        if (value) uniqueIds.add(value);
                                        updatePolitics({ mainPoliticianId: value, politicianIds: Array.from(uniqueIds) });
                                      }} options={politicianOptions} placeholder="Wybierz polityka" />
                                    </div>
                                    <RelationMultiSelect label="Politycy powiązani" values={form.politics?.politicianIds ?? []} onChange={(next) => updatePolitics({ politicianIds: next })} options={politicianOptions} placeholder="Szukaj polityka" />
                                    <RelationMultiSelect label="Ugrupowania" values={form.politics?.groupIds ?? []} onChange={(next) => updatePolitics({ groupIds: next })} options={politicsEntityOptions.groups} placeholder="Szukaj ugrupowania" />
                                    <RelationMultiSelect label="Stanowiska" values={form.politics?.positionIds ?? []} onChange={(next) => updatePolitics({ positionIds: next })} options={politicsEntityOptions.positions} placeholder="Szukaj stanowiska" />
                                    <RelationMultiSelect label="Wydarzenia (słownik)" values={form.politics?.eventIds ?? []} onChange={(next) => updatePolitics({ eventIds: next })} options={politicsEntityOptions.events} placeholder="Szukaj wydarzenia" />
                                  </div>
                                </div>

                                {/* D. Timeline sprawy */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">D. Timeline sprawy</p>
                                  <div className="space-y-2">
                                    {(form.politics?.timeline ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak wpisów w timeline</p>}
                                    {(form.politics?.timeline ?? []).map((item, idx) => (
                                      <div key={item.id} className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-medium text-muted-foreground">Wpis #{idx + 1}</span>
                                          <button type="button" onClick={() => { const next = (form.politics?.timeline ?? []).filter((_, i) => i !== idx); updatePolitics({ timeline: next.length ? next : undefined }); }} className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground"><Trash2 className="w-3 h-3" /></button>
                                        </div>
                                        <div className="grid gap-2 md:grid-cols-2">
                                          <Input value={item.date} onChange={e => { const next = [...(form.politics?.timeline ?? [])]; next[idx] = { ...next[idx], date: e.target.value }; updatePolitics({ timeline: next }); }} placeholder="Data (np. 2025-01-15)" className="h-8 text-xs" />
                                          <select value={item.type ?? "inne"} onChange={e => { const next = [...(form.politics?.timeline ?? [])]; next[idx] = { ...next[idx], type: e.target.value as "wypowiedz" | "decyzja" | "glosowanie" | "inne" }; updatePolitics({ timeline: next }); }} className="h-8 rounded-md border border-input bg-background px-2 text-xs">
                                            <option value="wypowiedz">Wypowiedź</option>
                                            <option value="decyzja">Decyzja</option>
                                            <option value="glosowanie">Głosowanie</option>
                                            <option value="inne">Inne</option>
                                          </select>
                                          <Input value={item.title} onChange={e => { const next = [...(form.politics?.timeline ?? [])]; next[idx] = { ...next[idx], title: e.target.value }; updatePolitics({ timeline: next }); }} placeholder="Tytuł wpisu" className="h-8 text-xs md:col-span-2" />
                                          <Textarea value={item.description ?? ""} onChange={e => { const next = [...(form.politics?.timeline ?? [])]; next[idx] = { ...next[idx], description: e.target.value }; updatePolitics({ timeline: next }); }} placeholder="Opis (opcjonalnie)" className="min-h-[60px] resize-none text-xs md:col-span-2" />
                                        </div>
                                      </div>
                                    ))}
                                    <button type="button" onClick={() => { const newItem = { id: `tl-${Date.now()}`, date: "", title: "", description: "", type: "inne" as const }; updatePolitics({ timeline: [...(form.politics?.timeline ?? []), newItem] }); }} className="w-full h-8 border border-dashed border-border rounded-md text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors flex items-center justify-center gap-1.5">
                                      <Plus className="w-3 h-3" /> Dodaj wpis do timeline
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* ── INWESTYCJE ── */}
                            {isInvestmentCategory && (
                              <div className="space-y-5">

                                {/* A. Podstawy inwestycji */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">A. Podstawy inwestycji</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Nazwa inwestycji</Label>
                                      <Input value={form.investment?.projectName ?? ""} onChange={e => updateInvestment({ projectName: e.target.value })} placeholder="Pełna nazwa inwestycji" className="h-9 text-sm" />
                                    </div>
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Główna inwestycja z bazy</Label>
                                      <RelationSingleSelect value={form.investment?.linkedInvestmentId} onChange={(value) => updateInvestment({ linkedInvestmentId: value })} options={investmentEntityOptions.investments} placeholder="Wybierz główną inwestycję" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Status inwestycji</Label>
                                      <select value={form.investment?.projectStatus ?? "planowana"} onChange={e => updateInvestment({ projectStatus: e.target.value as ArticleInvestmentDraft["projectStatus"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                        <option value="planowana">Planowana</option>
                                        <option value="w_trakcie">W trakcie</option>
                                        <option value="zakonczona">Zakończona</option>
                                        <option value="wstrzymana">Wstrzymana</option>
                                      </select>
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Dzielnica</Label>
                                      <Input value={form.investment?.district ?? ""} onChange={e => updateInvestment({ district: e.target.value })} placeholder="np. Śródmieście" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Lokalizacja</Label>
                                      <Input value={form.investment?.location ?? ""} onChange={e => updateInvestment({ location: e.target.value })} placeholder="Adres / opis lokalizacji" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Inwestor / deweloper</Label>
                                      <Input value={form.investment?.investor ?? ""} onChange={e => updateInvestment({ investor: e.target.value })} placeholder="np. Miasto Bydgoszcz" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Wykonawca</Label>
                                      <Input value={form.investment?.contractor ?? ""} onChange={e => updateInvestment({ contractor: e.target.value })} placeholder="Firma wykonawcza" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Link do mapy</Label>
                                      <Input value={form.investment?.mapUrl ?? ""} onChange={e => updateInvestment({ mapUrl: e.target.value })} placeholder="https://..." className="h-9 text-sm" />
                                    </div>
                                  </div>
                                </div>

                                {/* B. Parametry */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">B. Parametry</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Budżet / koszt</Label>
                                      <Input value={form.investment?.budget ?? ""} onChange={e => updateInvestment({ budget: e.target.value })} placeholder="np. 12 mln zł" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Postęp (%)</Label>
                                      <Input type="number" min={0} max={100} value={String(form.investment?.progressPercent ?? 0)} onChange={e => updateInvestment({ progressPercent: Number(e.target.value) || 0 })} placeholder="0–100" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Data startu</Label>
                                      <Input value={form.investment?.startDate ?? ""} onChange={e => updateInvestment({ startDate: e.target.value })} placeholder="np. 2024-03-01" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Planowany koniec</Label>
                                      <Input value={form.investment?.estimatedEndDate ?? ""} onChange={e => updateInvestment({ estimatedEndDate: e.target.value })} placeholder="np. 2025-12-31" className="h-9 text-sm" />
                                    </div>
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Wpływ inwestycji</Label>
                                      <Textarea value={form.investment?.impactDescription ?? ""} onChange={e => updateInvestment({ impactDescription: e.target.value })} placeholder="Opisz wpływ inwestycji na miasto / mieszkańców..." className="min-h-[80px] resize-none text-sm" />
                                    </div>
                                  </div>
                                </div>

                                {/* C. Relacje słownikowe */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">C. Relacje słownikowe</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <RelationMultiSelect label="Inwestycje powiązane" values={form.investment?.investmentIds ?? []} onChange={(next) => updateInvestment({ investmentIds: next })} options={investmentEntityOptions.investments} placeholder="Szukaj inwestycji" />
                                    <RelationMultiSelect label="Wykonawcy" values={form.investment?.contractorIds ?? []} onChange={(next) => updateInvestment({ contractorIds: next })} options={investmentEntityOptions.contractors} placeholder="Szukaj wykonawcy" />
                                    <RelationMultiSelect label="Lokalizacje" values={form.investment?.locationIds ?? []} onChange={(next) => updateInvestment({ locationIds: next })} options={investmentEntityOptions.locations} placeholder="Szukaj lokalizacji" />
                                    <RelationMultiSelect label="Typy inwestycji" values={form.investment?.typeIds ?? []} onChange={(next) => updateInvestment({ typeIds: next })} options={investmentEntityOptions.types} placeholder="Szukaj typu" />
                                    <RelationMultiSelect label="Etapy" values={form.investment?.phaseIds ?? []} onChange={(next) => updateInvestment({ phaseIds: next })} options={investmentEntityOptions.phases} placeholder="Szukaj etapu" />
                                    <RelationMultiSelect label="Statusy" values={form.investment?.statusIds ?? []} onChange={(next) => updateInvestment({ statusIds: next })} options={investmentEntityOptions.statuses} placeholder="Szukaj statusu" />
                                  </div>
                                </div>

                                {/* D. Timeline inwestycji */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">D. Harmonogram / timeline</p>
                                  <div className="space-y-2">
                                    {(form.investment?.timeline ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak wpisów w harmonogramie</p>}
                                    {(form.investment?.timeline ?? []).map((item, idx) => (
                                      <div key={item.id} className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-medium text-muted-foreground">Etap #{idx + 1}</span>
                                          <button type="button" onClick={() => { const next = (form.investment?.timeline ?? []).filter((_, i) => i !== idx); updateInvestment({ timeline: next.length ? next : undefined }); }} className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground"><Trash2 className="w-3 h-3" /></button>
                                        </div>
                                        <div className="grid gap-2 md:grid-cols-2">
                                          <Input value={item.date} onChange={e => { const next = [...(form.investment?.timeline ?? [])]; next[idx] = { ...next[idx], date: e.target.value }; updateInvestment({ timeline: next }); }} placeholder="Data (np. 2025-06-01)" className="h-8 text-xs" />
                                          <select value={item.status} onChange={e => { const next = [...(form.investment?.timeline ?? [])]; next[idx] = { ...next[idx], status: e.target.value as "completed" | "current" | "upcoming" }; updateInvestment({ timeline: next }); }} className="h-8 rounded-md border border-input bg-background px-2 text-xs">
                                            <option value="completed">Zakończony</option>
                                            <option value="current">W trakcie</option>
                                            <option value="upcoming">Planowany</option>
                                          </select>
                                          <Input value={item.title} onChange={e => { const next = [...(form.investment?.timeline ?? [])]; next[idx] = { ...next[idx], title: e.target.value }; updateInvestment({ timeline: next }); }} placeholder="Tytuł etapu" className="h-8 text-xs md:col-span-2" />
                                          <Textarea value={item.description ?? ""} onChange={e => { const next = [...(form.investment?.timeline ?? [])]; next[idx] = { ...next[idx], description: e.target.value }; updateInvestment({ timeline: next }); }} placeholder="Opis etapu (opcjonalnie)" className="min-h-[60px] resize-none text-xs md:col-span-2" />
                                        </div>
                                      </div>
                                    ))}
                                    <button type="button" onClick={() => { const newItem = { id: `inv-tl-${Date.now()}`, date: "", title: "", description: "", status: "upcoming" as const }; updateInvestment({ timeline: [...(form.investment?.timeline ?? []), newItem] }); }} className="w-full h-8 border border-dashed border-border rounded-md text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors flex items-center justify-center gap-1.5">
                                      <Plus className="w-3 h-3" /> Dodaj etap harmonogramu
                                    </button>
                                  </div>
                                </div>

                                {/* E. Materiały wizualne */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">E. Materiały wizualne (przed / po)</p>
                                  <div className="space-y-3">
                                    {/* Zdjęcia przed */}
                                    <div>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <Label className="text-xs">Zdjęcia — stan przed</Label>
                                        <button type="button" onClick={() => updateInvestment({ beforeImages: [...(form.investment?.beforeImages ?? []), ""] })} className="text-xs text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" />Dodaj URL</button>
                                      </div>
                                      {(form.investment?.beforeImages ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak zdjęć</p>}
                                      {(form.investment?.beforeImages ?? []).map((url, idx) => (
                                        <div key={idx} className="flex gap-1.5 mb-1.5">
                                          <Input value={url} onChange={e => { const next = [...(form.investment?.beforeImages ?? [])]; next[idx] = e.target.value; updateInvestment({ beforeImages: next }); }} placeholder="https://... (URL zdjęcia)" className="h-8 text-sm flex-1" />
                                          <button type="button" onClick={() => { const next = (form.investment?.beforeImages ?? []).filter((_, i) => i !== idx); updateInvestment({ beforeImages: next.length ? next : undefined }); }} className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      ))}
                                    </div>
                                    {/* Zdjęcia po */}
                                    <div>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <Label className="text-xs">Zdjęcia — stan po</Label>
                                        <button type="button" onClick={() => updateInvestment({ afterImages: [...(form.investment?.afterImages ?? []), ""] })} className="text-xs text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" />Dodaj URL</button>
                                      </div>
                                      {(form.investment?.afterImages ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak zdjęć</p>}
                                      {(form.investment?.afterImages ?? []).map((url, idx) => (
                                        <div key={idx} className="flex gap-1.5 mb-1.5">
                                          <Input value={url} onChange={e => { const next = [...(form.investment?.afterImages ?? [])]; next[idx] = e.target.value; updateInvestment({ afterImages: next }); }} placeholder="https://... (URL zdjęcia)" className="h-8 text-sm flex-1" />
                                          <button type="button" onClick={() => { const next = (form.investment?.afterImages ?? []).filter((_, i) => i !== idx); updateInvestment({ afterImages: next.length ? next : undefined }); }} className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* ── NASZE DZIAŁANIA ── */}
                            {isOurActionsCategory && (
                              <div className="space-y-5">

                                {/* A. Klasyfikacja */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">A. Klasyfikacja</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Typ działania</Label>
                                      <select value={form.ourActions?.actionType ?? "akcja"} onChange={e => updateOurActions({ actionType: e.target.value as ArticleOurActionsDraft["actionType"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                        <option value="akcja">Akcja</option>
                                        <option value="projekt">Projekt</option>
                                        <option value="kampania">Kampania</option>
                                        <option value="wspolpraca">Współpraca</option>
                                      </select>
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Status działania</Label>
                                      <select value={form.ourActions?.actionStatus ?? "aktywna"} onChange={e => updateOurActions({ actionStatus: e.target.value as ArticleOurActionsDraft["actionStatus"] })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                        <option value="aktywna">Aktywna</option>
                                        <option value="planowana">Planowana</option>
                                        <option value="zakonczona">Zakończona</option>
                                      </select>
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Typ działania z bazy</Label>
                                      <RelationSingleSelect value={form.ourActions?.actionTypeId} onChange={(value) => updateOurActions({ actionTypeId: value })} options={actionEntityOptions.actionTypes} placeholder="Wybierz typ działania" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Data startu</Label>
                                      <Input value={form.ourActions?.startDate ?? ""} onChange={e => updateOurActions({ startDate: e.target.value })} placeholder="np. 2025-01-01" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Data zakończenia</Label>
                                      <Input value={form.ourActions?.endDate ?? ""} onChange={e => updateOurActions({ endDate: e.target.value })} placeholder="np. 2025-06-30" className="h-9 text-sm" />
                                    </div>
                                  </div>
                                </div>

                                {/* B. Dane redakcyjne */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">B. Dane redakcyjne</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Uczestnicy / skala</Label>
                                      <Input value={form.ourActions?.participants ?? ""} onChange={e => updateOurActions({ participants: e.target.value })} placeholder="np. 500 uczestników, 20 szkół" className="h-9 text-sm" />
                                    </div>
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Rezultaty działań</Label>
                                      <Textarea value={form.ourActions?.results ?? ""} onChange={e => updateOurActions({ results: e.target.value })} placeholder="Opisz osiągnięte rezultaty..." className="min-h-[80px] resize-none text-sm" />
                                    </div>
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Wpływ / efekt społeczny</Label>
                                      <Textarea value={form.ourActions?.impact ?? ""} onChange={e => updateOurActions({ impact: e.target.value })} placeholder="Opisz wpływ na społeczność..." className="min-h-[80px] resize-none text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Tekst CTA</Label>
                                      <Input value={form.ourActions?.ctaLabel ?? ""} onChange={e => updateOurActions({ ctaLabel: e.target.value })} placeholder="np. Dołącz do akcji" className="h-9 text-sm" />
                                    </div>
                                    <div>
                                      <Label className="text-xs mb-1.5 block">Link CTA</Label>
                                      <Input value={form.ourActions?.ctaUrl ?? ""} onChange={e => updateOurActions({ ctaUrl: e.target.value })} placeholder="https://..." className="h-9 text-sm" />
                                    </div>
                                    <div className="md:col-span-2">
                                      <Label className="text-xs mb-1.5 block">Link do wideo / embed</Label>
                                      <Input value={form.ourActions?.videoUrl ?? ""} onChange={e => updateOurActions({ videoUrl: e.target.value })} placeholder="https://youtube.com/..." className="h-9 text-sm" />
                                    </div>
                                  </div>
                                </div>

                                {/* C. Relacje */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">C. Relacje</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    <RelationMultiSelect label="Partnerzy" values={form.ourActions?.partnerIds ?? []} onChange={(next) => updateOurActions({ partnerIds: next })} options={actionEntityOptions.partners} placeholder="Szukaj partnera" />
                                    <RelationMultiSelect label="Projekty" values={form.ourActions?.projectIds ?? []} onChange={(next) => updateOurActions({ projectIds: next })} options={actionEntityOptions.projects} placeholder="Szukaj projektu" />
                                    <RelationMultiSelect label="Kampanie" values={form.ourActions?.campaignIds ?? []} onChange={(next) => updateOurActions({ campaignIds: next })} options={actionEntityOptions.campaigns} placeholder="Szukaj kampanii" />
                                    <RelationMultiSelect label="Wyniki / efekty" values={form.ourActions?.resultIds ?? []} onChange={(next) => updateOurActions({ resultIds: next })} options={actionEntityOptions.results} placeholder="Szukaj efektu" />
                                  </div>
                                </div>

                                {/* D. Milestones */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">D. Milestones / kamienie milowe</p>
                                  <div className="space-y-2">
                                    {(form.ourActions?.milestones ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak kamieni milowych</p>}
                                    {(form.ourActions?.milestones ?? []).map((item, idx) => (
                                      <div key={item.id} className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-medium text-muted-foreground">Milestone #{idx + 1}</span>
                                          <button type="button" onClick={() => { const next = (form.ourActions?.milestones ?? []).filter((_, i) => i !== idx); updateOurActions({ milestones: next.length ? next : undefined }); }} className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground"><Trash2 className="w-3 h-3" /></button>
                                        </div>
                                        <div className="grid gap-2 md:grid-cols-2">
                                          <Input value={item.date} onChange={e => { const next = [...(form.ourActions?.milestones ?? [])]; next[idx] = { ...next[idx], date: e.target.value }; updateOurActions({ milestones: next }); }} placeholder="Data" className="h-8 text-xs" />
                                          <Input value={item.title} onChange={e => { const next = [...(form.ourActions?.milestones ?? [])]; next[idx] = { ...next[idx], title: e.target.value }; updateOurActions({ milestones: next }); }} placeholder="Tytuł" className="h-8 text-xs" />
                                          <Textarea value={item.description ?? ""} onChange={e => { const next = [...(form.ourActions?.milestones ?? [])]; next[idx] = { ...next[idx], description: e.target.value }; updateOurActions({ milestones: next }); }} placeholder="Opis (opcjonalnie)" className="min-h-[60px] resize-none text-xs md:col-span-2" />
                                          <Input value={item.imageUrl ?? ""} onChange={e => { const next = [...(form.ourActions?.milestones ?? [])]; next[idx] = { ...next[idx], imageUrl: e.target.value }; updateOurActions({ milestones: next }); }} placeholder="URL zdjęcia (opcjonalnie)" className="h-8 text-xs md:col-span-2" />
                                        </div>
                                      </div>
                                    ))}
                                    <button type="button" onClick={() => { const newItem = { id: `ms-${Date.now()}`, date: "", title: "", description: "", imageUrl: "" }; updateOurActions({ milestones: [...(form.ourActions?.milestones ?? []), newItem] }); }} className="w-full h-8 border border-dashed border-border rounded-md text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors flex items-center justify-center gap-1.5">
                                      <Plus className="w-3 h-3" /> Dodaj milestone
                                    </button>
                                  </div>
                                </div>

                                {/* E. Galeria */}
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5 border-b border-border pb-1">E. Galeria</p>
                                  <div className="space-y-2">
                                    {(form.ourActions?.gallery ?? []).length === 0 && <p className="text-xs text-muted-foreground italic">Brak zdjęć w galerii</p>}
                                    {(form.ourActions?.gallery ?? []).map((url, idx) => (
                                      <div key={idx} className="flex gap-1.5">
                                        <Input value={url} onChange={e => { const next = [...(form.ourActions?.gallery ?? [])]; next[idx] = e.target.value; updateOurActions({ gallery: next }); }} placeholder="URL zdjęcia" className="h-8 text-sm flex-1" />
                                        <button type="button" onClick={() => { const next = (form.ourActions?.gallery ?? []).filter((_, i) => i !== idx); updateOurActions({ gallery: next.length ? next : undefined }); }} className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-50 hover:text-red-600 text-muted-foreground"><Trash2 className="w-3.5 h-3.5" /></button>
                                      </div>
                                    ))}
                                    <button type="button" onClick={() => updateOurActions({ gallery: [...(form.ourActions?.gallery ?? []), ""] })} className="w-full h-8 border border-dashed border-border rounded-md text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors flex items-center justify-center gap-1.5">
                                      <Plus className="w-3 h-3" /> Dodaj zdjęcie do galerii
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                          </div>
                        </CollapsibleSection>
                      )}

                      <CollapsibleSection title="Zespół redakcyjny" defaultOpen={true}>
                        <div className="grid gap-3 md:grid-cols-2">
                          <div>
                            <Label className="text-xs mb-1.5 block">Autor</Label>
                            <AuthorAutocomplete value={form.author} onChange={v => set("author", v)} />
                          </div>
                          <div>
                            <Label className="text-xs mb-1.5 block">Współautor</Label>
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
                        </div>

                        <div className="mt-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs">Kolejni współautorzy</Label>
                          </div>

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

                          {showCoauthor2 && (showCoauthor3 ? (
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
                          ))}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {!showCorrector && (
                            <button type="button" onClick={() => setShowCorrector(true)} className="text-[11px] text-muted-foreground transition-colors hover:text-foreground">
                              Korekta
                            </button>
                          )}
                          {!showPublisher && (
                            <button type="button" onClick={() => setShowPublisher(true)} className="text-[11px] text-muted-foreground transition-colors hover:text-foreground">
                              Wydawca
                            </button>
                          )}
                        </div>

                        {showCorrector && (
                          <div className="mt-2">
                            <Label className="text-xs mb-1.5 block">Korektor</Label>
                            <AuthorAutocomplete value={form.corrector ?? ""} onChange={v => set("corrector", v)} placeholder="Korektor (opcjonalnie)" />
                          </div>
                        )}

                        {showPublisher && (
                          <div className="mt-2">
                            <Label className="text-xs mb-1.5 block">Wydawca</Label>
                            <AuthorAutocomplete value={form.publisher ?? ""} onChange={v => set("publisher", v)} placeholder="Wydawca (opcjonalnie)" />
                          </div>
                        )}
                      </CollapsibleSection>

                      <CollapsibleSection title="SEO i Meta Dane" defaultOpen={false}>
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
                    </div>

                    <div className="space-y-4">
                      <CollapsibleSection title="Etykiety i wyróżnienia" defaultOpen={true} badge={activeLabelsCount > 0 ? String(activeLabelsCount) : undefined}>
                        <div className="space-y-4">
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { key: "labelUrgent", label: "PILNE", color: "bg-red-100 text-red-700 border-red-200" },
                              { key: "labelImportant", label: "WAŻNE", color: "bg-orange-100 text-orange-700 border-orange-200" },
                              { key: "labelOurNews", label: "NASZA", color: "bg-blue-100 text-blue-700 border-blue-200" },
                              { key: "labelMustKnow", label: "MUSISZ WIEDZIEĆ", color: "bg-purple-100 text-purple-700 border-purple-200" },
                              { key: "labelAuthorArticle", label: "ARTYKUŁ AUTORA", color: "bg-teal-100 text-teal-700 border-teal-200" },
                              { key: "label18Plus", label: "18+", color: "bg-rose-100 text-rose-700 border-rose-200" },
                            ].map(({ key, label, color }) => (
                              <button key={key} type="button" onClick={() => set(key as keyof ArticleType, !(form as any)[key])}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold border-2 transition-all ${(form as any)[key] ? color + " border-current" : "bg-muted text-muted-foreground border-border hover:border-border/80"}`}
                              >{label}</button>
                            ))}
                          </div>

                          <div className="space-y-2">
                            {[
                              { key: "featured", label: "Wyróżniony artykuł", desc: "Pokaż w sekcji wyróżnionych" },
                              { key: "isPatronage", label: "Patronat medialny", desc: "Dodaj oznaczenie patronatu" },
                            ].map(({ key, label, desc }) => (
                              <div key={key} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 px-3 py-2.5">
                                <div>
                                  <p className="text-xs font-semibold text-foreground">{label}</p>
                                  <p className="text-xs text-muted-foreground">{desc}</p>
                                </div>
                                <Switch checked={(form as any)[key] ?? false} onCheckedChange={v => set(key as keyof ArticleType, v)} />
                              </div>
                            ))}
                          </div>
                        </div>
                      </CollapsibleSection>

                      <CollapsibleSection title="Tagi" defaultOpen={true}>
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

                      <CollapsibleSection title="Informacja Stopki" defaultOpen={false}>
                        <Textarea value={form.footerInfo ?? ""} onChange={e => set("footerInfo", e.target.value)} placeholder="Dodatkowe informacje w stopce artykułu..." className="min-h-[70px] resize-none text-sm" />
                      </CollapsibleSection>
                    </div>
                  </div>
                )}

                {bottomTab === "appearance" && (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_0.9fr]">
                    <CollapsibleSection title="Tożsamość wizualna artykułu" defaultOpen={true}>
                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <Label className="text-xs mb-1.5 block">Styl stopki autora</Label>
                          <div className="grid gap-2">
                            {[
                              { value: "graphic", label: "Stopka autora", desc: "Nowoczesna karta pod artykułem" },
                              { value: "business", label: "Wizytówkowa", desc: "Formalny układ ekspercki" },
                              { value: "classic", label: "Klasyczna", desc: "Mocniejsza, editorialowa stopka" },
                              { value: "none", label: "Bez stopki", desc: "Ukryj moduł autora" },
                            ].map(opt => {
                              const isSelected = (form.authorFooterStyle ?? "graphic") === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => set("authorFooterStyle", opt.value)}
                                  className={`rounded-xl border p-3 text-left transition-all ${
                                    isSelected ? "border-primary bg-primary/5" : "border-border bg-background hover:border-primary/30 hover:bg-muted/20"
                                  }`}
                                >
                                  <p className={`text-xs font-semibold ${isSelected ? "text-primary" : "text-foreground"}`}>{opt.label}</p>
                                  <p className="mt-1 text-[11px] text-muted-foreground">{opt.desc}</p>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <Label className="text-xs mb-1.5 block">Informacja w stopce</Label>
                          <Textarea value={form.footerInfo ?? ""} onChange={e => set("footerInfo", e.target.value)} placeholder="Dodatkowe informacje w stopce artykułu..." className="min-h-[170px] resize-none text-sm" />
                        </div>
                      </div>
                    </CollapsibleSection>

                    <CollapsibleSection title="Podgląd stopki autora" defaultOpen={true}>
                      {form.author && (form.authorFooterStyle ?? "graphic") !== "none" ? (
                        <div className="pointer-events-none opacity-95">
                          <AuthorFooterCard
                            authorName={form.author}
                            coauthorName={form.coauthor}
                            coauthor2={form.coauthor2}
                            coauthor3={form.coauthor3}
                            style={form.authorFooterStyle as "graphic" | "business" | "classic" | "none" | undefined}
                          />
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-xs text-muted-foreground">
                          Dodaj autora i wybierz styl, aby zobaczyć podgląd stopki.
                        </div>
                      )}
                    </CollapsibleSection>
                  </div>
                )}

                {bottomTab === "layout" && (
                  <LayoutTab form={form} set={set} />
                )}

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

                {bottomTab === "additional" && (
                  <div className="grid grid-cols-1 gap-4">
                    <CollapsibleSection title="Ankieta" defaultOpen={true}>
                      <div className="space-y-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => set("poll", form.poll?.enabled ? { ...form.poll, enabled: false } : { ...(form.poll ?? createDefaultPoll()), enabled: true })}
                          className={`w-full justify-center ${form.poll?.enabled ? "border-primary/30 bg-primary/5 text-primary hover:bg-primary/10" : ""}`}
                        >
                          <Plus className="w-4 h-4 mr-1.5" />
                          {form.poll?.enabled ? "Ankieta: Włączona" : "Ankieta: Dodaj"}
                        </Button>

                        {(form.poll?.enabled || form.poll?.title) && form.poll && (
                          <PollEditor
                            poll={form.poll}
                            articleContent={form.content}
                            onChange={(next) => set("poll", next)}
                          />
                        )}
                      </div>
                    </CollapsibleSection>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <CollapsibleSection title="Aktualizacja publikacji" defaultOpen={true}>
                      <div>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={togglePublicationUpdates}
                          className={`w-full justify-center ${form.showUpdates ? "border-primary/30 bg-primary/5 text-primary hover:bg-primary/10" : ""}`}
                        >
                          <Plus className="w-4 h-4 mr-1.5" />
                          {form.showUpdates ? "Aktualizacje publikacji: Wyłącz" : "Aktualizacje publikacji: Włącz"}
                        </Button>
                      </div>
                    </CollapsibleSection>

                    <CollapsibleSection title="Partner / Sponsor" defaultOpen={true}>
                      <div className="space-y-3">
                        <div className="rounded-xl border border-border bg-muted/20 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
                          Karta partnera wyświetla się w górnej części artykułu po prawej stronie. Jeśli dodasz logo, ono zastąpi nazwę. Link prowadzi do strony partnera lub sponsora.
                        </div>
                        <Input value={form.partnerName ?? ""} onChange={e => set("partnerName", e.target.value)} placeholder="Nazwa partnera lub sponsora" className="h-8 text-sm" />
                        <div className="flex gap-1">
                          <Input value={form.partnerUrl ?? ""} onChange={e => set("partnerUrl", e.target.value)} placeholder="URL partnera / sponsora" className="h-8 text-sm flex-1" />
                          {form.partnerUrl && (
                            <a href={form.partnerUrl} target="_blank" rel="noreferrer" className="h-8 w-8 flex items-center justify-center rounded-md border border-border hover:bg-muted transition-colors flex-shrink-0">
                              <ExternalLink className="w-3 h-3 text-muted-foreground" />
                            </a>
                          )}
                        </div>
                        <Input value={form.partnerLogoUrl ?? ""} onChange={e => set("partnerLogoUrl", e.target.value)} placeholder="URL logo partnera" className="h-8 text-sm" />
                        <Input value={form.partnerLabel ?? ""} onChange={e => set("partnerLabel", e.target.value)} placeholder="Etykieta nad kartą, np. Partner artykułu" className="h-8 text-sm" />
                        {(form.partnerName || form.partnerLogoUrl || form.partnerLabel) && (
                          <div className="rounded-[18px] border border-border bg-background p-3">
                            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
                              {form.partnerLabel || "Partner / Sponsor artykułu"}
                            </p>
                            <div className="mt-2 flex items-center gap-3">
                              {form.partnerLogoUrl ? (
                                <img src={form.partnerLogoUrl} alt={form.partnerName || "Partner"} className="max-h-10 max-w-[120px] object-contain" />
                              ) : (
                                <p className="text-sm font-bold text-foreground">{form.partnerName || "Nazwa partnera"}</p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </CollapsibleSection>

                    {!isBydgoszczanieCategory && (
                      <CollapsibleSection title="Osoba / Bohater artykułu" defaultOpen={true}>
                        <Input value={form.personName ?? ""} onChange={e => set("personName", e.target.value)} placeholder="Imię i nazwisko osoby" className="h-8 text-sm" />
                        <p className="text-xs text-muted-foreground mt-1">Wyświetlane w artykułach kategorii Bydgoszczanie</p>
                      </CollapsibleSection>
                    )}

                  </div>
                  </div>
                )}
          </div>
        </section>
      </div>
    </div>
  );
}
