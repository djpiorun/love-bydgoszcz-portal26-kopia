import {
  Heading2, Heading3, Quote, MessageSquare, Info, ShieldCheck,
  List, ListOrdered, BookmarkPlus, Clock, BarChart2, Minus,
  Image, Link2, Code, Bold, Table,
} from "lucide-react";

export type ContentBlock = {
  type: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
  group: "struktura" | "formatowanie" | "specjalne" | "media";
};

export const CONTENT_BLOCKS: ContentBlock[] = [
  // Struktura
  { type: "h2", label: "Nagłówek H2", icon: Heading2, desc: "Duży nagłówek sekcji", group: "struktura" },
  { type: "h3", label: "Nagłówek H3", icon: Heading3, desc: "Mniejszy śródtytuł", group: "struktura" },
  { type: "separator", label: "Separator", icon: Minus, desc: "Linia podziału sekcji", group: "struktura" },
  // Formatowanie
  { type: "list", label: "Lista punktowana", icon: List, desc: "Lista z punktami", group: "formatowanie" },
  { type: "orderedlist", label: "Lista numerowana", icon: ListOrdered, desc: "Lista z numerami", group: "formatowanie" },
  { type: "quote", label: "Cytat", icon: Quote, desc: "Blok cytatu", group: "formatowanie" },
  { type: "bold", label: "Wyróżnienie", icon: Bold, desc: "Pogrubiony akapit", group: "formatowanie" },
  { type: "code", label: "Kod", icon: Code, desc: "Blok kodu lub instrukcji", group: "formatowanie" },
  // Specjalne bloki redakcyjne
  { type: "expertquote", label: "Cytat eksperta", icon: MessageSquare, desc: "Wyróżniony cytat z podpisem", group: "specjalne" },
  { type: "info_box", label: "Ramka info", icon: Info, desc: "Kontekst lub wyjaśnienie", group: "specjalne" },
  { type: "official_note", label: "Stanowisko", icon: ShieldCheck, desc: "Komunikat urzędu lub instytucji", group: "specjalne" },
  { type: "key_points", label: "Kluczowe punkty", icon: BookmarkPlus, desc: "Najważniejsze wnioski w ramce", group: "specjalne" },
  { type: "timeline", label: "Oś czasu", icon: Clock, desc: "Chronologia wydarzeń", group: "specjalne" },
  { type: "stats_grid", label: "Statystyki", icon: BarChart2, desc: "Siatka z liczbami i wskaźnikami", group: "specjalne" },
  { type: "table_info", label: "Tabela danych", icon: Table, desc: "Tabela z danymi", group: "specjalne" },
  // Media
  { type: "image", label: "Zdjęcie", icon: Image, desc: "Wstaw zdjęcie z URL", group: "media" },
  { type: "link", label: "Link", icon: Link2, desc: "Wstaw hiperłącze", group: "media" },
];

export const CONTENT_BLOCK_GROUPS: { key: ContentBlock["group"]; label: string }[] = [
  { key: "struktura", label: "Struktura" },
  { key: "formatowanie", label: "Formatowanie" },
  { key: "specjalne", label: "Bloki redakcyjne" },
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