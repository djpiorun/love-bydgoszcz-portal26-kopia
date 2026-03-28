import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Zap, MapPin, Link2, ArrowLeft, Filter, ChevronDown, Clock } from "lucide-react";
import { Link } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

const CATEGORY_LABELS: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
  bydgoszczanie: "Bydgoszczanie",
  medyczna: "Medycyna",
};

const CATEGORY_COLORS: Record<string, { bg: string; text: string; badge: string; time: string }> = {
  miasto: { bg: "bg-blue-500", text: "text-white", badge: "bg-blue-100 text-blue-700", time: "text-blue-500" },
  rozrywka: { bg: "bg-pink-500", text: "text-white", badge: "bg-pink-100 text-pink-700", time: "text-pink-500" },
  kultura: { bg: "bg-purple-500", text: "text-white", badge: "bg-purple-100 text-purple-700", time: "text-purple-500" },
  biznes: { bg: "bg-green-500", text: "text-white", badge: "bg-green-100 text-green-700", time: "text-green-500" },
  gastronomia: { bg: "bg-orange-500", text: "text-white", badge: "bg-orange-100 text-orange-700", time: "text-orange-500" },
  bydgoszczanie: { bg: "bg-cyan-500", text: "text-white", badge: "bg-cyan-100 text-cyan-700", time: "text-cyan-500" },
  medyczna: { bg: "bg-teal-500", text: "text-white", badge: "bg-teal-100 text-teal-700", time: "text-teal-500" },
};

const CATEGORY_ROUTE: Record<string, string> = {
  miasto: "/miasto",
  rozrywka: "/rozrywka",
  kultura: "/kultura",
  biznes: "/biznes",
  gastronomia: "/gastronomia",
  bydgoszczanie: "/bydgoszczanie",
  medyczna: "/medyczna",
};

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS);

function MobileUpdatesPage() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const { results: updates, status, loadMore } = usePaginatedQuery(
    api.updates.listPaginated,
    activeCategory ? { category: activeCategory as any } : {},
    { initialNumItems: 30 }
  );

  const formatTime = (ts: number) => ({
    time: new Date(ts).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }),
    date: new Date(ts).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" }),
  });

  const grouped: Record<string, typeof updates> = {};
  for (const upd of updates ?? []) {
    const key = new Date(upd.publishedAt).toLocaleDateString("pl-PL", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    if (!grouped[key]) grouped[key] = [];
    grouped[key]!.push(upd);
  }

  return (
    <div className="mobile-app-shell relative min-h-screen overflow-hidden bg-background pb-[calc(5.9rem+env(safe-area-inset-bottom,0px))] pt-[calc(4.8rem+env(safe-area-inset-top,0px))]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-4rem] top-[-2rem] h-40 w-40 rounded-full bg-primary/12 blur-3xl" />
        <div className="absolute right-[-3rem] top-24 h-36 w-36 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="absolute bottom-24 left-8 h-28 w-28 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      <div className="relative px-4 pb-8 pt-4">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="space-y-5"
        >
          <section className="relative overflow-hidden rounded-[2rem] border border-border/50 bg-card/90 p-4 shadow-[0_20px_50px_-26px_rgba(15,23,42,0.38)] backdrop-blur-xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.16),transparent_34%),radial-gradient(circle_at_left,rgba(14,165,233,0.14),transparent_28%),linear-gradient(135deg,rgba(255,255,255,0.02),transparent_55%)]" />
            <div className="absolute -right-8 top-6 h-24 w-24 rounded-full border border-border/30 bg-background/20 blur-2xl" />
            <div className="absolute bottom-0 left-0 h-20 w-full bg-[linear-gradient(180deg,transparent,rgba(15,23,42,0.05))]" />
            <div className="relative flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-background/75 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  Aktualizacje
                </div>
                <h1 className="mt-3 max-w-[15rem] text-[1.72rem] font-black leading-[0.95] tracking-[-0.05em] text-foreground">
                  Bądź na bieżąco z informacjami.
                </h1>
              </div>

              <motion.div
                animate={{ y: [0, -4, 0], rotate: [0, 3, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[1.35rem] bg-primary text-primary-foreground shadow-sm"
              >
                <Zap className="h-5 w-5" />
              </motion.div>
            </div>
          </section>

          <section className="sticky top-[calc(4.55rem+env(safe-area-inset-top,0px))] z-20 -mx-1">
            <div className="rounded-[1.7rem] border border-border/50 bg-background/88 px-3 py-3 shadow-[0_12px_30px_-18px_rgba(15,23,42,0.32)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">
                  Kategorie
                </p>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setFilterOpen((v) => !v)}
                    className="flex h-9 items-center gap-1.5 rounded-full border border-border/60 bg-card px-3 text-[11px] font-bold text-foreground transition active:scale-95"
                  >
                    <Filter className="h-3 w-3" />
                    Filtr
                    <ChevronDown className={`h-3 w-3 transition-transform ${filterOpen ? "rotate-180" : ""}`} />
                  </button>

                  <AnimatePresence>
                    {filterOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full z-30 mt-2 w-44 overflow-hidden rounded-[1.25rem] border border-border/50 bg-card shadow-xl"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCategory(null);
                            setFilterOpen(false);
                          }}
                          className={`w-full px-4 py-2.5 text-left text-[12px] font-bold transition-colors ${
                            activeCategory === null ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                          }`}
                        >
                          Wszystkie
                        </button>
                        {ALL_CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              setActiveCategory(activeCategory === cat ? null : cat);
                              setFilterOpen(false);
                            }}
                            className={`w-full px-4 py-2.5 text-left text-[12px] font-bold transition-colors ${
                              activeCategory === cat
                                ? `${CATEGORY_COLORS[cat]?.bg ?? "bg-primary"} text-white`
                                : "text-foreground hover:bg-muted"
                            }`}
                          >
                            {CATEGORY_LABELS[cat]}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  className={`shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-black transition active:scale-95 ${
                    activeCategory === null
                      ? "border-primary/30 bg-primary text-primary-foreground shadow-sm"
                      : "border-border/50 bg-card text-muted-foreground"
                  }`}
                >
                  Wszystkie
                </button>

                {ALL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                    className={`shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-black transition active:scale-95 ${
                      activeCategory === cat
                        ? `${CATEGORY_COLORS[cat]?.bg ?? "bg-primary"} border-transparent text-white shadow-sm`
                        : "border-border/50 bg-card text-foreground/80"
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {!updates ? (
            <div className="space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="mobile-app-card h-32 rounded-[1.7rem] animate-pulse" />
              ))}
            </div>
          ) : updates.length === 0 ? (
            <div className="mobile-app-card flex flex-col items-center rounded-[2rem] px-6 py-14 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <Zap className="h-6 w-6 text-muted-foreground/60" />
              </div>
              <p className="mt-4 text-[15px] font-black text-foreground">Brak aktualizacji</p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                {activeCategory ? "W tej kategorii nie ma jeszcze nowych wpisów." : "Sprawdź ponownie za chwilę."}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(grouped).map(([dateKey, dayUpdates], gi) => (
                <motion.section
                  key={dateKey}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: gi * 0.04 }}
                  className="space-y-3"
                >
                  <div className="sticky top-[calc(8.4rem+env(safe-area-inset-top,0px))] z-10">
                    <div className="inline-flex rounded-full border border-border/50 bg-background/94 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground shadow-sm backdrop-blur-xl capitalize">
                      {dateKey}
                    </div>
                  </div>

                  <div className="relative space-y-3">
                    <div className="absolute bottom-0 left-[1.05rem] top-0 w-[2px] rounded-full bg-[linear-gradient(180deg,hsl(var(--primary)/0.24),hsl(var(--border)),hsl(var(--primary)/0.1))]" />
                    {(dayUpdates ?? []).map((upd, i) => {
                      const { time, date } = formatTime(upd.publishedAt);
                      const catColors = upd.category ? CATEGORY_COLORS[upd.category] : null;
                      const catRoute = upd.category ? CATEGORY_ROUTE[upd.category] : null;

                      return (
                        <motion.article
                          key={upd._id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.03 }}
                          className="relative pl-12"
                        >
                          <div className="absolute left-0 top-4 flex w-9 flex-col items-center">
                            <div className="rounded-full border border-border/60 bg-background/95 px-1.5 py-1 shadow-sm backdrop-blur-sm">
                              <span className={`block text-[11px] font-black leading-none tabular-nums ${catColors?.time ?? "text-primary"}`}>
                                {time}
                              </span>
                            </div>
                            <div className={`mt-2 flex h-5 w-5 items-center justify-center rounded-full border-[3px] border-background shadow-sm ${catColors?.bg ?? "bg-primary"}`}>
                              <div className="h-1.5 w-1.5 rounded-full bg-background/90" />
                            </div>
                          </div>

                          <div className="mobile-app-card rounded-[1.75rem] p-3.5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="mb-2 flex items-center justify-between gap-2">
                                  {upd.category ? (
                                    catRoute ? (
                                      <Link
                                        to={catRoute}
                                        className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] ${catColors?.badge ?? "bg-muted text-muted-foreground"}`}
                                      >
                                        {CATEGORY_LABELS[upd.category]}
                                      </Link>
                                    ) : (
                                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] ${catColors?.badge ?? "bg-muted text-muted-foreground"}`}>
                                        {CATEGORY_LABELS[upd.category]}
                                      </span>
                                    )
                                  ) : (
                                    <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] text-muted-foreground">
                                      Aktualizacja
                                    </span>
                                  )}

                                  <span className="text-[10px] font-medium text-muted-foreground">{date}</span>
                                </div>

                                <p className="text-[14px] font-black leading-[1.18] text-foreground">
                                  {upd.title}
                                </p>
                              </div>
                            </div>

                            {upd.description && (
                              <p className="mt-2.5 text-[12px] leading-relaxed text-muted-foreground">
                                {upd.description}
                              </p>
                            )}

                            {upd.mediaUrl && upd.mediaType === "image" && (
                              <img
                                src={upd.mediaUrl}
                                alt={upd.title}
                                className="mt-3 h-48 w-full rounded-[1.25rem] object-cover"
                              />
                            )}

                            {upd.mediaUrl && upd.mediaType === "video" && (
                              <video
                                src={upd.mediaUrl}
                                controls
                                className="mt-3 w-full rounded-[1.25rem]"
                              />
                            )}

                            {(upd.location || upd.linkUrl) && (
                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                {upd.location && (
                                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-background px-2.5 py-1.5 text-[10px] font-medium text-muted-foreground">
                                    <MapPin className="h-3 w-3 text-primary" />
                                    {upd.location}
                                  </span>
                                )}

                                {upd.linkUrl && (
                                  <a
                                    href={upd.linkUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-[11px] font-black text-primary-foreground shadow-sm transition active:scale-95"
                                  >
                                    <Link2 className="h-3 w-3" />
                                    {upd.linkLabel || "Zobacz więcej"}
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>
                </motion.section>
              ))}
            </div>
          )}

          {status === "CanLoadMore" && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => loadMore(20)}
                className="mobile-app-card rounded-full px-5 py-3 text-[12px] font-black text-foreground transition active:scale-95"
              >
                Wczytaj więcej
              </button>
            </div>
          )}

          {status === "LoadingMore" && (
            <div className="flex justify-center py-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function DesktopUpdatesPage() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { results: updates, status, loadMore } = usePaginatedQuery(
    api.updates.listPaginated,
    activeCategory ? { category: activeCategory as any } : {},
    { initialNumItems: 20 }
  );

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return {
      time: d.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }),
      date: d.toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" }),
    };
  };

  const grouped: Record<string, typeof updates> = {};
  if (updates) {
    for (const upd of updates) {
      const dateKey = new Date(upd.publishedAt).toLocaleDateString("pl-PL", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey]!.push(upd);
    }
  }

  const activeCatColors = activeCategory ? CATEGORY_COLORS[activeCategory] : null;

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-50">
      {/* Decorative background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-amber-400/10 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-orange-300/8 rounded-full blur-[100px] translate-x-1/3" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-amber-300/12 rounded-full blur-[100px] translate-x-1/4 translate-y-1/4" />
        <div className="absolute bottom-0 left-1/3 w-[300px] h-[300px] bg-yellow-300/8 rounded-full blur-[80px] translate-y-1/3" />
      </div>

      <Navbar />
      <div className="relative z-10 pt-28 pb-16 max-w-2xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Strona główna
          </Link>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-3xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-200">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-slate-900">Aktualizacje</h1>
                <p className="text-slate-500 mt-0.5">Bieżące informacje z Bydgoszczy</p>
              </div>
            </div>

            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  activeCategory
                    ? `${activeCatColors?.bg} ${activeCatColors?.text} border-transparent shadow-sm`
                    : "bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:text-slate-700"
                }`}
              >
                <Filter className="w-3 h-3" />
                {activeCategory ? CATEGORY_LABELS[activeCategory] : "Filtruj"}
                <ChevronDown className={`w-3 h-3 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50"
                  >
                    <button
                      onClick={() => { setActiveCategory(null); setDropdownOpen(false); }}
                      className={`w-full text-left px-4 py-2.5 text-sm font-bold transition-colors ${
                        activeCategory === null ? "bg-amber-500 text-white" : "hover:bg-amber-50 text-slate-700"
                      }`}
                    >
                      Wszystkie
                    </button>
                    {ALL_CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => { setActiveCategory(activeCategory === cat ? null : cat); setDropdownOpen(false); }}
                        className={`w-full text-left px-4 py-2.5 text-sm font-bold transition-colors ${
                          activeCategory === cat
                            ? `${CATEGORY_COLORS[cat]?.bg} ${CATEGORY_COLORS[cat]?.text}`
                            : "hover:bg-amber-50 text-slate-700"
                        }`}
                      >
                        {CATEGORY_LABELS[cat]}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {!updates ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : updates.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-slate-400">
            <Zap className="h-14 w-14 mb-4 opacity-30" />
            <p className="font-bold text-lg">Brak aktualizacji</p>
          </div>
        ) : (
          Object.entries(grouped).map(([dateKey, dayUpdates], gi) => (
            <motion.div
              key={dateKey}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: gi * 0.04 }}
              className="mb-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="rounded-full px-3 py-1 text-xs font-bold text-slate-500 uppercase tracking-wider bg-white border border-slate-200 shadow-sm">
                  {dateKey}
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="space-y-2">
                {(dayUpdates || []).map((upd, i) => {
                  const { time } = formatTime(upd.publishedAt);
                  const catColors = upd.category ? CATEGORY_COLORS[upd.category] : null;
                  const timeColor = catColors?.time ?? "text-amber-500";
                  const catRoute = upd.category ? CATEGORY_ROUTE[upd.category] : null;

                  return (
                    <motion.div
                      key={upd._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="flex items-start gap-3"
                    >
                      <div className="w-12 shrink-0 pt-2.5 text-right">
                        <span className={`text-sm font-black ${timeColor}`}>{time}</span>
                      </div>
                      <div className="flex flex-col items-center shrink-0 pt-3">
                        <div className={`w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm ${catColors?.bg ?? "bg-amber-500"}`} />
                        {i < (dayUpdates?.length ?? 0) - 1 && (
                          <div className="w-0.5 flex-1 min-h-[1.5rem] bg-gradient-to-b from-slate-300 to-slate-100 mt-1" />
                        )}
                      </div>
                      <div className="flex-1 relative bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200/80 shadow-sm px-3 py-2.5 hover:shadow-md hover:bg-white transition-all hover:-translate-y-0.5 mb-1">
                        {upd.category && catRoute && (
                          <Link
                            to={catRoute}
                            className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${catColors?.badge ?? "bg-slate-100 text-slate-600"} hover:opacity-80 transition-opacity`}
                          >
                            {CATEGORY_LABELS[upd.category]}
                          </Link>
                        )}
                        {upd.category && !catRoute && (
                          <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${catColors?.badge ?? "bg-slate-100 text-slate-600"}`}>
                            {CATEGORY_LABELS[upd.category]}
                          </span>
                        )}
                        <p className="font-black text-slate-900 text-sm leading-snug pr-20">{upd.title}</p>
                        {upd.description && (
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{upd.description}</p>
                        )}
                        {upd.mediaUrl && upd.mediaType === "image" && (
                          <img src={upd.mediaUrl} alt={upd.title} className="mt-2 rounded-xl w-full max-h-48 object-cover" />
                        )}
                        {upd.mediaUrl && upd.mediaType === "video" && (
                          <video src={upd.mediaUrl} controls className="mt-2 rounded-xl w-full" />
                        )}
                        {upd.location && (
                          <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-amber-500" />
                            {upd.location}
                          </p>
                        )}
                        {upd.linkUrl && (
                          <a
                            href={upd.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded-lg transition-colors shadow-sm shadow-amber-200"
                          >
                            <Link2 className="w-3 h-3" />
                            {upd.linkLabel || "Zobacz więcej"}
                          </a>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ))
        )}

        {status === "CanLoadMore" && (
          <div className="flex justify-center pt-6">
            <button
              onClick={() => loadMore(20)}
              className="px-5 py-2 rounded-xl text-sm font-bold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors shadow-sm"
            >
              Wczytaj więcej
            </button>
          </div>
        )}
        {status === "LoadingMore" && (
          <div className="flex justify-center pt-6">
            <div className="text-xs text-slate-400">Wczytywanie...</div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default function UpdatesPage() {
  const isMobile = useIsMobile();
  if (isMobile) return <MobileUpdatesPage />;
  return <DesktopUpdatesPage />;
}