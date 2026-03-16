import Navbar from "@/components/Navbar";
import CategorySection from "@/components/CategorySection";
import Footer from "@/components/Footer";
import StoriesSection from "@/components/StoriesSection";
import HeroSection from "@/components/landing/HeroSection";
import AktualnosciSection from "@/components/landing/AktualnosciSection";
import EventsSection from "@/components/landing/EventsSection";
import MapSection from "@/components/landing/MapSection";
import StatsBanner from "@/components/landing/StatsBanner";
import SidebarWidgets from "@/components/landing/SidebarWidgets";
import BydgoszczanieSlider from "@/components/landing/BydgoszczanieSlider";
import SEO from "@/components/SEO";
import { Building2, Music, Palette, Briefcase, UtensilsCrossed, Users, Zap, MapPin, ChevronRight } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";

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
  {
    id: "bydgoszczanie",
    title: "Bydgoszczanie",
    category: "bydgoszczanie" as const,
    description: "Poznaj niezwykłych ludzi z naszego miasta",
    icon: <Users className="w-5 h-5 text-rose-600" />,
    accentColor: "bg-rose-100",
    bgColor: "bg-muted/30",
  },
];

function HomepageUpdatesStrip() {
  const updates = useQuery(api.updates.list, {});

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
  };

  const CATEGORY_COLORS: Record<string, string> = {
    miasto: "bg-blue-100 text-blue-700",
    rozrywka: "bg-pink-100 text-pink-700",
    kultura: "bg-purple-100 text-purple-700",
    biznes: "bg-green-100 text-green-700",
    gastronomia: "bg-orange-100 text-orange-700",
    bydgoszczanie: "bg-cyan-100 text-cyan-700",
    medyczna: "bg-teal-100 text-teal-700",
  };

  const CATEGORY_LABELS: Record<string, string> = {
    miasto: "Miasto",
    rozrywka: "Rozrywka",
    kultura: "Kultura",
    biznes: "Biznes",
    gastronomia: "Gastronomia",
    bydgoszczanie: "Bydgoszczanie",
    medyczna: "Medycyna",
  };

  const latest = updates?.slice(0, 5) ?? [];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="bg-gradient-to-r from-amber-50 via-white to-orange-50 border border-amber-200/60 rounded-3xl p-5 shadow-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center shadow-sm shadow-amber-200">
              <Zap className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-base">Najnowsze aktualizacje</h3>
              <p className="text-xs text-slate-500">Bieżące informacje z Bydgoszczy</p>
            </div>
          </div>
          <Link
            to="/aktualizacje"
            className="flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-xl transition-colors"
          >
            Wszystkie
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!updates ? (
          <div className="flex gap-3 overflow-hidden">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 w-48 shrink-0 rounded-2xl bg-amber-100/50 animate-pulse" />
            ))}
          </div>
        ) : latest.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">Brak aktualizacji</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {latest.map((upd, i) => (
              <motion.div
                key={upd._id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="bg-white rounded-2xl border border-amber-100 p-3 hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                  <span className="text-xs font-black text-amber-500">{formatTime(upd.publishedAt)}</span>
                  {upd.category && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${CATEGORY_COLORS[upd.category] || "bg-slate-100 text-slate-600"}`}>
                      {CATEGORY_LABELS[upd.category] || upd.category}
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">{upd.title}</p>
                {upd.location && (
                  <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-0.5">
                    <MapPin className="w-2.5 h-2.5 shrink-0" /> {upd.location}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Strona Główna" 
        description="Love Bydgoszcz - Najlepszy portal informacyjny o Bydgoszczy. Wiadomości, wydarzenia, kultura i biznes."
      />
      <Navbar />
      <HeroSection />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-[2rem] border border-sky-200/80 bg-gradient-to-r from-sky-50 via-white to-cyan-50 px-5 py-4 shadow-sm"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500 text-white shadow-lg shadow-sky-200">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-sky-600">Na zywo</p>
                <h2 className="text-lg font-black tracking-tight text-slate-900">Pogoda i miejskie aktualizacje wracaja na strone glowna</h2>
                <p className="text-sm text-slate-600">Szybszy podglad najwazniejszych sygnalow z Bydgoszczy bez przechodzenia do osobnych widokow.</p>
              </div>
            </div>
            <Link
              to="/aktualizacje"
              className="inline-flex items-center gap-2 self-start rounded-2xl bg-slate-900 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-800"
            >
              Zobacz feed
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </section>
      <StoriesSection />

      <HomepageUpdatesStrip />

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
      
      <BydgoszczanieSlider />

      <EventsSection />

      {categorySections.map((section) => (
        <CategorySection key={section.id} {...section} />
      ))}

      <Footer />
    </div>
  );
}
