import Navbar from "@/components/Navbar";
import CategorySection from "@/components/CategorySection";
import Footer from "@/components/Footer";
import StoriesSection from "@/components/StoriesSection";
import HeroSection from "@/components/landing/HeroSection";
import AktualnosciSection from "@/components/landing/AktualnosciSection";
import EventsSection from "@/components/landing/EventsSection";
import StatsBanner from "@/components/landing/StatsBanner";
import SidebarWidgets from "@/components/landing/SidebarWidgets";
import BydgoszczanieSlider from "@/components/landing/BydgoszczanieSlider";
import HomepageHeroAd from "@/components/ads/HomepageHeroAd";
import PartnerLogosStrip from "@/components/ads/PartnerLogosStrip";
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
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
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
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[radial-gradient(circle_at_10%_10%,rgba(14,165,233,0.12),transparent_30%),radial-gradient(circle_at_82%_12%,rgba(251,191,36,0.12),transparent_24%),radial-gradient(circle_at_50%_42%,rgba(59,130,246,0.06),transparent_34%),radial-gradient(circle_at_18%_78%,rgba(14,165,233,0.10),transparent_26%),radial-gradient(circle_at_84%_74%,rgba(251,191,36,0.10),transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.88)_24%,rgba(255,255,255,0.94)_58%,rgba(248,250,252,0.98))]" />
        <div className="pointer-events-none absolute left-[8%] top-16 h-28 w-28 rounded-full bg-sky-200/20 blur-3xl" />
        <div className="pointer-events-none absolute right-[10%] top-20 h-24 w-24 rounded-full bg-amber-200/20 blur-3xl" />
        <div className="pointer-events-none absolute left-[26%] top-[40%] h-24 w-24 rounded-full bg-blue-200/15 blur-3xl" />
        <div className="pointer-events-none absolute left-[12%] top-[72%] h-24 w-24 rounded-full bg-sky-200/15 blur-3xl" />
        <div className="pointer-events-none absolute right-[14%] top-[70%] h-20 w-20 rounded-full bg-amber-200/15 blur-3xl" />
        <div className="relative z-10">
          <HomepageHeroAd />
          <HeroSection />
          <StoriesSection />
        </div>
      </div>

      <HomepageUpdatesStrip />

      {/* Main content with sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-8">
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

      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.92)_0%,rgba(248,250,252,0.96)_16%,rgba(255,248,240,0.9)_48%,rgba(255,255,255,0.98)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-10 h-[38rem] bg-[radial-gradient(circle_at_12%_20%,rgba(14,165,233,0.12),transparent_24%),radial-gradient(circle_at_84%_18%,rgba(245,158,11,0.14),transparent_22%),radial-gradient(circle_at_50%_52%,rgba(251,191,36,0.08),transparent_28%),radial-gradient(circle_at_18%_78%,rgba(236,72,153,0.08),transparent_20%),radial-gradient(circle_at_82%_72%,rgba(59,130,246,0.08),transparent_22%)]" />
        <div className="pointer-events-none absolute left-[-4rem] top-32 h-56 w-56 rounded-full border border-sky-200/40 bg-sky-100/20 blur-3xl" />
        <div className="pointer-events-none absolute right-[-3rem] top-64 h-64 w-64 rounded-full border border-amber-200/40 bg-amber-100/25 blur-3xl" />
        <div className="pointer-events-none absolute left-[12%] bottom-40 h-40 w-40 rounded-full border border-rose-200/40 bg-rose-100/20 blur-3xl" />
        <div className="pointer-events-none absolute right-[8%] bottom-28 h-48 w-48 rounded-full border border-blue-200/40 bg-blue-100/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.92))]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.22]" style={{ backgroundImage: "linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)", backgroundSize: "36px 36px" }} />

        <div className="relative z-10">
          <section className="relative max-w-7xl mx-auto overflow-hidden rounded-[2.5rem] border border-white/60 bg-[radial-gradient(circle_at_12%_18%,rgba(14,165,233,0.18),transparent_22%),radial-gradient(circle_at_88%_18%,rgba(251,191,36,0.18),transparent_20%),linear-gradient(135deg,rgba(248,250,252,0.96),rgba(255,247,237,0.98)_40%,rgba(240,249,255,0.96))] px-4 pt-3 pb-4 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:px-6 lg:px-8">
            <div className="pointer-events-none absolute left-10 top-2 h-24 w-24 rounded-full bg-sky-200/30 blur-3xl" />
            <div className="pointer-events-none absolute right-12 top-3 h-28 w-28 rounded-full bg-amber-200/30 blur-3xl" />
            <div className="pointer-events-none absolute inset-0 opacity-[0.14]" style={{ backgroundImage: "linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)", backgroundSize: "26px 26px" }} />
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-slate-200/80 to-transparent" />
            <PartnerLogosStrip title="Partnerzy Love Bydgoszcz" className="pt-4" />
          </section>

          {categorySections.map((section, index) => (
            <CategorySection
              key={section.id}
              {...section}
              className={index === 0 ? "pt-4" : ""}
            />
          ))}

          <Footer />
        </div>
      </div>
    </div>
  );
}
