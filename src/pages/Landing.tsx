import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import WeatherWidget from "@/components/WeatherWidget";
import ArticleCard from "@/components/ArticleCard";
import EventCard from "@/components/EventCard";
import CategorySection from "@/components/CategorySection";
import NewsletterSection from "@/components/NewsletterSection";
import SocialWidget from "@/components/SocialWidget";
import PatronageSlider from "@/components/PatronageSlider";
import Footer from "@/components/Footer";
import StoriesSection from "@/components/StoriesSection";
import {
  Building2,
  Music,
  Palette,
  Briefcase,
  UtensilsCrossed,
  TrendingUp,
  ChevronRight,
  Flame,
  Map as MapIcon,
  Play,
  Star,
  Users,
  Calendar,
  ArrowRight,
  Sparkles,
  Clock,
  Eye,
  Heart,
  Activity,
} from "lucide-react";

// ─── Hero Card Stack ─────────────────────────────────────────────────────────
function HeroCardStack() {
  const latestArticles = useQuery(api.articles.getLatest, { limit: 5 });
  const [order, setOrder] = useState<number[]>([]);

  useEffect(() => {
    if (latestArticles && order.length === 0) {
      setOrder(latestArticles.map((_, i) => i));
    }
  }, [latestArticles, order.length]);

  useEffect(() => {
    if (order.length === 0) return;
    const interval = setInterval(() => {
      setOrder((prev) => {
        const newOrder = [...prev];
        const first = newOrder.shift();
        if (first !== undefined) newOrder.push(first);
        return newOrder;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [order.length]);

  if (!latestArticles) {
    return <div className="w-full h-[350px] bg-muted animate-pulse rounded-[1.5rem]"></div>;
  }

  return (
    <div className="relative w-full h-[400px] flex items-center justify-center">
      {order.map((articleIndex, visualIndex) => {
        const article = latestArticles[articleIndex];
        if (!article) return null;
        
        const isFront = visualIndex === 0;
        
        return (
          <motion.div
            key={article._id}
            layout
            initial={false}
            animate={{
              scale: 1 - visualIndex * 0.05,
              y: visualIndex * 20,
              zIndex: order.length - visualIndex,
              opacity: visualIndex < 3 ? 1 - visualIndex * 0.2 : 0,
            }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="absolute w-4/5 h-[320px] rounded-[1.5rem] overflow-hidden shadow-2xl border-4 border-background bg-card cursor-pointer"
            onClick={() => {
              if (isFront) {
                window.location.href = `/artykul/${article._id}`;
              } else {
                setOrder((prev) => {
                  const newOrder = [...prev];
                  const clickedIdx = newOrder.indexOf(articleIndex);
                  const moved = newOrder.splice(0, clickedIdx);
                  return [...newOrder, ...moved];
                });
              }
            }}
          >
            {article.imageUrl && (
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <span className="inline-block px-2.5 py-1 bg-primary text-white text-[10px] font-bold rounded-full mb-2 uppercase tracking-wider">
                {article.category}
              </span>
              <h3 className="text-xl sm:text-2xl font-black leading-tight mb-2 line-clamp-2">
                {article.title}
              </h3>
              <p className="text-xs sm:text-sm text-white/80 line-clamp-2">
                {article.excerpt}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Hero Section ────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section className="relative min-h-[70vh] flex items-center pt-16 overflow-hidden bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
        
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="inline-flex items-center gap-2 bg-muted text-foreground text-[10px] font-bold px-3 py-1.5 rounded-full mb-6 border border-border uppercase tracking-wider"
          >
            <Sparkles className="w-3 h-3 text-primary" />
            Nowy wymiar miasta
          </motion.div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-foreground leading-[1.1] mb-4 tracking-tight">
            Odkryj <br />
            <span className="gradient-text">Bydgoszcz</span> <br />
            na nowo.
          </h1>
          
          <p className="text-base sm:text-lg text-muted-foreground mb-8 leading-relaxed max-w-lg font-medium">
            Twój lifestylowy przewodnik po mieście. Najlepsze miejsca, inspirujące wydarzenia i kultura w jednym, eleganckim miejscu.
          </p>

          <div className="flex flex-wrap gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => document.getElementById("aktualnosci")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-foreground text-background font-bold px-6 py-3 rounded-full transition-all flex items-center gap-2 shadow-xl shadow-black/10 hover:shadow-2xl hover:shadow-black/20 text-sm"
            >
              Czytaj magazyn <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => document.getElementById("wydarzenia")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-background text-foreground font-bold px-6 py-3 rounded-full transition-all border-2 border-border hover:border-foreground flex items-center gap-2 text-sm"
            >
              <Calendar className="w-4 h-4" />
              Wydarzenia
            </motion.button>
          </div>
        </motion.div>

        {/* Hero Visuals - Animated Card Stack */}
        <div className="relative hidden lg:block">
          <HeroCardStack />
        </div>
      </div>
    </section>
  );
}

// ─── Aktualności Section ─────────────────────────────────────────────────────────
function AktualnosciSection() {
  const [activeCategory, setActiveCategory] = useState<string | "all">("all");
  
  const { results, status, loadMore } = usePaginatedQuery(
    api.articles.listPaginated,
    { category: activeCategory === "all" ? undefined : (activeCategory as any) },
    { initialNumItems: 7 }
  );

  const categories = [
    { id: "all", label: "Wszystkie" },
    { id: "miasto", label: "Miasto" },
    { id: "rozrywka", label: "Rozrywka" },
    { id: "kultura", label: "Kultura" },
    { id: "biznes", label: "Biznes" },
    { id: "gastronomia", label: "Gastronomia" },
  ];

  return (
    <section id="aktualnosci" className="scroll-mt-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner border border-primary/20">
            <TrendingUp className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight text-slate-900">Aktualności</h2>
            <p className="text-sm text-slate-500 mt-1 font-medium">Najnowsze artykuły, wywiady i relacje z życia miasta</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-105"
                  : "bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </motion.div>

      {status === "LoadingFirstPage" ? (
        <div className="flex flex-col gap-6">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="h-64 rounded-[2rem] bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-[2rem] border border-slate-100">
          <p className="text-lg text-slate-500 font-medium">Brak artykułów w tej kategorii.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {results.map((article, i) => (
            <ArticleCard key={article._id} article={article} index={i} list />
          ))}
          
          {status === "CanLoadMore" && (
            <div className="flex justify-center mt-8">
              <button
                onClick={() => loadMore(7)}
                className="bg-white text-slate-900 font-bold px-8 py-3.5 rounded-full transition-all border-2 border-slate-200 hover:border-slate-900 hover:bg-slate-50 flex items-center gap-2 text-sm shadow-sm"
              >
                Załaduj więcej
              </button>
            </div>
          )}
          {status === "LoadingMore" && (
            <div className="flex justify-center mt-8">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ─── Events Section ───────────────────────────────────────────────────────────
type EventFilter = "all" | "today" | "weekend" | "free";

function EventsSection() {
  const events = useQuery(api.events.getUpcoming, { limit: 6 });
  const [activeFilter, setActiveFilter] = useState<EventFilter>("all");

  const filters: { key: EventFilter; label: string }[] = [
    { key: "all", label: "Wszystkie" },
    { key: "today", label: "Dziś" },
    { key: "weekend", label: "Weekend" },
    { key: "free", label: "Darmowe" },
  ];

  const filteredEvents = events?.filter((event) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "free") return event.price?.toLowerCase().includes("bezpłat") || event.price?.toLowerCase().includes("darmow") || event.price === "0";
    if (activeFilter === "today") {
      const today = new Date();
      const eventDate = new Date(event.startDate);
      return eventDate.toDateString() === today.toDateString();
    }
    if (activeFilter === "weekend") {
      const eventDate = new Date(event.startDate);
      const day = eventDate.getDay();
      return day === 0 || day === 6;
    }
    return true;
  });

  return (
    <section id="wydarzenia" className="py-12 bg-muted/30 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
              <Music className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-black">Nadchodzące Wydarzenia</h2>
              <p className="text-xs text-muted-foreground">Co dzieje się w Bydgoszczy</p>
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  activeFilter === f.key
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "bg-background border border-border hover:bg-muted text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </motion.div>

        {!events ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filteredEvents && filteredEvents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 text-muted-foreground"
          >
            <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="font-semibold text-sm">Brak wydarzeń w tej kategorii</p>
            <p className="text-xs mt-1">Sprawdź inne filtry</p>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {(filteredEvents ?? events ?? []).map((event, i) => (
                <EventCard key={event._id} event={event} index={i} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}

// ─── Map Section ──────────────────────────────────────────────────────────────
function MapSection() {
  return (
    <section className="py-12 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 mb-6"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <MapIcon className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-xl font-black">Mapa Wydarzeń</h2>
            <p className="text-xs text-muted-foreground">Odkryj co dzieje się w Twojej okolicy</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="w-full h-[350px] rounded-2xl overflow-hidden border border-border shadow-xl relative"
        >
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d76684.18181115386!2d17.92751145!3d53.1234804!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47031386764ee6f3%3A0x49b6711617220f8c!2sBydgoszcz!5e0!3m2!1spl!2spl!4v1710000000000!5m2!1spl!2spl"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0"
          />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="bg-background/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-border text-xs font-semibold flex items-center gap-2">
              <MapIcon className="w-3.5 h-3.5 text-primary" />
              Przeglądaj interaktywną mapę Bydgoszczy
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Stats Banner ─────────────────────────────────────────────────────────────
function StatsBanner() {
  const stats = [
    { icon: Users, value: "120 000+", label: "Czytelników miesięcznie" },
    { icon: Calendar, value: "500+", label: "Wydarzeń każdego miesiąca" },
    { icon: Sparkles, value: "5", label: "Kategorii tematycznych" },
    { icon: Clock, value: "24/7", label: "Aktualizacje na bieżąco" },
  ];

  return (
    <section className="py-8 bg-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="text-center text-white"
            >
              <stat.icon className="w-5 h-5 mx-auto mb-2 text-white/70" />
              <p className="text-2xl font-black mb-1">{stat.value}</p>
              <p className="text-xs text-white/70">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Sidebar Widgets ──────────────────────────────────────────────────────────
function SidebarWidgets() {
  const latest = useQuery(api.articles.getLatest, { limit: 6 });

  return (
    <aside className="space-y-4 flex flex-col">
      <WeatherWidget />
      <PatronageSlider />
      
      {/* Polecane działy */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden p-3 space-y-2">
        <h3 className="font-bold text-xs flex items-center gap-2 mb-1">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          Polecane działy
        </h3>
        
        <button className="w-full group relative overflow-hidden rounded-lg p-3 flex items-center gap-3 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100 hover:shadow-md transition-all">
          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <Activity className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-sm text-blue-900">Medyczna Bydgoszcz</h4>
            <p className="text-[9px] text-blue-700/70 font-medium uppercase tracking-wider">Zdrowie i medycyna</p>
          </div>
          <ChevronRight className="w-3 h-3 text-blue-300 absolute right-3 group-hover:translate-x-1 transition-transform" />
        </button>

        <button className="w-full group relative overflow-hidden rounded-lg p-3 flex items-center gap-3 bg-gradient-to-br from-purple-50 to-fuchsia-50 border border-purple-100 hover:shadow-md transition-all">
          <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <Music className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-sm text-purple-900">Klubowa Bydgoszcz</h4>
            <p className="text-[9px] text-purple-700/70 font-medium uppercase tracking-wider">Życie nocne i imprezy</p>
          </div>
          <ChevronRight className="w-3 h-3 text-purple-300 absolute right-3 group-hover:translate-x-1 transition-transform" />
        </button>

        <button className="w-full group relative overflow-hidden rounded-lg p-3 flex items-center gap-3 bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 hover:shadow-md transition-all">
          <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <UtensilsCrossed className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-sm text-orange-900">Kuchnia Bydgoska</h4>
            <p className="text-[9px] text-orange-700/70 font-medium uppercase tracking-wider">Lokalne smaki</p>
          </div>
          <ChevronRight className="w-3 h-3 text-orange-300 absolute right-3 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <NewsletterSection />

      {/* Latest Articles */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-3 py-2.5 border-b border-border flex items-center justify-between">
          <h3 className="font-bold text-xs flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-primary" />
            Najnowsze
          </h3>
          <button className="text-[10px] text-primary font-semibold hover:underline flex items-center gap-1">
            Więcej <ArrowRight className="w-2.5 h-2.5" />
          </button>
        </div>
        <div className="p-1.5">
          {!latest
            ? [...Array(5)].map((_, i) => (
                <div key={i} className="h-12 rounded-lg bg-muted animate-pulse mb-1.5" />
              ))
            : latest.map((article, i) => (
                <ArticleCard key={article._id} article={article} index={i} compact />
              ))}
        </div>
      </div>

      <SocialWidget />
    </aside>
  );
}

// ─── Category sections config ─────────────────────────────────────────────────
const categorySections = [
  {
    id: "miasto",
    title: "Miasto",
    category: "miasto" as const,
    description: "Rozwój, inwestycje i życie miejskie",
    icon: <Building2 className="w-5 h-5 text-blue-600" />,
    accentColor: "bg-blue-100",
    bgColor: "",
  },
  {
    id: "rozrywka",
    title: "Rozrywka",
    category: "rozrywka" as const,
    description: "Koncerty, wystawy i życie nocne",
    icon: <Music className="w-5 h-5 text-purple-600" />,
    accentColor: "bg-purple-100",
    bgColor: "bg-muted/30",
  },
  {
    id: "kultura",
    title: "Kultura",
    category: "kultura" as const,
    description: "Teatr, muzea i festiwale",
    icon: <Palette className="w-5 h-5 text-amber-600" />,
    accentColor: "bg-amber-100",
    bgColor: "",
  },
  {
    id: "biznes",
    title: "Biznes",
    category: "biznes" as const,
    description: "Gospodarka i przedsiębiorczość",
    icon: <Briefcase className="w-5 h-5 text-emerald-600" />,
    accentColor: "bg-emerald-100",
    bgColor: "bg-muted/30",
  },
  {
    id: "gastronomia",
    title: "Gastronomia",
    category: "gastronomia" as const,
    description: "Restauracje, kawiarnie i lokalne smaki",
    icon: <UtensilsCrossed className="w-5 h-5 text-orange-600" />,
    accentColor: "bg-orange-100",
    bgColor: "",
  },
];

// ─── Main Landing Page ────────────────────────────────────────────────────────
export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <StoriesSection />

      {/* Main content with sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <AktualnosciSection />
          </div>
          <div className="lg:col-span-1">
            <SidebarWidgets />
          </div>
        </div>
      </div>

      <StatsBanner />
      <EventsSection />
      <MapSection />

      {categorySections.map((section) => (
        <CategorySection key={section.id} {...section} />
      ))}

      <Footer />
    </div>
  );
}