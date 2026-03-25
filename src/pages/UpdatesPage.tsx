import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Zap, MapPin, Link2, ArrowLeft, Filter, ChevronDown, Clock } from "lucide-react";
import { Link, useNavigate } from "react-router";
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
  const nav = useNavigate();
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

  // Group by date
  const grouped: Record<string, typeof updates> = {};
  for (const upd of updates ?? []) {
    const key = new Date(upd.publishedAt).toLocaleDateString("pl-PL", {
      weekday: "long", day: "numeric", month: "long",
    });
    if (!grouped[key]) grouped[key] = [];
    grouped[key]!.push(upd);
  }

  return (
    <div className="min-h-screen bg-background pb-[calc(5rem+env(safe-area-inset-bottom,0px))]">
      {/* Top bar */}
      <div
        className="sticky top-0 z-[130] bg-background/97 border-b border-border/20"
        style={{ backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => nav(-1 as any)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/50 bg-card active:scale-90 transition"
          >
            <ArrowLeft className="h-4 w-4 text-foreground" />
          </button>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.75rem] bg-amber-500 shadow-sm">
            <Zap className="h-4.5 w-4.5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-black text-foreground">Aktualizacje</p>
            <p className="truncate text-[10px] font-medium text-foreground/50">Bieżące informacje z Bydgoszczy</p>
          </div>
          {/* Filter button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setFilterOpen(v => !v)}
              className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition-all active:scale-95 ${
                activeCategory
                  ? `${CATEGORY_COLORS[activeCategory]?.bg ?? "bg-amber-500"} text-white`
                  : "border border-border/50 bg-card text-foreground/70"
              }`}
            >
              <Filter className="h-3 w-3" />
              {activeCategory ? CATEGORY_LABELS[activeCategory] : "Filtruj"}
              <ChevronDown className={`h-3 w-3 transition-transform ${filterOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {filterOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-44 rounded-[1.25rem] border border-border/50 bg-card shadow-xl overflow-hidden z-50"
                >
                  <button
                    type="button"
                    onClick={() => { setActiveCategory(null); setFilterOpen(false); }}
                    className={`w-full px-4 py-2.5 text-left text-[12px] font-bold transition-colors ${
                      activeCategory === null ? "bg-amber-500 text-white" : "text-foreground hover:bg-muted"
                    }`}
                  >
                    Wszystkie
                  </button>
                  {ALL_CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => { setActiveCategory(activeCategory === cat ? null : cat); setFilterOpen(false); }}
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
      </div>

      {/* Content */}
      <div className="px-4 pt-4 space-y-6">
        {!updates ? (
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-20 rounded-[1.5rem] bg-muted animate-pulse" />
            ))}
          </div>
        ) : updates.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-foreground/40">
            <Zap className="h-12 w-12 mb-3 opacity-30" />
            <p className="font-bold text-[15px]">Brak aktualizacji</p>
            <p className="text-[12px] mt-1">{activeCategory ? "Brak w tej kategorii" : "Sprawdź ponownie później"}</p>
          </div>
        ) : (
          Object.entries(grouped).map(([dateKey, dayUpdates], gi) => (
            <motion.div
              key={dateKey}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: gi * 0.04 }}
            >
              {/* Date separator */}
              <div className="flex items-center gap-3 mb-3">
                <div className="h-px flex-1 bg-border/40" />
                <span className="rounded-full border border-border/40 bg-card px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground/50 shadow-sm capitalize">
                  {dateKey}
                </span>
                <div className="h-px flex-1 bg-border/40" />
              </div>

              {/* Timeline */}
              <div className="space-y-2.5">
                {(dayUpdates ?? []).map((upd, i) => {
                  const { time } = formatTime(upd.publishedAt);
                  const catColors = upd.category ? CATEGORY_COLORS[upd.category] : null;
                  const catRoute = upd.category ? CATEGORY_ROUTE[upd.category] : null;

                  return (
                    <motion.div
                      key={upd._id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex items-start gap-3"
                    >
                      {/* Time */}
                      <div className="w-11 shrink-0 pt-2.5 text-right">
                        <span className={`text-[11px] font-black ${catColors?.time ?? "text-amber-500"}`}>{time}</span>
                      </div>
                      {/* Dot + line */}
                      <div className="flex flex-col items-center shrink-0 pt-3">
                        <div className={`h-2.5 w-2.5 rounded-full border-2 border-background shadow-sm ${catColors?.bg ?? "bg-amber-500"}`} />
                        {i < (dayUpdates?.length ?? 0) - 1 && (
                          <div className="mt-1 w-px flex-1 min-h-[1.5rem] bg-border/40" />
                        )}
                      </div>
                      {/* Card */}
                      <div className="mb-1 flex-1 rounded-[1.25rem] border border-border/35 bg-card px-3.5 py-3 shadow-sm active:bg-muted/40 transition-colors">
                        {/* Category badge */}
                        {upd.category && (
                          <div className="mb-1.5 flex items-center justify-between">
                            {catRoute ? (
                              <Link
                                to={catRoute}
                                className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${catColors?.badge ?? "bg-muted text-foreground/60"}`}
                              >
                                {CATEGORY_LABELS[upd.category]}
                              </Link>
                            ) : (
                              <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${catColors?.badge ?? "bg-muted text-foreground/60"}`}>
                                {CATEGORY_LABELS[upd.category]}
                              </span>
                            )}
                          </div>
                        )}
                        <p className="text-[13px] font-black leading-snug text-foreground">{upd.title}</p>
                        {upd.description && (
                          <p className="mt-1 text-[11.5px] font-medium leading-relaxed text-foreground/60">{upd.description}</p>
                        )}
                        {upd.mediaUrl && upd.mediaType === "image" && (
                          <img src={upd.mediaUrl} alt={upd.title} className="mt-2 rounded-xl w-full max-h-40 object-cover" />
                        )}
                        {upd.location && (
                          <p className="mt-1.5 flex items-center gap-1 text-[10px] text-foreground/45">
                            <MapPin className="h-2.5 w-2.5 shrink-0 text-amber-500" />
                            {upd.location}
                          </p>
                        )}
                        {upd.linkUrl && (
                          <a
                            href={upd.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm active:scale-95 transition"
                          >
                            <Link2 className="h-3 w-3" />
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
          <div className="flex justify-center py-4">
            <button
              type="button"
              onClick={() => loadMore(20)}
              className="rounded-full border border-border/50 bg-card px-5 py-2.5 text-[12px] font-bold text-foreground/70 active:scale-95 transition shadow-sm"
            >
              Wczytaj więcej
            </button>
          </div>
        )}
        {status === "LoadingMore" && (
          <div className="flex justify-center py-4">
            <div className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
}

export default function UpdatesPage() {
  const isMobile = useIsMobile();

  if (isMobile) return <MobileUpdatesPage />;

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

  // Group updates by date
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
    <div className={`min-h-screen relative overflow-hidden ${isMobile ? "bg-background" : "bg-slate-50"}`}>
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
      <div className={`relative z-10 ${isMobile ? "mx-auto max-w-md px-4 pt-24 pb-28" : "pt-28 pb-16 max-w-2xl mx-auto px-4"}`}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={isMobile ? "mb-4" : "mb-6"}
        >
          {isMobile ? null : (
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Strona główna
            </Link>
          )}

          <div className={`${isMobile ? "rounded-[1.9rem] border border-border/60 bg-card/96 p-4 shadow-lg backdrop-blur-xl" : "flex items-center justify-between"}`}>
            <div className="flex items-center gap-4">
              <div className={`${isMobile ? "h-12 w-12 rounded-2xl" : "w-14 h-14 rounded-3xl"} bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-200`}>
                <Zap className={`${isMobile ? "h-6 w-6" : "w-7 h-7"} text-white`} />
              </div>
              <div>
                <h1 className={`${isMobile ? "text-2xl" : "text-3xl"} font-black text-slate-900`}>Aktualizacje</h1>
                <p className="text-slate-500 mt-0.5">Bieżące informacje z Bydgoszczy</p>
              </div>
            </div>

            {/* Filter dropdown — right side, small subtle button */}
            <div className={`${isMobile ? "mt-4" : "relative"}`} ref={dropdownRef}>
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
                    {ALL_CATEGORIES.map((cat) => {
                      const colors = CATEGORY_COLORS[cat];
                      return (
                        <button
                          key={cat}
                          onClick={() => { setActiveCategory(activeCategory === cat ? null : cat); setDropdownOpen(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm font-bold transition-colors ${
                            activeCategory === cat
                              ? `${colors?.bg} ${colors?.text}`
                              : "hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          {CATEGORY_LABELS[cat]}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Content */}
        {!updates ? (
          <div className="space-y-3">
            {[...Array(isMobile ? 6 : 4)].map((_, i) => (
              <div
                key={i}
                className={`animate-pulse border ${isMobile ? "h-24 rounded-[1.5rem] border-border/60 bg-card/90" : "bg-white rounded-2xl border-slate-200 h-20"}`}
              />
            ))}
          </div>
        ) : updates.length === 0 ? (
          <div className={`text-center ${isMobile ? "rounded-[1.75rem] border border-border/60 bg-card/96 py-16" : "py-20"} text-slate-400`}>
            <Zap className="w-14 h-14 mx-auto mb-4 opacity-20" />
            <p className="font-semibold text-lg">Brak aktualizacji</p>
            <p className="text-sm mt-1">
              {activeCategory ? "Brak aktualizacji w tej kategorii" : "Sprawdź ponownie później"}
            </p>
          </div>
        ) : (
          <div className={isMobile ? "space-y-5" : "space-y-8"}>
            {Object.entries(grouped).map(([dateKey, dayUpdates], gi) => (
              <motion.div
                key={dateKey}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: gi * 0.05 }}
              >
                {/* Date header */}
                <div className={`flex items-center gap-3 ${isMobile ? "mb-3" : "mb-4"}`}>
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className={`${isMobile ? "rounded-2xl px-3 py-1.5 text-[11px]" : "rounded-full px-3 py-1 text-xs"} font-bold text-slate-500 uppercase tracking-wider bg-white border border-slate-200 shadow-sm`}>
                    {dateKey}
                  </span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                {/* Updates for this day — timeline layout */}
                <div className={isMobile ? "space-y-3" : "space-y-2"}>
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
                        {/* Time column */}
                        <div className="w-12 shrink-0 pt-2.5 text-right">
                          <span className={`text-sm font-black ${timeColor}`}>{time}</span>
                        </div>

                        {/* Timeline dot + line */}
                        <div className="flex flex-col items-center shrink-0 pt-3">
                          <div className={`w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm ${catColors?.bg ?? "bg-amber-500"}`} />
                          {i < (dayUpdates?.length ?? 0) - 1 && (
                            <div className="w-0.5 flex-1 min-h-[1.5rem] bg-gradient-to-b from-slate-300 to-slate-100 mt-1" />
                          )}
                        </div>

                        {/* Card */}
                        <div className="flex-1 relative bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200/80 shadow-sm px-3 py-2.5 hover:shadow-md hover:bg-white transition-all hover:-translate-y-0.5 mb-1">
                          {/* Category badge — top right */}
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

                          {/* Title */}
                          <p className="font-black text-slate-900 text-sm leading-snug pr-20">{upd.title}</p>

                          {/* Description */}
                          {upd.description && (
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{upd.description}</p>
                          )}

                          {/* Media */}
                          {upd.mediaUrl && upd.mediaType === "image" && (
                            <img
                              src={upd.mediaUrl}
                              alt={upd.title}
                              className="mt-2 rounded-xl w-full max-h-48 object-cover"
                            />
                          )}
                          {upd.mediaUrl && upd.mediaType === "video" && (
                            <video src={upd.mediaUrl} controls className="mt-2 rounded-xl w-full" />
                          )}

                          {/* Location */}
                          {upd.location && (
                            <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-amber-500" />
                              {upd.location}
                            </p>
                          )}

                          {/* Link */}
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
            ))}
          </div>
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