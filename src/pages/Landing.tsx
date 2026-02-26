import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import WeatherWidget from "@/components/WeatherWidget";
import ArticleCard from "@/components/ArticleCard";
import EventCard from "@/components/EventCard";
import CategorySection from "@/components/CategorySection";
import NewsletterSection from "@/components/NewsletterSection";
import SocialWidget from "@/components/SocialWidget";
import Footer from "@/components/Footer";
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
} from "lucide-react";

// ─── Hero Section ────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section className="relative min-h-[85vh] flex items-end overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1800&q=85"
          alt="Bydgoszcz"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
      </div>

      {/* Floating stats */}
      <div className="absolute top-24 right-8 hidden lg:flex flex-col gap-3 z-10">
        {[
          { icon: Users, value: "120K+", label: "Czytelników" },
          { icon: Calendar, value: "500+", label: "Wydarzeń/mies." },
          { icon: Star, value: "4.9", label: "Ocena portalu" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.8 + i * 0.15 }}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3 text-white text-right"
          >
            <p className="text-xl font-black">{stat.value}</p>
            <p className="text-xs text-white/70">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="inline-flex items-center gap-2 bg-primary text-white text-xs font-bold px-4 py-2 rounded-full mb-6 shadow-lg"
          >
            <Flame className="w-3.5 h-3.5" />
            Twój portal miejski #1 w Bydgoszczy
          </motion.div>

          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black text-white leading-none mb-6">
            <span className="text-primary">Love</span>
            <br />
            <span>Bydgoszcz</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-white/75 mb-8 leading-relaxed max-w-xl">
            Odkryj najlepsze miejsca, wydarzenia i aktualności. Kultura, rozrywka, biznes i gastronomia — wszystko w jednym miejscu.
          </p>

          <div className="flex flex-wrap gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => document.getElementById("na-topie")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-primary hover:bg-primary/90 text-white font-bold px-7 py-3.5 rounded-2xl transition-colors flex items-center gap-2 shadow-lg shadow-primary/30"
            >
              <TrendingUp className="w-4 h-4" />
              Na topie
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => document.getElementById("wydarzenia")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-7 py-3.5 rounded-2xl backdrop-blur-sm transition-colors border border-white/25 flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Nadchodzące wydarzenia
            </motion.button>
          </div>

          {/* Category quick links */}
          <div className="flex flex-wrap gap-2 mt-8">
            {["Miasto", "Rozrywka", "Kultura", "Biznes", "Gastronomia"].map((cat) => (
              <button
                key={cat}
                onClick={() => document.getElementById(cat.toLowerCase())?.scrollIntoView({ behavior: "smooth" })}
                className="text-xs font-semibold text-white/70 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full transition-colors border border-white/10"
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Na Topie Section ─────────────────────────────────────────────────────────
function NaTopieSection() {
  const featured = useQuery(api.articles.getFeatured);

  return (
    <section id="na-topie" className="scroll-mt-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between mb-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-black">Na Topie</h2>
            <p className="text-xs text-muted-foreground">Najważniejsze i najnowsze informacje</p>
          </div>
        </div>
        <button className="hidden sm:flex items-center gap-1.5 text-sm text-primary font-semibold hover:underline">
          Wszystkie <ChevronRight className="w-4 h-4" />
        </button>
      </motion.div>

      {!featured ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-72 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {featured.slice(0, 4).map((article, i) => (
            <ArticleCard key={article._id} article={article} featured index={i} />
          ))}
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
    <section id="wydarzenia" className="py-16 bg-muted/30 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-100 flex items-center justify-center">
              <Music className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-2xl font-black">Nadchodzące Wydarzenia</h2>
              <p className="text-xs text-muted-foreground">Co dzieje się w Bydgoszczy</p>
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filteredEvents && filteredEvents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 text-muted-foreground"
          >
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">Brak wydarzeń w tej kategorii</p>
            <p className="text-sm mt-1">Sprawdź inne filtry</p>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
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
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 mb-8"
        >
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 flex items-center justify-center">
            <MapIcon className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-2xl font-black">Mapa Wydarzeń</h2>
            <p className="text-xs text-muted-foreground">Odkryj co dzieje się w Twojej okolicy</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="w-full h-[450px] rounded-3xl overflow-hidden border border-border shadow-xl relative"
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
            <div className="bg-background/95 backdrop-blur-sm px-5 py-2.5 rounded-full shadow-lg border border-border text-sm font-semibold flex items-center gap-2">
              <MapIcon className="w-4 h-4 text-primary" />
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
    <section className="py-12 bg-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="text-center text-white"
            >
              <stat.icon className="w-6 h-6 mx-auto mb-2 text-white/70" />
              <p className="text-3xl font-black mb-1">{stat.value}</p>
              <p className="text-sm text-white/70">{stat.label}</p>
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
    <aside className="space-y-5 sticky top-24">
      <WeatherWidget />
      <NewsletterSection />

      {/* Latest Articles */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            Najnowsze
          </h3>
          <button className="text-xs text-primary font-semibold hover:underline flex items-center gap-1">
            Więcej <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="p-2">
          {!latest
            ? [...Array(5)].map((_, i) => (
                <div key={i} className="h-14 rounded-xl bg-muted animate-pulse mb-2" />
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

      {/* Main content with sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <NaTopieSection />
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