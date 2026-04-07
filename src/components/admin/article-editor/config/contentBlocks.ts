import {
  Heading2, Heading3, Quote, MessageSquare, Info, ShieldCheck,
  List, ListOrdered, BookmarkPlus, Clock, BarChart2, Minus,
  Image, Link2, Code, Bold, Table,
  HelpCircle, ThumbsUp, AlertTriangle, Layers, MousePointerClick,
  BookOpen, CheckSquare, Images, Video, TrendingUp, SeparatorHorizontal,
} from "lucide-react";

export type ContentBlock = {
  type: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
  group: "struktura" | "formatowanie" | "redakcyjne" | "dane" | "media";
  color?: string; // tailwind bg color class for icon bg
};

export const CONTENT_BLOCKS: ContentBlock[] = [
  // Struktura
  { type: "h2", label: "Nagłówek H2", icon: Heading2, desc: "Duży nagłówek nowej sekcji", group: "struktura", color: "bg-blue-50 dark:bg-blue-950/40" },
  { type: "h3", label: "Nagłówek H3", icon: Heading3, desc: "Śródtytuł rozwijający wątek", group: "struktura", color: "bg-blue-50 dark:bg-blue-950/40" },
  { type: "separator", label: "Separator", icon: Minus, desc: "Linia podziału między sekcjami", group: "struktura", color: "bg-slate-50 dark:bg-slate-900/40" },
  { type: "separator_label", label: "Separator z etykietą", icon: SeparatorHorizontal, desc: "Linia z tekstem 'Kontynuacja'", group: "struktura", color: "bg-slate-50 dark:bg-slate-900/40" },
  // Formatowanie
  { type: "quote", label: "Cytat", icon: Quote, desc: "Mocny cytat wyróżniony w tekście", group: "formatowanie", color: "bg-violet-50 dark:bg-violet-950/40" },
  { type: "pullquote_large", label: "Cytat duży", icon: Quote, desc: "Duży cytat otwierający sekcję", group: "formatowanie", color: "bg-violet-50 dark:bg-violet-950/40" },
  { type: "bold", label: "Wyróżnienie", icon: Bold, desc: "Pogrubiony akapit z kluczową informacją", group: "formatowanie", color: "bg-amber-50 dark:bg-amber-950/40" },
  { type: "list", label: "Lista punktowana", icon: List, desc: "Fakty, cechy, kroki — lista z punktami", group: "formatowanie", color: "bg-slate-50 dark:bg-slate-900/40" },
  { type: "orderedlist", label: "Lista numerowana", icon: ListOrdered, desc: "Kolejność, etapy — lista z numerami", group: "formatowanie", color: "bg-slate-50 dark:bg-slate-900/40" },
  { type: "checklist", label: "Checklista", icon: CheckSquare, desc: "Lista zadań lub kroków do wykonania", group: "formatowanie", color: "bg-green-50 dark:bg-green-950/40" },
  { type: "code", label: "Kod / instrukcja", icon: Code, desc: "Blok kodu lub instrukcja techniczna", group: "formatowanie", color: "bg-slate-50 dark:bg-slate-900/40" },
  // Redakcyjne
  { type: "expertquote", label: "Cytat eksperta", icon: MessageSquare, desc: "Wyróżniony cytat z podpisem i funkcją", group: "redakcyjne", color: "bg-teal-50 dark:bg-teal-950/40" },
  { type: "info_box", label: "Ramka informacyjna", icon: Info, desc: "Kontekst, definicja lub wyjaśnienie", group: "redakcyjne", color: "bg-blue-50 dark:bg-blue-950/40" },
  { type: "alert", label: "Ostrzeżenie / Alert", icon: AlertTriangle, desc: "Ważna informacja wymagająca uwagi", group: "redakcyjne", color: "bg-orange-50 dark:bg-orange-950/40" },
  { type: "official_note", label: "Stanowisko instytucji", icon: ShieldCheck, desc: "Komunikat urzędu, rzecznika lub partnera", group: "redakcyjne", color: "bg-blue-50 dark:bg-blue-950/40" },
  { type: "context_box", label: "Kontekst", icon: Layers, desc: "Tło historyczne lub szerszy kontekst tematu", group: "redakcyjne", color: "bg-slate-50 dark:bg-slate-900/40" },
  { type: "key_points", label: "Kluczowe punkty", icon: BookmarkPlus, desc: "Najważniejsze wnioski w czytelnej ramce", group: "redakcyjne", color: "bg-green-50 dark:bg-green-950/40" },
  { type: "faq", label: "FAQ", icon: HelpCircle, desc: "Pytania i odpowiedzi — najczęstsze wątpliwości", group: "redakcyjne", color: "bg-indigo-50 dark:bg-indigo-950/40" },
  { type: "pros_cons", label: "Plusy i minusy", icon: ThumbsUp, desc: "Zestawienie zalet i wad w dwóch kolumnach", group: "redakcyjne", color: "bg-emerald-50 dark:bg-emerald-950/40" },
  // Dane
  { type: "numbers", label: "Kluczowe liczby", icon: TrendingUp, desc: "Duże liczby z opisami — kluczowe dane", group: "dane", color: "bg-indigo-50 dark:bg-indigo-950/40" },
  { type: "stats_grid", label: "Statystyki", icon: BarChart2, desc: "Siatka z liczbami i wskaźnikami", group: "dane", color: "bg-indigo-50 dark:bg-indigo-950/40" },
  { type: "timeline", label: "Oś czasu", icon: Clock, desc: "Chronologia wydarzeń z datami i opisami", group: "dane", color: "bg-purple-50 dark:bg-purple-950/40" },
  { type: "table_info", label: "Tabela danych", icon: Table, desc: "Tabela — porównania, zestawienia", group: "dane", color: "bg-slate-50 dark:bg-slate-900/40" },
  // Media i linkowanie
  { type: "image", label: "Zdjęcie", icon: Image, desc: "Zdjęcie z podpisem i źródłem", group: "media", color: "bg-rose-50 dark:bg-rose-950/40" },
  { type: "image_wide", label: "Zdjęcie szerokie", icon: Images, desc: "Zdjęcie na pełną szerokość kolumny", group: "media", color: "bg-rose-50 dark:bg-rose-950/40" },
  { type: "embed_video", label: "Wideo (YouTube/Vimeo)", icon: Video, desc: "Osadź film z YouTube lub Vimeo", group: "media", color: "bg-red-50 dark:bg-red-950/40" },
  { type: "readmore", label: "Czytaj też", icon: BookOpen, desc: "Polecany artykuł lub materiał powiązany", group: "media", color: "bg-slate-50 dark:bg-slate-900/40" },
  { type: "cta", label: "Przycisk CTA", icon: MousePointerClick, desc: "Wezwanie do działania z linkiem", group: "media", color: "bg-primary/5" },
  { type: "link", label: "Link / karta", icon: Link2, desc: "Hiperłącze lub karta z linkiem do źródła", group: "media", color: "bg-slate-50 dark:bg-slate-900/40" },
];

export const CONTENT_BLOCK_GROUPS: { key: ContentBlock["group"]; label: string; color: string }[] = [
  { key: "struktura", label: "Struktura", color: "text-blue-600 dark:text-blue-400" },
  { key: "formatowanie", label: "Formatowanie", color: "text-violet-600 dark:text-violet-400" },
  { key: "redakcyjne", label: "Bloki redakcyjne", color: "text-teal-600 dark:text-teal-400" },
  { key: "dane", label: "Dane i analityka", color: "text-indigo-600 dark:text-indigo-400" },
  { key: "media", label: "Media i linkowanie", color: "text-rose-600 dark:text-rose-400" },
];

export const DEFAULT_ARTICLE_ELEMENTS = [
  { id: "image", label: "Zdjęcie główne", icon: "IMG", enabled: true, locked: false },
  { id: "author", label: "Autor", icon: "AU", enabled: true, locked: false },
  { id: "excerpt", label: "Lead / zajawka", icon: "¶", enabled: true, locked: false },
  { id: "content", label: "Treść artykułu", icon: "TXT", enabled: true, locked: true },
  { id: "source", label: "Źródło", icon: "SRC", enabled: true, locked: false },
  { id: "expert_quote", label: "Cytat eksperta", icon: "\"\"", enabled: true, locked: false },
  { id: "updates", label: "Aktualizacje", icon: "UPD", enabled: true, locked: false },
  { id: "patronage", label: "Patronat", icon: "PAT", enabled: true, locked: false },
  { id: "partner", label: "Partner", icon: "PRT", enabled: true, locked: false },
  { id: "tags", label: "Tagi", icon: "#", enabled: true, locked: false },
  { id: "bibliography", label: "Bibliografia / Źródła", icon: "BIB", enabled: true, locked: false },
  { id: "comments", label: "Komentarze", icon: "CMT", enabled: true, locked: false },
];