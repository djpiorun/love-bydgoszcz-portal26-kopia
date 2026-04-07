import {
  Heading2, Heading3, Quote, MessageSquare, Info, ShieldCheck,
  List, ListOrdered, BookmarkPlus, Clock, BarChart2, Minus,
  Image, Link2, Code, Bold, Table,
  HelpCircle, ThumbsUp, AlertTriangle, Layers, MousePointerClick,
  BookOpen, CheckSquare, Images, Video, Hash, TrendingUp,
} from "lucide-react";

export type ContentBlock = {
  type: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
  group: "struktura" | "formatowanie" | "specjalne" | "media" | "nowe";
};

export const CONTENT_BLOCKS: ContentBlock[] = [
  // Struktura
  { type: "h2", label: "Nagłówek H2", icon: Heading2, desc: "Duży nagłówek sekcji artykułu", group: "struktura" },
  { type: "h3", label: "Nagłówek H3", icon: Heading3, desc: "Mniejszy śródtytuł rozwijający temat", group: "struktura" },
  { type: "separator", label: "Separator", icon: Minus, desc: "Linia podziału między sekcjami", group: "struktura" },
  { type: "separator_label", label: "Separator z podpisem", icon: Minus, desc: "Linia z etykietą 'Kontynuacja'", group: "struktura" },
  // Formatowanie
  { type: "list", label: "Lista punktowana", icon: List, desc: "Lista z punktami — fakty, cechy, kroki", group: "formatowanie" },
  { type: "orderedlist", label: "Lista numerowana", icon: ListOrdered, desc: "Lista z numerami — kolejność, etapy", group: "formatowanie" },
  { type: "checklist", label: "Checklista", icon: CheckSquare, desc: "Lista zadań lub kroków do wykonania", group: "formatowanie" },
  { type: "quote", label: "Pull quote", icon: Quote, desc: "Mocny cytat wyróżniony w tekście", group: "formatowanie" },
  { type: "pullquote_large", label: "Pull quote duży", icon: Quote, desc: "Duży cytat otwierający sekcję", group: "formatowanie" },
  { type: "bold", label: "Wyróżnienie", icon: Bold, desc: "Pogrubiony akapit z kluczową informacją", group: "formatowanie" },
  { type: "code", label: "Kod / instrukcja", icon: Code, desc: "Blok kodu, snippet lub instrukcja techniczna", group: "formatowanie" },
  // Bloki redakcyjne
  { type: "expertquote", label: "Cytat eksperta", icon: MessageSquare, desc: "Wyróżniony cytat z podpisem i funkcją", group: "specjalne" },
  { type: "info_box", label: "Ramka info", icon: Info, desc: "Kontekst, definicja lub wyjaśnienie dla czytelnika", group: "specjalne" },
  { type: "official_note", label: "Stanowisko", icon: ShieldCheck, desc: "Komunikat urzędu, instytucji lub rzecznika", group: "specjalne" },
  { type: "key_points", label: "Kluczowe punkty", icon: BookmarkPlus, desc: "Najważniejsze wnioski w czytelnej ramce", group: "specjalne" },
  { type: "timeline", label: "Oś czasu", icon: Clock, desc: "Chronologia wydarzeń z datami i opisami", group: "specjalne" },
  { type: "stats_grid", label: "Statystyki", icon: BarChart2, desc: "Siatka z liczbami, wskaźnikami i danymi", group: "specjalne" },
  { type: "numbers", label: "Najważniejsze liczby", icon: TrendingUp, desc: "Duże liczby z opisami — kluczowe dane", group: "specjalne" },
  { type: "table_info", label: "Tabela danych", icon: Table, desc: "Tabela z danymi — porównania, zestawienia", group: "specjalne" },
  // Nowe bloki redakcyjne
  { type: "faq", label: "FAQ", icon: HelpCircle, desc: "Pytania i odpowiedzi — najczęstsze wątpliwości", group: "nowe" },
  { type: "pros_cons", label: "Plusy i minusy", icon: ThumbsUp, desc: "Zestawienie zalet i wad w dwóch kolumnach", group: "nowe" },
  { type: "alert", label: "Alert / Ostrzeżenie", icon: AlertTriangle, desc: "Ważna informacja lub ostrzeżenie dla czytelnika", group: "nowe" },
  { type: "context_box", label: "Kontekst", icon: Layers, desc: "Tło historyczne lub szerszy kontekst tematu", group: "nowe" },
  { type: "cta", label: "Przycisk CTA", icon: MousePointerClick, desc: "Wezwanie do działania z linkiem i opisem", group: "nowe" },
  { type: "readmore", label: "Czytaj też", icon: BookOpen, desc: "Polecany artykuł lub materiał powiązany", group: "nowe" },
  // Media
  { type: "image", label: "Zdjęcie", icon: Image, desc: "Zdjęcie z podpisem i źródłem fotografii", group: "media" },
  { type: "image_wide", label: "Zdjęcie pełna szerokość", icon: Images, desc: "Zdjęcie rozciągnięte na pełną szerokość", group: "media" },
  { type: "embed_video", label: "Embed video", icon: Video, desc: "Osadź film z YouTube lub Vimeo", group: "media" },
  { type: "link", label: "Link / karta", icon: Link2, desc: "Hiperłącze lub karta z linkiem do źródła", group: "media" },
];

export const CONTENT_BLOCK_GROUPS: { key: ContentBlock["group"]; label: string }[] = [
  { key: "struktura", label: "Struktura" },
  { key: "formatowanie", label: "Formatowanie" },
  { key: "specjalne", label: "Bloki redakcyjne" },
  { key: "nowe", label: "Nowe bloki" },
  { key: "media", label: "Media i linki" },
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