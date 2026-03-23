import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Clock3,
  ExternalLink,
  MapPin,
  Search,
  Sparkles,
  Store,
  Ticket,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  buildDirectoryHref,
  fetchHomepageFeed,
  getHomepageFeedAvailability,
  getPortalReturnUrl,
  type HomepageFeed,
  type HomepageFeedBusiness,
  type HomepageFeedEvent,
  type HomepageFeedPlace,
} from "@/lib/homepage-feed";

type FeedState =
  | { status: "loading"; data: null; error: null }
  | { status: "success"; data: HomepageFeed; error: null }
  | { status: "error"; data: null; error: string };

function formatDate(value?: string) {
  if (!value) {
    return "Termin w katalogu";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Termin w katalogu";
  }

  return date.toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatMonthShort(value?: string | number) {
  if (!value) {
    return "TER";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "TER";
  }

  return date
    .toLocaleDateString("pl-PL", { month: "short" })
    .replace(".", "")
    .toUpperCase();
}

function formatDay(value?: string | number) {
  if (!value) {
    return "--";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "--";
  }

  return date.toLocaleDateString("pl-PL", { day: "2-digit" });
}

function formatTime(value?: string | number) {
  if (!value) {
    return "Godzina w katalogu";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Godzina w katalogu";
  }

  return date.toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatBusinessDate(value: number) {
  return new Date(value).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "short",
  });
}

function formatPrice(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value) || value <= 0) {
    return "Bezpłatne";
  }

  return `${value.toLocaleString("pl-PL")} zł`;
}

function clampDescription(value?: string, fallback = "Szczegóły znajdziesz w katalogu Love Bydgoszcz.") {
  if (!value?.trim()) {
    return fallback;
  }

  return value.trim();
}

function clampMeta(parts: Array<string | undefined>) {
  return parts.filter(Boolean).join(" • ");
}

function getInitials(value?: string) {
  if (!value?.trim()) {
    return "LB";
  }

  return value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getVisualImage(item: { coverImage?: string; imageUrl?: string }) {
  return item.coverImage || item.imageUrl || null;
}

function DirectoryPlaceholder({
  icon: Icon,
  label,
}: {
  icon: typeof CalendarDays;
  label: string;
}) {
  return (
    <div className="flex h-full min-h-56 items-center justify-center bg-[linear-gradient(135deg,rgba(255,255,255,0.15),rgba(255,255,255,0.02)),radial-gradient(circle_at_top,rgba(250,204,21,0.30),transparent_45%),radial-gradient(circle_at_bottom,rgba(56,189,248,0.28),transparent_44%),linear-gradient(135deg,#0f172a,#1e293b)]">
      <div className="flex flex-col items-center gap-3 text-white/90">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur">
          <Icon className="h-7 w-7" />
        </div>
        <span className="text-xs font-bold uppercase tracking-[0.22em]">{label}</span>
      </div>
    </div>
  );
}

function SectionIntro() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4"
    >
      <div className="overflow-hidden rounded-[2rem] border border-slate-200/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(255,248,240,0.98)_52%,rgba(240,249,255,0.98))] p-6 shadow-[0_20px_70px_-42px_rgba(15,23,42,0.45)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-amber-700">
              <Sparkles className="h-3.5 w-3.5" />
              Nowość na homepage
            </div>
            <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
              Katalog miasta zasila portal bez dublowania danych.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Pokazujemy najbliższe wydarzenia, polecane miejsca i nowe firmy bez kopiowania rekordów. Portal zapowiada, katalog pozostaje jedynym źródłem prawdy.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 px-4 py-3 text-sm text-slate-600 backdrop-blur">
            Kliknięcie w kartę zawsze prowadzi do katalogu z parametrem <span className="font-bold text-slate-900">portalReturn</span>.
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function SectionShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">{eyebrow}</p>
          <h3 className="mt-1.5 text-xl font-black tracking-tight text-slate-950">{title}</h3>
          <p className="mt-1.5 max-w-2xl text-sm leading-5 text-slate-600">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function FeedErrorState({ error }: { error: string }) {
  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-white/85 p-6 text-sm text-slate-600 shadow-sm">
      <p className="font-semibold text-slate-900">Katalog jest chwilowo niedostępny.</p>
      <p className="mt-2 leading-6">{error}</p>
    </div>
  );
}

function FeedCta({
  href,
  label,
  className,
}: {
  href: string | null;
  label: string;
  className: string;
}) {
  if (!href) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-400">
        {label}
      </span>
    );
  }

  return (
    <Button asChild className={`h-8 rounded-full border-0 px-3 text-xs shadow-sm ${className}`} size="sm">
      <a href={href}>
        {label}
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </Button>
  );
}

export function HomepageEventCard({ event }: { event: HomepageFeedEvent }) {
  const href = buildDirectoryHref("wydarzenia", event.slug, getPortalReturnUrl());
  const ticketPrice = (event as HomepageFeedEvent & { ticketPrice?: number }).ticketPrice;

  return (
    <article className="group overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white shadow-[0_12px_30px_-24px_rgba(15,23,42,0.24)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_-24px_rgba(15,23,42,0.22)]">
      <div className="relative aspect-[1.32] overflow-hidden bg-slate-950">
        {getVisualImage(event) ? (
          <>
            <img
              src={getVisualImage(event) ?? ""}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />
          </>
        ) : (
          <DirectoryPlaceholder icon={CalendarDays} label="Wydarzenie" />
        )}
        <div className="absolute left-3 top-3 flex min-w-[3.8rem] flex-col items-center rounded-[0.95rem] bg-white/94 px-2.5 py-1.5 text-slate-900 shadow-md">
          <span className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-500">
            {formatMonthShort(event.startDate)}
          </span>
          <span className="text-xl font-black leading-none">{formatDay(event.startDate)}</span>
        </div>
        <div className="absolute right-3 top-3 inline-flex rounded-full bg-indigo-600/90 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-white backdrop-blur">
          {event.category || "Wydarzenie"}
        </div>
      </div>
      <div className="space-y-3 p-4">
        <h4 className="line-clamp-2 text-[1.02rem] font-black leading-[1.2] text-slate-950">{event.title}</h4>
        <div className="rounded-[0.95rem] border border-slate-200 bg-slate-50/90 p-2.5 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5 text-slate-400" />
            <span>{formatDate(event.startDate)} • {formatTime(event.startDate)}</span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            <span className="line-clamp-1">{event.location || "Lokalizacja w katalogu"}</span>
          </div>
        </div>
        <div className="flex items-end justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
              <Ticket className="h-3 w-3" />
              {formatPrice(ticketPrice)}
            </span>
            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
              {event.category || "Kategoria"}
            </span>
          </div>
          <FeedCta
            href={href}
            label="Zobacz wydarzenie"
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-500/95 hover:to-indigo-600/95"
          />
        </div>
      </div>
    </article>
  );
}

export function HomepagePlaceCard({ place }: { place: HomepageFeedPlace }) {
  const href = buildDirectoryHref("miejsca", place.slug, getPortalReturnUrl());
  const subtitle = clampDescription(place.description, "Sprawdź adres i szczegóły miejsca w katalogu.");

  return (
    <article className="group overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white shadow-[0_12px_30px_-24px_rgba(15,23,42,0.24)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_-24px_rgba(15,23,42,0.22)]">
      <div className="relative aspect-[1.3] overflow-hidden bg-slate-950">
        {getVisualImage(place) ? (
          <>
            <img
              src={getVisualImage(place) ?? ""}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/28 to-transparent" />
          </>
        ) : (
          <DirectoryPlaceholder icon={MapPin} label="Miejsce" />
        )}
        <div className="absolute left-3 top-3 inline-flex rounded-full bg-white/92 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-slate-800 backdrop-blur">
          {place.category || "Miejsce"}
        </div>
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <h4 className="line-clamp-2 text-[1.02rem] font-black leading-[1.2]">{place.brandName || place.name}</h4>
          <p className="mt-1 line-clamp-1 text-xs text-white/76">{place.address || "Adres w katalogu"}</p>
        </div>
      </div>
      <div className="space-y-3 p-4">
        <p className="line-clamp-2 text-xs leading-5 text-slate-600">{subtitle}</p>
        <div className="flex items-end justify-between gap-2">
          <p className="line-clamp-1 min-w-0 text-[11px] font-medium text-slate-500">
            {clampMeta([place.category || "Miejsce", place.address])}
          </p>
          <FeedCta
            href={href}
            label="Zobacz miejsce"
            className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-500/95 hover:to-teal-600/95"
          />
        </div>
      </div>
    </article>
  );
}

export function HomepageBusinessCard({ business }: { business: HomepageFeedBusiness }) {
  const href = buildDirectoryHref("firmy", business.slug, getPortalReturnUrl());
  const subtitle = clampDescription(business.description, "Zobacz profil firmy i dane kontaktowe w katalogu.");

  return (
    <article className="group overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white shadow-[0_12px_30px_-24px_rgba(15,23,42,0.24)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_-24px_rgba(15,23,42,0.22)]">
      <div className="relative aspect-[1.35] overflow-hidden bg-slate-950">
        {getVisualImage(business) ? (
          <>
            <img
              src={getVisualImage(business) ?? ""}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/72 via-slate-950/12 to-transparent" />
          </>
        ) : (
          <DirectoryPlaceholder icon={Store} label="Firma" />
        )}
        <div className="absolute left-3 top-3 inline-flex rounded-full bg-white/92 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-slate-800 backdrop-blur">
          {business.category || "Firma"}
        </div>
      </div>
      <div className="space-y-3 p-4">
        <div className="-mt-8 flex items-end gap-2.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border-4 border-white bg-slate-100 shadow-sm">
            {business.imageUrl ? (
              <img src={business.imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="text-xs font-black text-slate-600">{getInitials(business.brandName || business.name)}</span>
            )}
          </div>
          <div className="pb-0.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Nowa firma</p>
            <h4 className="line-clamp-2 text-[1rem] font-black leading-[1.2] text-slate-950">
              {business.brandName || business.name}
            </h4>
          </div>
        </div>
        <p className="line-clamp-1 text-xs font-medium text-slate-500">{business.address || "Adres w katalogu"}</p>
        <p className="line-clamp-2 text-xs leading-5 text-slate-600">{subtitle}</p>
        <div className="flex items-end justify-between gap-2">
          <p className="line-clamp-1 min-w-0 text-[11px] font-medium text-slate-500">
            {clampMeta([business.category || "Firma", `Dodano ${formatBusinessDate(business._creationTime)}`])}
          </p>
          <FeedCta
            href={href}
            label="Zobacz firmę"
            className="bg-gradient-to-r from-fuchsia-500 to-rose-600 text-white hover:from-fuchsia-500/95 hover:to-rose-600/95"
          />
        </div>
      </div>
    </article>
  );
}

function SectionFallback({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white/70 p-6 text-sm text-slate-500">
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="mt-2 leading-6">{description}</p>
    </div>
  );
}

function SectionSkeleton({ cards }: { cards: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: cards }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white/80">
          <Skeleton className="aspect-[1.3] rounded-none" />
          <div className="space-y-2.5 p-4">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-8 w-28 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function normalizeValue(value?: string) {
  return value?.trim().toLocaleLowerCase("pl-PL") ?? "";
}

function matchesCategory(itemCategory: string | undefined, activeCategory: string) {
  if (activeCategory === "Wszystkie") {
    return true;
  }

  return normalizeValue(itemCategory) === normalizeValue(activeCategory);
}

function matchesQuery(values: Array<string | undefined>, query: string) {
  const normalizedQuery = normalizeValue(query);
  if (!normalizedQuery) {
    return true;
  }

  return values.some((value) => normalizeValue(value).includes(normalizedQuery));
}

function SectionFilters({
  categories,
  activeCategory,
  onCategoryChange,
  query,
  onQueryChange,
}: {
  categories: string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  query: string;
  onQueryChange: (value: string) => void;
}) {
  const allCategories = ["Wszystkie", ...categories];

  return (
    <div className="mb-3.5 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
        {allCategories.map((category) => (
          <button
            key={category}
            onClick={() => onCategoryChange(category)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all ${
              activeCategory === category
                ? "bg-slate-900 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <label className="relative block lg:w-52">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Filtruj"
          className="h-8.5 w-full rounded-full border border-slate-200 bg-white pl-8.5 pr-3 text-xs text-slate-700 outline-none transition-colors placeholder:text-slate-400 focus:border-slate-300"
        />
      </label>
    </div>
  );
}

function EventsGrid({ items }: { items: HomepageFeedEvent[] }) {
  if (items.length === 0) {
    return (
      <SectionFallback
        title="Brak najbliższych wydarzeń"
        description="Ta sekcja wróci automatycznie, gdy katalog zwróci najbliższe publiczne wydarzenia."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((event) => (
        <HomepageEventCard key={event._id} event={event} />
      ))}
    </div>
  );
}

function PlacesGrid({ items }: { items: HomepageFeedPlace[] }) {
  if (items.length === 0) {
    return (
      <SectionFallback
        title="Brak polecanych miejsc"
        description="Układ pozostaje stabilny, a sekcja wróci po publikacji miejsc w publicznym feedzie katalogu."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((place) => (
        <HomepagePlaceCard key={place._id} place={place} />
      ))}
    </div>
  );
}

function BusinessesGrid({ items }: { items: HomepageFeedBusiness[] }) {
  if (items.length === 0) {
    return (
      <SectionFallback
        title="Brak nowych firm"
        description="Sekcja pokazuje tylko aktywne, publiczne firmy z katalogu. Gdy feed będzie pusty, portal nie wyświetla błędów."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((business) => (
        <HomepageBusinessCard key={business._id} business={business} />
      ))}
    </div>
  );
}

export default function HomepageDirectoryFeed() {
  const [state, setState] = useState<FeedState>({
    status: "loading",
    data: null,
    error: null,
  });
  const [eventCategory, setEventCategory] = useState("Wszystkie");
  const [placeCategory, setPlaceCategory] = useState("Wszystkie");
  const [businessCategory, setBusinessCategory] = useState("Wszystkie");
  const [eventQuery, setEventQuery] = useState("");
  const [placeQuery, setPlaceQuery] = useState("");
  const [businessQuery, setBusinessQuery] = useState("");
  const availability = getHomepageFeedAvailability();

  useEffect(() => {
    let cancelled = false;

    fetchHomepageFeed()
      .then((data) => {
        if (cancelled) {
          return;
        }
        setState({ status: "success", data, error: null });
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }

        const message =
          error instanceof Error ? error.message : "Nie udało się pobrać publicznego feedu katalogu.";
        setState({ status: "error", data: null, error: message });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const missingEnvVars = [
    !availability.hasDirectoryConvexUrl ? "`VITE_DIRECTORY_CONVEX_URL`" : null,
    !availability.hasDirectoryBaseUrl ? "`VITE_DIRECTORY_BASE_URL`" : null,
  ].filter(Boolean);
  const envErrorMessage =
    missingEnvVars.length > 0
      ? `Brakuje konfiguracji ${missingEnvVars.join(" i ")}, więc portal nie może wykonać pełnego połączenia z katalogiem.`
      : null;
  const errorMessage = envErrorMessage || state.error;
  const feed = state.status === "success" ? state.data : null;
  const filteredEvents =
    feed?.featuredEvents
      .filter((event) => matchesCategory(event.category, eventCategory))
      .filter((event) => matchesQuery([event.title, event.location, event.description], eventQuery))
      .slice(0, 4) ?? [];
  const filteredPlaces =
    feed?.featuredPlaces
      .filter((place) => matchesCategory(place.category, placeCategory))
      .filter((place) => matchesQuery([place.name, place.brandName, place.address, place.description], placeQuery))
      .slice(0, 4) ?? [];
  const filteredBusinesses =
    feed?.newBusinesses
      .filter((business) => matchesCategory(business.category, businessCategory))
      .filter((business) => matchesQuery([business.name, business.brandName, business.address, business.description], businessQuery))
      .slice(0, 6) ?? [];

  return (
    <div className="relative bg-[linear-gradient(180deg,rgba(255,255,255,0),rgba(255,250,245,0.82)_20%,rgba(248,250,252,0.96)_100%)]">
      <SectionIntro />

      <SectionShell
        eyebrow="Automatycznie z katalogu"
        title="Najbliższe wydarzenia"
        description="Najbliższe publiczne wydarzenia z katalogu. Portal pokazuje tylko zajawkę i przekazuje użytkownika dalej."
      >
        {state.status === "loading" ? (
          <SectionSkeleton cards={4} />
        ) : errorMessage ? (
          <FeedErrorState error={errorMessage} />
        ) : (
          <>
            <SectionFilters
              categories={feed?.filters.eventCategories ?? []}
              activeCategory={eventCategory}
              onCategoryChange={setEventCategory}
              query={eventQuery}
              onQueryChange={setEventQuery}
            />
            <EventsGrid items={filteredEvents} />
          </>
        )}
      </SectionShell>

      <SectionShell
        eyebrow="Ręcznie wybrane"
        title="Polecane miejsca"
        description="Wybrane miejsca z katalogu w lekkim, magazynowym układzie. Bez lokalnych podstron i bez duplikacji rekordów."
      >
        {state.status === "loading" ? (
          <SectionSkeleton cards={4} />
        ) : errorMessage ? (
          <FeedErrorState error={errorMessage} />
        ) : (
          <>
            <SectionFilters
              categories={feed?.filters.placeCategories ?? []}
              activeCategory={placeCategory}
              onCategoryChange={setPlaceCategory}
              query={placeQuery}
              onQueryChange={setPlaceQuery}
            />
            <PlacesGrid items={filteredPlaces} />
          </>
        )}
      </SectionShell>

      <SectionShell
        eyebrow="Automatycznie z katalogu"
        title="Nowe firmy w bazie"
        description="Automatyczna lista najnowszych, aktywnych firm z katalogu. Portal pozostaje tylko warstwą prezentacji."
      >
        {state.status === "loading" ? (
          <SectionSkeleton cards={6} />
        ) : errorMessage ? (
          <FeedErrorState error={errorMessage} />
        ) : (
          <>
            <SectionFilters
              categories={feed?.filters.businessCategories ?? []}
              activeCategory={businessCategory}
              onCategoryChange={setBusinessCategory}
              query={businessQuery}
              onQueryChange={setBusinessQuery}
            />
            <BusinessesGrid items={filteredBusinesses} />
          </>
        )}
      </SectionShell>

      <div className="max-w-7xl mx-auto px-4 pb-2 sm:px-6 lg:px-8">
        <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/70 px-5 py-4 text-xs leading-6 text-slate-500">
          Feed jest konsumowany read-only. Portal nie tworzy lokalnej bazy firm, miejsc ani wydarzeń i nie zakłada istnienia rekordów poza publicznym feedem katalogu.
        </div>
      </div>
    </div>
  );
}
