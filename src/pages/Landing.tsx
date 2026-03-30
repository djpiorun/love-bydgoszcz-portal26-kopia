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
import { Building2, Music, Palette, Briefcase, UtensilsCrossed, Users, Zap, MapPin, ChevronRight, Trophy, HardHat, Target } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileLanding from "@/components/mobile/MobileLanding";
import MobileBottomNav from "@/components/MobileBottomNav";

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
  {
    id: "sport",
    title: "Sport",
    category: "sport" as const,
    description: "Mecze, wyniki i lokalne emocje sportowe",
    icon: <Trophy className="w-5 h-5 text-blue-600" />,
    accentColor: "bg-blue-100",
    bgColor: "",
  },
  {
    id: "polityka",
    title: "Polityka",
    category: "polityka" as const,
    description: "Samorząd, decyzje i lokalna debata",
    icon: <Building2 className="w-5 h-5 text-slate-700" />,
    accentColor: "bg-slate-100",
    bgColor: "bg-muted/30",
  },
  {
    id: "inwestycje",
    title: "Inwestycje",
    category: "inwestycje" as const,
    description: "Budowy, remonty i rozwój infrastruktury",
    icon: <HardHat className="w-5 h-5 text-amber-600" />,
    accentColor: "bg-amber-100",
    bgColor: "",
  },
  {
    id: "nasze-dzialania",
    title: "Nasze Działania",
    category: "nasze_dzialania" as const,
    description: "Akcje, kampanie i projekty redakcji",
    icon: <Target className="w-5 h-5 text-purple-600" />,
    accentColor: "bg-purple-100",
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
    miasto: "bg-blue-100 text-blue-700 dark:bg-blue-500/18 dark:text-blue-200",
    rozrywka: "bg-pink-100 text-pink-700 dark:bg-pink-500/18 dark:text-pink-200",
    kultura: "bg-purple-100 text-purple-700 dark:bg-purple-500/18 dark:text-purple-200",
    biznes: "bg-green-100 text-green-700 dark:bg-emerald-500/18 dark:text-emerald-200",
    gastronomia: "bg-orange-100 text-orange-700 dark:bg-orange-500/18 dark:text-orange-200",
    bydgoszczanie: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/18 dark:text-cyan-200",
    medyczna: "bg-teal-100 text-teal-700 dark:bg-teal-500/18 dark:text-teal-200",
    sport: "bg-blue-100 text-blue-700 dark:bg-blue-500/18 dark:text-blue-200",
    polityka: "bg-slate-100 text-slate-700 dark:bg-slate-500/18 dark:text-slate-200",
    inwestycje: "bg-amber-100 text-amber-700 dark:bg-amber-500/18 dark:text-amber-200",
    nasze_dzialania: "bg-purple-100 text-purple-700 dark:bg-purple-500/18 dark:text-purple-200",
  };

  const CATEGORY_LABELS: Record<string, string> = {
    miasto: "Miasto",
    rozrywka: "Rozrywka",
    kultura: "Kultura",
    biznes: "Biznes",
    gastronomia: "Gastronomia",
    bydgoszczanie: "Bydgoszczanie",
    medyczna: "Medycyna",
    sport: "Sport",
    polityka: "Polityka",
    inwestycje: "Inwestycje",
    nasze_dzialania: "Nasze Działania",
  };

  const latest = updates?.slice(0, 5) ?? [];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl border border-amber-200/60 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-5 shadow-sm dark:border-amber-300/20 dark:bg-[linear-gradient(130deg,rgba(57,34,18,0.72),rgba(24,30,46,0.8)_46%,rgba(43,26,16,0.72))] dark:shadow-[0_22px_56px_-34px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 shadow-sm shadow-amber-200 dark:shadow-amber-700/30">
              <Zap className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-amber-100">Najnowsze aktualizacje</h3>
              <p className="text-xs text-slate-500 dark:text-amber-50/70">Bieżące informacje z Bydgoszczy</p>
            </div>
          </div>
          <Link
            to="/aktualizacje"
            className="flex items-center gap-1.5 rounded-[1.1rem] bg-amber-100 px-3.5 py-1.5 text-xs font-extrabold text-amber-700 transition-all duration-300 hover:bg-amber-200 hover:text-amber-800 hover:shadow-sm dark:bg-amber-500/18 dark:text-amber-100 dark:hover:bg-amber-500/30"
          >
            Wszystkie
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!updates ? (
          <div className="flex gap-3 overflow-hidden">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 w-48 shrink-0 animate-pulse rounded-[1.25rem] bg-gradient-to-br from-amber-100/60 to-amber-50/40 shadow-sm border border-amber-100/40 dark:from-amber-500/16 dark:to-amber-500/10 dark:border-amber-500/20" />
            ))}
          </div>
        ) : latest.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-400 dark:text-amber-50/60">Brak aktualizacji</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {latest.map((upd, i) => (
              <motion.div
                key={upd._id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[1.25rem] border border-amber-100/80 dark:border-amber-500/15 bg-white dark:bg-card/60 p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:hover:border-amber-500/25 dark:hover:bg-card/80"
              >
                <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                  <span className="text-xs font-black text-amber-500 dark:text-amber-300">{formatTime(upd.publishedAt)}</span>
                  {upd.category && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${CATEGORY_COLORS[upd.category] || "bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-200"}`}>
                      {CATEGORY_LABELS[upd.category] || upd.category}
                    </span>
                  )}
                </div>
                <p className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">{upd.title}</p>
                {upd.location && (
                  <p className="mt-1 flex items-center gap-0.5 text-[10px] text-slate-400 dark:text-slate-300/70">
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
  shellClassName,
  children,
}: {
  shellClassName?: string;
  children: ReactNode;
}) {
  return (
    <section className={`relative overflow-visible ${shellClassName ?? ""}`}>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  );
}

export default function Landing() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <>
        <SEO
          title="Strona Główna"
          description="Love Bydgoszcz - Najlepszy portal informacyjny o Bydgoszczy. Wiadomości, wydarzenia, kultura i biznes."
        />
        <MobileLanding />
        <MobileBottomNav />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Strona Główna" 
        description="Love Bydgoszcz - Najlepszy portal informacyjny o Bydgoszczy. Wiadomości, wydarzenia, kultura i biznes."
      />
      <Navbar />
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[radial-gradient(circle_at_8%_8%,rgba(14,165,233,0.14),transparent_32%),radial-gradient(circle_at_84%_10%,rgba(251,191,36,0.14),transparent_26%),radial-gradient(circle_at_50%_44%,rgba(59,130,246,0.07),transparent_36%),radial-gradient(circle_at_16%_76%,rgba(14,165,233,0.11),transparent_28%),radial-gradient(circle_at_86%_72%,rgba(251,191,36,0.11),transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.99),rgba(248,250,252,0.90)_26%,rgba(255,255,255,0.96)_60%,rgba(248,250,252,0.99))] dark:bg-[radial-gradient(circle_at_10%_12%,rgba(244,114,82,0.16),transparent_26%),radial-gradient(circle_at_86%_10%,rgba(245,158,11,0.14),transparent_22%),radial-gradient(circle_at_48%_44%,rgba(96,165,250,0.09),transparent_30%),radial-gradient(circle_at_16%_76%,rgba(56,189,248,0.09),transparent_26%),radial-gradient(circle_at_86%_74%,rgba(251,191,36,0.09),transparent_22%),linear-gradient(180deg,rgba(16,20,32,0.99),rgba(18,24,38,0.96)_28%,rgba(14,18,30,0.99)_100%)]" />
        <div className="pointer-events-none absolute left-[6%] top-12 h-32 w-32 rounded-full bg-sky-200/22 blur-[64px] dark:bg-orange-300/12" />
        <div className="pointer-events-none absolute right-[8%] top-16 h-28 w-28 rounded-full bg-amber-200/22 blur-[64px] dark:bg-amber-300/12" />
        <div className="pointer-events-none absolute left-[24%] top-[42%] h-28 w-28 rounded-full bg-blue-200/16 blur-[64px] dark:bg-sky-400/11" />
        <div className="pointer-events-none absolute left-[10%] top-[74%] h-28 w-28 rounded-full bg-sky-200/16 blur-[64px] dark:bg-cyan-300/11" />
        <div className="pointer-events-none absolute right-[12%] top-[68%] h-24 w-24 rounded-full bg-amber-200/16 blur-[64px] dark:bg-orange-300/11" />
        <div className="relative z-10">
          <HomepageHeroAd />
          <HeroSection />
          <StoriesSection />
        </div>
      </div>

      <HomepageUpdatesStrip />

      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(248,250,252,0.95)_18%,rgba(255,255,255,0.93)_40%,rgba(248,250,252,0.97)_66%,rgba(255,255,255,0.99)_100%)] dark:bg-[linear-gradient(180deg,rgba(18,24,38,0.97),rgba(17,23,36,0.95)_18%,rgba(15,20,32,0.95)_44%,rgba(12,17,28,0.99)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_12%_16%,rgba(14,165,233,0.11),transparent_26%),radial-gradient(circle_at_86%_14%,rgba(251,191,36,0.09),transparent_22%),radial-gradient(circle_at_48%_46%,rgba(59,130,246,0.06),transparent_32%)] dark:bg-[radial-gradient(circle_at_14%_18%,rgba(56,189,248,0.13),transparent_24%),radial-gradient(circle_at_86%_14%,rgba(251,146,60,0.13),transparent_20%),radial-gradient(circle_at_48%_46%,rgba(244,114,82,0.09),transparent_32%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[26rem] bg-[radial-gradient(circle_at_16%_76%,rgba(14,165,233,0.09),transparent_24%),radial-gradient(circle_at_86%_70%,rgba(245,158,11,0.09),transparent_22%),linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,0.92))] dark:bg-[radial-gradient(circle_at_16%_76%,rgba(56,189,248,0.09),transparent_24%),radial-gradient(circle_at_86%_70%,rgba(249,115,22,0.11),transparent_22%),linear-gradient(180deg,rgba(15,20,32,0),rgba(12,17,28,0.94))]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-8">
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
          shellClassName="relative z-10 pb-3"
        >
          <HomepageDirectoryFeedSections key="homepage-places-feed" sections={["places"]} backgroundClassName="bg-transparent" />
        </HomepageFeedBand>

        <div className="relative z-10">
          <StatsBanner />
        </div>
        
        <div className="relative z-10">
          <BydgoszczanieSlider />
        </div>

        <HomepageFeedBand
          key="homepage-events-band"
          shellClassName="relative z-10 py-2"
        >
          <HomepageDirectoryFeedSections key="homepage-events-feed" sections={["events"]} backgroundClassName="bg-transparent" />
        </HomepageFeedBand>

        <div className="relative -mt-6 overflow-hidden pt-6">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgba(255,255,255,0.94),rgba(255,255,255,0.54)_44%,rgba(255,255,255,0)_100%)] dark:bg-[linear-gradient(180deg,rgba(14,18,30,0.92),rgba(14,18,30,0.44)_44%,rgba(14,18,30,0)_100%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(248,250,252,0.28)_22%,rgba(255,248,240,0.30)_46%,rgba(255,255,255,0.95)_100%)] dark:bg-[linear-gradient(180deg,rgba(12,17,28,0)_0%,rgba(20,27,42,0.32)_22%,rgba(40,24,26,0.24)_46%,rgba(10,14,24,0.97)_100%)]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(circle_at_12%_16%,rgba(14,165,233,0.07),transparent_26%),radial-gradient(circle_at_84%_14%,rgba(245,158,11,0.09),transparent_24%),radial-gradient(circle_at_50%_58%,rgba(251,191,36,0.05),transparent_28%)] dark:bg-[radial-gradient(circle_at_12%_16%,rgba(56,189,248,0.09),transparent_26%),radial-gradient(circle_at_84%_14%,rgba(249,115,22,0.11),transparent_24%),radial-gradient(circle_at_50%_58%,rgba(251,191,36,0.07),transparent_28%)]" />
          <div className="pointer-events-none absolute left-[-4rem] top-24 h-52 w-52 rounded-full bg-sky-100/22 blur-[72px] dark:bg-sky-400/9" />
          <div className="pointer-events-none absolute right-[-3rem] top-52 h-60 w-60 rounded-full bg-amber-100/22 blur-[72px] dark:bg-orange-300/9" />
          <div className="pointer-events-none absolute right-[10%] bottom-16 h-44 w-44 rounded-full bg-blue-100/20 blur-[72px] dark:bg-cyan-300/9" />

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
              shellClassName="pt-4 pb-0"
            >
              <HomepageDirectoryFeedSections key="homepage-businesses-feed" sections={["businesses"]} backgroundClassName="bg-transparent" />
            </HomepageFeedBand>

            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}
