import { motion } from "framer-motion";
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
} from "lucide-react";

function HeroSection() {
  return (
    <section className="relative min-h-[70vh] flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1600&q=80"
          alt="Bydgoszcz"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-flex items-center gap-2 bg-primary/90 text-white text-xs font-semibold px-3 py-1.5 rounded-full mb-4"
          >
            <Flame className="w-3.5 h-3.5" />
            Twój portal o Bydgoszczy
          </motion.div>

          <h1 className="text-5xl sm:text-6xl font-black text-white leading-tight mb-4">
            <span className="text-primary">Love</span>
            <br />
            Bydgoszcz
          </h1>
          <p className="text-lg text-white/80 mb-6 leading-relaxed">
            Odkryj najlepsze miejsca, wydarzenia i aktualności z Bydgoszczy.
            Kultura, rozrywka, biznes i gastronomia w jednym miejscu.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => document.querySelector("#na-topie")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-primary hover:bg-primary/90 text-white font-semibold px-6 py-3 rounded-xl transition-colors flex items-center gap-2"
            >
              Na topie <TrendingUp className="w-4 h-4" />
            </button>
            <button
              onClick={() => document.querySelector("#wydarzenia")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3 rounded-xl backdrop-blur-sm transition-colors border border-white/20"
            >
              Nadchodzące wydarzenia
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function NaTopieSection() {
  const featured = useQuery(api.articles.getFeatured);

  return (
    <section id="na-topie" className="py-16 bg-background scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 mb-8"
        >
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Na Topie</h2>
            <p className="text-sm text-muted-foreground">Najważniejsze i najnowsze informacje</p>
          </div>
        </motion.div>

        {!featured ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.slice(0, 3).map((article, i) => (
              <ArticleCard key={article._id} article={article} featured index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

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
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <MapIcon className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Mapa Wydarzeń</h2>
            <p className="text-sm text-muted-foreground">Odkryj co dzieje się w Twojej okolicy</p>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="w-full h-[400px] rounded-2xl overflow-hidden border border-border shadow-sm relative bg-muted"
        >
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d76684.18181115386!2d17.92751145!3d53.1234804!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47031386764ee6f3%3A0x49b6711617220f8c!2sBydgoszcz!5e0!3m2!1sen!2spl!4v1710000000000!5m2!1sen!2spl"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0"
          ></iframe>
          
          {/* Overlay for interactivity hint */}
          <div className="absolute bottom-4 left-4 right-4 flex justify-center pointer-events-none">
            <div className="bg-background/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-border text-sm font-medium flex items-center gap-2 pointer-events-auto">
              <MapIcon className="w-4 h-4 text-primary" />
              Przeglądaj interaktywną mapę
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function EventsSection() {
  const events = useQuery(api.events.getUpcoming, { limit: 6 });

  return (
    <section id="wydarzenia" className="py-16 bg-muted/30 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
              <Music className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Nadchodzące Wydarzenia</h2>
              <p className="text-sm text-muted-foreground">Co dzieje się w Bydgoszczy</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            {["Wszystkie", "Dziś", "Weekend", "Darmowe"].map((filter, i) => (
              <button
                key={filter}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  i === 0 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-background border border-border hover:bg-muted text-foreground"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </motion.div>
        
        {/* Mobile filters */}
        <div className="flex sm:hidden overflow-x-auto pb-4 mb-4 gap-2 snap-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {["Wszystkie", "Dziś", "Weekend", "Darmowe"].map((filter, i) => (
            <button
              key={filter}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap snap-start transition-colors ${
                i === 0 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-background border border-border hover:bg-muted text-foreground"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {!events ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map((event, i) => (
              <EventCard key={event._id} event={event} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function SidebarWidgets() {
  const latest = useQuery(api.articles.getLatest, { limit: 5 });

  return (
    <aside className="space-y-6">
      <WeatherWidget />
      <NewsletterSection />
      <SocialWidget />

      {/* Latest Articles */}
      <div className="bg-card rounded-2xl p-5 border border-border shadow-sm">
        <h3 className="font-bold text-base mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          Najnowsze
        </h3>
        <div className="space-y-1">
          {!latest
            ? [...Array(4)].map((_, i) => (
                <div key={i} className="h-16 rounded-xl bg-muted animate-pulse mb-2" />
              ))
            : latest.map((article, i) => (
                <ArticleCard key={article._id} article={article} index={i} />
              ))}
        </div>
      </div>
    </aside>
  );
}

const categorySections = [
  {
    id: "miasto",
    title: "Miasto",
    category: "miasto" as const,
    description: "Rozwój, inwestycje i życie miejskie",
    icon: <Building2 className="w-5 h-5 text-blue-600" />,
    accentColor: "bg-blue-100",
  },
  {
    id: "rozrywka",
    title: "Rozrywka",
    category: "rozrywka" as const,
    description: "Koncerty, wystawy i życie nocne",
    icon: <Music className="w-5 h-5 text-purple-600" />,
    accentColor: "bg-purple-100",
  },
  {
    id: "kultura",
    title: "Kultura",
    category: "kultura" as const,
    description: "Teatr, muzea i festiwale",
    icon: <Palette className="w-5 h-5 text-amber-600" />,
    accentColor: "bg-amber-100",
  },
  {
    id: "biznes",
    title: "Biznes",
    category: "biznes" as const,
    description: "Gospodarka i przedsiębiorczość",
    icon: <Briefcase className="w-5 h-5 text-green-600" />,
    accentColor: "bg-green-100",
  },
  {
    id: "gastronomia",
    title: "Gastronomia",
    category: "gastronomia" as const,
    description: "Restauracje, kawiarnie i lokalne smaki",
    icon: <UtensilsCrossed className="w-5 h-5 text-orange-600" />,
    accentColor: "bg-orange-100",
  },
];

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

      <EventsSection />
      
      <MapSection />

      {/* Category Sections */}
      {categorySections.map((section) => (
        <CategorySection key={section.id} {...section} />
      ))}

      <Footer />
    </div>
  );
}