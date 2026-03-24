import Navbar from "@/components/Navbar";
import CategorySection from "@/components/CategorySection";
import Footer from "@/components/Footer";
import StoriesSection from "@/components/StoriesSection";
import HeroSection from "@/components/landing/HeroSection";
import AktualnosciSection from "@/components/landing/AktualnosciSection";
import StatsBanner from "@/components/landing/StatsBanner";
import SidebarWidgets from "@/components/landing/SidebarWidgets";
import BydgoszczanieSlider from "@/components/landing/BydgoszczanieSlider";
import { HomepageDirectoryFeedSections } from "@/components/landing/HomepageDirectoryFeed";
import HomepageHeroAd from "@/components/ads/HomepageHeroAd";
import PartnerLogosStrip from "@/components/ads/PartnerLogosStrip";
import SEO from "@/components/SEO";
import { Building2, Music, Palette, Briefcase, UtensilsCrossed, Users, Zap, MapPin, ChevronRight, CalendarDays } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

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

function HomepageFeedBand({
  icon,
  title,
  description,
  shellClassName,
  glowClassName,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  shellClassName?: string;
  glowClassName?: string;
  children: ReactNode;
}) {
  return (
    <section className={`relative overflow-hidden ${shellClassName ?? ""}`}>
      <div className={`pointer-events-none absolute inset-0 ${glowClassName ?? ""}`} />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-3 inline-flex items-center gap-3 rounded-full bg-white/70 px-3 py-2 shadow-[0_18px_40px_-30px_rgba(15,23,42,0.22)] backdrop-blur-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0066B3] text-white shadow-sm">
            {icon}
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#0066B3]">Love Bydgoszcz x Katalog</p>
            <h2 className="text-sm font-black text-slate-900 sm:text-base">{title}</h2>
          </div>
          <p className="hidden text-xs text-slate-500 lg:block">{description}</p>
        </div>
        {children}
      </div>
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

      <HomepageFeedBand
        key="homepage-places-band"
        icon={<MapPin className="h-4 w-4" />}
        title="Polecane miejsca z katalogu"
        description="Najciekawsze miejsca z katalogu osadzone bezpośrednio na homepage portalu."
        shellClassName="pb-3"
        glowClassName="bg-[radial-gradient(circle_at_18%_18%,rgba(14,165,233,0.10),transparent_26%),radial-gradient(circle_at_84%_20%,rgba(59,130,246,0.08),transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.2),rgba(248,250,252,0.7))]"
      >
        <HomepageDirectoryFeedSections key="homepage-places-feed" sections={["places"]} backgroundClassName="bg-transparent" />
      </HomepageFeedBand>

      <StatsBanner />
      
      <BydgoszczanieSlider />

      <HomepageFeedBand
        key="homepage-events-band"
        icon={<CalendarDays className="h-4 w-4" />}
        title="Najbliższe wydarzenia z katalogu"
        description="Szybki przegląd tego, co dzieje się teraz w Bydgoszczy."
        shellClassName="py-2"
        glowClassName="bg-[radial-gradient(circle_at_14%_16%,rgba(59,130,246,0.10),transparent_24%),radial-gradient(circle_at_82%_18%,rgba(14,165,233,0.08),transparent_22%),linear-gradient(180deg,rgba(239,246,255,0.28),rgba(248,250,252,0.82))]"
      >
        <HomepageDirectoryFeedSections key="homepage-events-feed" sections={["events"]} backgroundClassName="bg-transparent" />
      </HomepageFeedBand>

      <div className="relative -mt-14 overflow-hidden pt-14">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,247,237,0)_0%,rgba(255,247,237,0)_12%,rgba(255,247,237,0.34)_22%,rgba(248,250,252,0.88)_34%,rgba(255,247,237,0.9)_46%,rgba(248,250,252,0.94)_68%,rgba(255,255,255,0.98)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(circle_at_12%_18%,rgba(14,165,233,0.14),transparent_24%),radial-gradient(circle_at_52%_8%,rgba(217,70,239,0.08),transparent_24%),radial-gradient(circle_at_84%_16%,rgba(245,158,11,0.14),transparent_22%),linear-gradient(180deg,rgba(255,247,237,0.12),transparent)]" />
        <div className="pointer-events-none absolute inset-x-0 top-12 h-[38rem] bg-[radial-gradient(circle_at_12%_20%,rgba(14,165,233,0.12),transparent_24%),radial-gradient(circle_at_84%_18%,rgba(245,158,11,0.14),transparent_22%),radial-gradient(circle_at_50%_52%,rgba(251,191,36,0.08),transparent_28%),radial-gradient(circle_at_18%_78%,rgba(236,72,153,0.08),transparent_20%),radial-gradient(circle_at_82%_72%,rgba(59,130,246,0.08),transparent_22%)]" />
        <div className="pointer-events-none absolute left-[-4rem] top-32 h-56 w-56 rounded-full border border-sky-200/40 bg-sky-100/20 blur-3xl" />
        <div className="pointer-events-none absolute right-[-3rem] top-64 h-64 w-64 rounded-full border border-amber-200/40 bg-amber-100/25 blur-3xl" />
        <div className="pointer-events-none absolute left-[12%] bottom-40 h-40 w-40 rounded-full border border-rose-200/40 bg-rose-100/20 blur-3xl" />
        <div className="pointer-events-none absolute right-[8%] bottom-28 h-48 w-48 rounded-full border border-blue-200/40 bg-blue-100/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.92))]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 top-24 opacity-[0.16]" style={{ backgroundImage: "linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)", backgroundSize: "36px 36px" }} />

        <div className="relative z-10">
          <section className="max-w-7xl mx-auto px-4 pb-4 sm:px-6 lg:px-8">
            <PartnerLogosStrip title="Partnerzy Love Bydgoszcz" className="pt-4" />
          </section>

          {categorySections.map((section, index) => (
            <CategorySection
              key={section.id}
              {...section}
              className={index === 0 ? "pt-4" : ""}
            />
          ))}

          <HomepageFeedBand
            key="homepage-businesses-band"
            icon={<Briefcase className="h-4 w-4" />}
            title="Nowe firmy w bazie"
            description="Najnowsze profile firm z katalogu, już na samym dole homepage przed stopką."
            shellClassName="pt-6 pb-2"
            glowClassName="bg-[radial-gradient(circle_at_16%_22%,rgba(236,72,153,0.08),transparent_22%),radial-gradient(circle_at_84%_18%,rgba(59,130,246,0.08),transparent_20%),linear-gradient(180deg,rgba(255,255,255,0.14),rgba(255,255,255,0))]"
          >
            <HomepageDirectoryFeedSections key="homepage-businesses-feed" sections={["businesses"]} backgroundClassName="bg-transparent" />
          </HomepageFeedBand>

          <Footer />
        </div>
      </div>
    </div>
  );
}
