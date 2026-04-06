import {
  Heading2, Heading3, Quote, MessageSquare, Info, ShieldCheck,
  List, ListOrdered, BookmarkPlus, Clock, BarChart2, Minus,
  Image, Link2, Code, Bold, Table,
} from "lucide-react";

export const CONTENT_BLOCKS = [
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

export const DEFAULT_ARTICLE_ELEMENTS = [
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
