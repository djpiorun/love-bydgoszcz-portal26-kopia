import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  BookOpen,
  Building2,
  ChevronRight,
  Clock,
  CloudSun,
  Flame,
  HeartPulse,
  MapPin,
  Music,
  Newspaper,
  Palette,
  Search,
  TramFront,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";

const CATEGORY_CONFIG = [
  { key: "all", label: "Wiadomości", route: "/miasto", icon: Newspaper, color: "bg-primary" },
  { key: "miasto", label: "Miasto", route: "/miasto", icon: Building2, color: "bg-blue-500" },
  { key: "rozrywka", label: "Rozrywka", route: "/rozrywka", icon: Music, color: "bg-rose-500" },
  { key: "kultura", label: "Kultura", route: "/kultura", icon: Palette, color: "bg-amber-500" },
  { key: "medyczna", label: "Medycyna", route: "/medyczna", icon: HeartPulse, color: "bg-teal-500" },
  { key: "bydgoszczanie", label: "Bydgoszczanie", route: "/bydgoszczanie", icon: Users, color: "bg-violet-500" },
] as const;

const ARTICLE_CATEGORY_LABELS: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
  bydgoszczanie: "Bydgoszczanie",
  medyczna: "Medycyna",
};

const ARTICLE_CATEGORY_COLORS: Record<string, string> = {
  miasto: "bg-blue-500",
  rozrywka: "bg-rose-500",
  kultura: "bg-amber-500",
  biznes: "bg-emerald-500",
  gastronomia: "bg-orange-500",
  bydgoszczanie: "bg-violet-500",
  medyczna: "bg-teal-500",
};

const QUICK_LINKS = [
  {
    title: "Transport",
    subtitle: "Rozkład jazdy",
    href: "/rozklad-jazdy",
    icon: TramFront,
    image: "https://harmless-tapir-303.convex.cloud/api/storage/6673b54d-b46b-42f5-ab8b-6be8ac2ddf21",
    tint: "from-blue-950/80 via-blue-950/45 to-transparent",
  },
  {
    title: "Pogoda",
    subtitle: "Na dziś",
    href: "/pogoda",
    icon: CloudSun,
    image: "https://harmless-tapir-303.convex.cloud/api/storage/d42de462-2ad1-42a1-a4a0-2e489c809eff",
    tint: "from-sky-950/80 via-sky-950/45 to-transparent",
  },
  {
    title: "Strefa Pamięci",
    subtitle: "Nekrologi",
    href: "/nekrolog",
    icon: Flame,
    image: "https://harmless-tapir-303.convex.cloud/api/storage/92f66e58-c090-493b-956c-dd1ab68c6a09",
    tint: "from-slate-950/85 via-slate-950/45 to-transparent",
  },
] as const;

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Przed chwilą";
  if (minutes < 60) return `${minutes} min temu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} godz. temu`;
  return new Date(ts).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "short",
  });
}

function formatUpdateTime(ts: number) {
  return new Date(ts).toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MobileWeatherBadge() {
  const [weather, setWeather] = useState<WeatherSummary | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBydgoszczWeather()
      .then((data) => {
        if (data) setWeather(toWeatherSummary(data));
      })
      .catch(() => undefined);
  }, []);

  return (
    <button
      type="button"
      onClick={() => navigate("/pogoda")}
      className="flex min-h-11 items-center gap-2 rounded-2xl border border-sky-200/70 bg-sky-50 px-3 py-2 text-xs font-black text-sky-700 transition-all duration-200 active:scale-95 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300"
    >
      <CloudSun className="h-4 w-4" />
      <span>{weather ? `${weather.temp}°C` : "Pogoda"}</span>
    </button>
  );
}

function MobileHeroArticle({ article }: { article: any }) {
  const navigate = useNavigate();
  const categoryLabel = ARTICLE_CATEGORY_LABELS[article.category] || article.category;
  const categoryColor = ARTICLE_CATEGORY_COLORS[article.category] || "bg-primary";
  const imageUrl =
    article.imageUrl ||
    "https://harmless-tapir-303.convex.cloud/api/storage/f88e22f2-57f7-424b-a98a-d93b06c69172";

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      onClick={() => navigate(`/${article.slug || article._id}`)}
      className="relative block h-[20rem] w-full overflow-hidden rounded-[2rem] text-left active:scale-[0.985]"
    >
      <img
        src={imageUrl}
        alt={article.title}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.04)_0%,rgba(15,23,42,0.16)_28%,rgba(15,23,42,0.92)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 space-y-3 p-5">
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-primary-foreground ${categoryColor}`}>
            {categoryLabel}
          </span>
          <span className="text-[11px] font-semibold text-white/75">{timeAgo(article.publishedAt)}</span>
        </div>
        <h2 className="line-clamp-3 text-[1.55rem] font-black leading-tight text-white">
          {article.title}
        </h2>
      </div>
    </motion.button>
  );
}

function MobileArticleCard({ article, index = 0 }: { article: any; index?: number }) {
  const navigate = useNavigate();
  const imageUrl =
    article.imageUrl ||
    "https://harmless-tapir-303.convex.cloud/api/storage/cd680e9d-8c6e-44c8-a15e-716a52bacfaa";

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.04 }}
      onClick={() => navigate(`/${article.slug || article._id}`)}
      className="mobile-app-card flex min-h-[6.5rem] w-full items-stretch gap-3 rounded-[1.6rem] p-3 text-left active:scale-[0.985]"
    >
      <div className="h-[5.3rem] w-[5.3rem] shrink-0 overflow-hidden rounded-[1.2rem]">
        <img
          src={imageUrl}
          alt={article.title}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-primary-foreground ${ARTICLE_CATEGORY_COLORS[article.category] || "bg-primary"}`}>
              {ARTICLE_CATEGORY_LABELS[article.category] || article.category}
            </span>
          </div>
          <h3 className="line-clamp-2 text-sm font-black leading-snug text-foreground">
            {article.title}
          </h3>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>{timeAgo(article.publishedAt)}</span>
          {article.author ? (
            <>
              <span className="text-border">•</span>
              <span className="truncate">{article.author}</span>
            </>
          ) : null}
        </div>
      </div>
    </motion.button>
  );
}

function MobileQuickLinkCard({
  title,
  subtitle,
  href,
  icon: Icon,
  image,
  tint,
}: (typeof QUICK_LINKS)[number]) {
  return (
    <Link
      to={href}
      className="relative block h-[7.75rem] w-[10.75rem] shrink-0 overflow-hidden rounded-[1.6rem] active:scale-[0.985]"
    >
      <img src={image} alt={title} className="absolute inset-0 h-full w-full object-cover" />
      <div className={`absolute inset-0 bg-gradient-to-r ${tint}`} />
      <div className="absolute inset-0 flex flex-col justify-between p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-background/90 text-foreground shadow-sm">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-black leading-tight text-white">{title}</p>
          <p className="mt-1 text-[11px] font-medium text-white/78">{subtitle}</p>
        </div>
      </div>
    </Link>
  );
}

function SectionHeader({
  title,
  href,
}: {
  title: string;
  href: string;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-base font-black text-foreground">{title}</h2>
      <Link to={href} className="flex min-h-11 items-center gap-1 text-xs font-black text-primary">
        Więcej
        <ChevronRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

export default function MobileLanding() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORY_CONFIG)[number]["key"]>("all");

  const articles = useQuery(api.articles.list, {
    category: activeCategory === "all" ? undefined : activeCategory,
    limit: 8,
  });
  const updates = useQuery(api.updates.list, {});
  const authors = useQuery(api.users.getAuthors, {});

  const heroArticle = articles?.[0];
  const feedArticles = articles?.slice(1) ?? [];
  const latestUpdates = useMemo(() => (updates ?? []).slice(0, 3), [updates]);
  const featuredAuthor = authors?.[0];

  return (
    <div className="mobile-app-shell min-h-screen pb-28">
      <div className="sticky top-0 z-[130] border-b border-border/50 bg-background/92 px-4 pb-3 pt-3 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex min-h-11 min-w-0 items-center gap-3 text-left"
          >
            <img
              src="/assets/logo-lovebydgoszcz.png"
              alt="Love Bydgoszcz"
              className="h-9 w-auto object-contain"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-black text-foreground">Love Bydgoszcz</p>
              <p className="truncate text-[11px] font-medium text-muted-foreground">Mobilny portal miasta</p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <MobileWeatherBadge />
            <button
              type="button"
              onClick={() => navigate("/szukaj")}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border/60 bg-card text-foreground shadow-sm transition-all duration-200 active:scale-95"
              aria-label="Szukaj"
            >
              <Search className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6 px-4 py-4">
        <section>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-hide">
            {CATEGORY_CONFIG.map((category) => {
              const Icon = category.icon;
              const isActive = activeCategory === category.key;

              return (
                <button
                  key={category.key}
                  type="button"
                  onClick={() => setActiveCategory(category.key)}
                  className={`flex min-h-11 shrink-0 items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-black transition-all duration-200 active:scale-95 ${
                    isActive
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border/60 bg-card text-foreground"
                  }`}
                >
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full ${isActive ? "bg-primary-foreground/16" : category.color}`}>
                    <Icon className={`h-3.5 w-3.5 ${isActive ? "text-primary-foreground" : "text-white"}`} />
                  </span>
                  {category.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <SectionHeader title="Najważniejsze" href={CATEGORY_CONFIG.find((item) => item.key === activeCategory)?.route || "/miasto"} />
          {heroArticle ? (
            <MobileHeroArticle article={heroArticle} />
          ) : (
            <div className="h-[20rem] animate-pulse rounded-[2rem] bg-muted" />
          )}
        </section>

        <section className="space-y-3">
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 scrollbar-hide">
            {QUICK_LINKS.map((item) => (
              <MobileQuickLinkCard key={item.href} {...item} />
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <SectionHeader title="Na żywo" href="/aktualizacje" />
          {latestUpdates.length === 0 ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-[4.75rem] animate-pulse rounded-[1.6rem] bg-muted" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {latestUpdates.map((update) => (
                <div key={update._id} className="mobile-app-card rounded-[1.6rem] p-3">
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center gap-1 pt-1">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      <div className="h-full w-px bg-border/60" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2 text-[10px] font-black">
                        <span className="text-primary">{formatUpdateTime(update.publishedAt)}</span>
                        {update.category ? (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                            {ARTICLE_CATEGORY_LABELS[update.category] || update.category}
                          </span>
                        ) : null}
                      </div>
                      <p className="line-clamp-2 text-sm font-black leading-snug text-foreground">
                        {update.title}
                      </p>
                      {update.location ? (
                        <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                          <MapPin className="h-2.5 w-2.5 shrink-0" />
                          {update.location}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <SectionHeader title="Feed" href={CATEGORY_CONFIG.find((item) => item.key === activeCategory)?.route || "/miasto"} />
          {feedArticles.length === 0 ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="h-[6.5rem] animate-pulse rounded-[1.6rem] bg-muted" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {feedArticles.map((article, index) => (
                <MobileArticleCard key={article._id} article={article} index={index} />
              ))}
            </div>
          )}
        </section>

        <section className="mobile-app-card rounded-[1.8rem] p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="mobile-app-section-title">Autorzy</p>
              <h2 className="mt-1 text-base font-black text-foreground">Redakcja i twórcy</h2>
            </div>
            <Link to="/autor" className="flex min-h-11 items-center text-xs font-black text-primary">
              Zobacz
            </Link>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                featuredAuthor
                  ? `/autor/${featuredAuthor.slug || (featuredAuthor.name ?? "autor").toLowerCase().replace(/\s+/g, "-")}`
                  : "/autor",
              )
            }
            className="flex min-h-16 w-full items-center justify-between rounded-[1.4rem] border border-border/60 bg-background px-4 py-3 text-left active:scale-[0.985]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                {featuredAuthor?.image ? (
                  <img src={featuredAuthor.image} alt={featuredAuthor.name} className="h-full w-full rounded-2xl object-cover" />
                ) : (
                  <Users className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-black text-foreground">
                  {featuredAuthor?.name || "Poznaj autorów portalu"}
                </p>
                <p className="truncate text-xs font-medium text-muted-foreground">
                  {featuredAuthor?.subtitle || "Reporterzy, publicyści i lifestyle"}
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </button>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <Link
            to="/wydarzenia"
            className="mobile-app-card rounded-[1.6rem] p-4"
          >
            <img
              src="https://harmless-tapir-303.convex.cloud/api/storage/11dbdf44-f531-486f-ad46-aca637484167"
              alt="Wydarzenia"
              className="mb-3 h-24 w-full rounded-[1.2rem] object-cover"
            />
            <p className="text-sm font-black text-foreground">Wydarzenia</p>
            <p className="mt-1 text-[11px] font-medium text-muted-foreground">Miasto, kultura i lifestyle</p>
          </Link>

          <Link
            to="/rolka"
            className="mobile-app-card rounded-[1.6rem] p-4"
          >
            <img
              src="https://harmless-tapir-303.convex.cloud/api/storage/7b27859d-e816-4253-b87c-e188c5249b03"
              alt="Rolki"
              className="mb-3 h-24 w-full rounded-[1.2rem] object-cover"
            />
            <p className="text-sm font-black text-foreground">Rolki</p>
            <p className="mt-1 text-[11px] font-medium text-muted-foreground">Krótki format i wideo</p>
          </Link>
        </section>

        <section className="mobile-app-card rounded-[1.8rem] overflow-hidden">
          <div className="relative h-36">
            <img
              src="https://harmless-tapir-303.convex.cloud/api/storage/cd680e9d-8c6e-44c8-a15e-716a52bacfaa"
              alt="Love Bydgoszcz"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.1),rgba(15,23,42,0.78))]" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="mobile-app-section-title text-primary-foreground/80">Love Bydgoszcz</p>
              <h3 className="mt-1 text-lg font-black text-white">Mobilna aplikacja portalu</h3>
              <p className="mt-1 text-xs font-medium text-white/75">
                Wiadomości, pogoda, transport, autorzy i strefa pamięci w jednym miejscu.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}