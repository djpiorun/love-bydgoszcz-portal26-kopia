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
import { Building2, Music, Palette, Briefcase, UtensilsCrossed, Users, Zap, MapPin, ChevronRight } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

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
    miasto: "bg-blue-100 text-blue-700 dark:bg-blue-500/18 dark:text-blue-200",
    rozrywka: "bg-pink-100 text-pink-700 dark:bg-pink-500/18 dark:text-pink-200",
    kultura: "bg-purple-100 text-purple-700 dark:bg-purple-500/18 dark:text-purple-200",
    biznes: "bg-green-100 text-green-700 dark:bg-emerald-500/18 dark:text-emerald-200",
    gastronomia: "bg-orange-100 text-orange-700 dark:bg-orange-500/18 dark:text-orange-200",
    bydgoszczanie: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/18 dark:text-cyan-200",
    medyczna: "bg-teal-100 text-teal-700 dark:bg-teal-500/18 dark:text-teal-200",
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
            className="flex items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-700 transition-colors hover:bg-amber-200 hover:text-amber-800 dark:bg-amber-500/16 dark:text-amber-100 dark:hover:bg-amber-500/28"
          >
            Wszystkie
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!updates ? (
          <div className="flex gap-3 overflow-hidden">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 w-48 shrink-0 animate-pulse rounded-2xl bg-amber-100/50 dark:bg-amber-500/14" />
            ))}
          </div>
        ) : latest.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-400 dark:text-amber-50/60">Brak aktualizacji</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {latest.map((upd, i) => (
              <motion.div
                key={upd._id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="rounded-2xl border border-amber-100 bg-white p-3 transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-amber-300/16 dark:bg-slate-950/42 dark:hover:border-amber-300/30 dark:hover:bg-slate-950/58"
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

function MobileQuickAccess() {
  const items = [
    { label: "Miasto", href: "/miasto" },
    { label: "Aktualizacje", href: "/aktualizacje" },
    { label: "Medyczna", href: "/medyczna" },
    { label: "Nekrologi", href: "/nekrolog" },
    { label: "Transport", href: "/rozklad-jazdy" },
    { label: "Autorzy", href: "/autor" },
  ];

  return (
    <section className="mx-auto max-w-md px-4 py-3 md:hidden">
      <div className="rounded-[1.75rem] border border-border/60 bg-card/95 p-4 shadow-lg backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-primary">Mobilny skrót</p>
            <h2 className="mt-1 text-lg font-black text-foreground">Szybki dostęp</h2>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary">
            App
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {items.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="flex min-h-16 items-center justify-center rounded-2xl border border-border/60 bg-background px-3 py-3 text-center text-xs font-bold text-foreground transition-all duration-200 hover:border-primary/30 hover:bg-muted"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Landing() {
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Strona Główna" 
        description="Love Bydgoszcz - Najlepszy portal informacyjny o Bydgoszczy. Wiadomości, wydarzenia, kultura i biznes."
      />
      <Navbar />
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[radial-gradient(circle_at_10%_10%,rgba(14,165,233,0.12),transparent_30%),radial-gradient(circle_at_82%_12%,rgba(251,191,36,0.12),transparent_24%),radial-gradient(circle_at_50%_42%,rgba(59,130,246,0.06),transparent_34%),radial-gradient(circle_at_18%_78%,rgba(14,165,233,0.10),transparent_26%),radial-gradient(circle_at_84%_74%,rgba(251,191,36,0.10),transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.88)_24%,rgba(255,255,255,0.94)_58%,rgba(248,250,252,0.98))] dark:bg-[radial-gradient(circle_at_12%_14%,rgba(244,114,82,0.14),transparent_24%),radial-gradient(circle_at_84%_12%,rgba(245,158,11,0.12),transparent_20%),radial-gradient(circle_at_46%_42%,rgba(96,165,250,0.08),transparent_28%),radial-gradient(circle_at_18%_78%,rgba(56,189,248,0.08),transparent_24%),radial-gradient(circle_at_84%_76%,rgba(251,191,36,0.08),transparent_20%),linear-gradient(180deg,rgba(16,20,32,0.98),rgba(18,24,38,0.95)_26%,rgba(14,18,30,0.98)_100%)]" />
        <div className="pointer-events-none absolute left-[8%] top-16 h-28 w-28 rounded-full bg-sky-200/20 blur-3xl dark:bg-orange-300/10" />
        <div className="pointer-events-none absolute right-[10%] top-20 h-24 w-24 rounded-full bg-amber-200/20 blur-3xl dark:bg-amber-300/10" />
        <div className="pointer-events-none absolute left-[26%] top-[40%] h-24 w-24 rounded-full bg-blue-200/15 blur-3xl dark:bg-sky-400/10" />
        <div className="pointer-events-none absolute left-[12%] top-[72%] h-24 w-24 rounded-full bg-sky-200/15 blur-3xl dark:bg-cyan-300/10" />
        <div className="pointer-events-none absolute right-[14%] top-[70%] h-20 w-20 rounded-full bg-amber-200/15 blur-3xl dark:bg-orange-300/10" />
        <div className="relative z-10">
          {!isMobile ? <HomepageHeroAd /> : null}
          <HeroSection />
          <StoriesSection />
        </div>
      </div>

      <HomepageUpdatesStrip />
      {isMobile ? <MobileQuickAccess /> : null}

      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.94)_16%,rgba(255,255,255,0.92)_38%,rgba(248,250,252,0.96)_64%,rgba(255,255,255,0.98)_100%)] dark:bg-[linear-gradient(180deg,rgba(18,24,38,0.96),rgba(17,23,36,0.94)_16%,rgba(15,20,32,0.94)_42%,rgba(12,17,28,0.98)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_14%_18%,rgba(14,165,233,0.10),transparent_24%),radial-gradient(circle_at_84%_16%,rgba(251,191,36,0.08),transparent_20%),radial-gradient(circle_at_48%_44%,rgba(59,130,246,0.05),transparent_30%)] dark:bg-[radial-gradient(circle_at_16%_20%,rgba(56,189,248,0.12),transparent_22%),radial-gradient(circle_at_84%_16%,rgba(251,146,60,0.12),transparent_18%),radial-gradient(circle_at_48%_44%,rgba(244,114,82,0.08),transparent_30%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-96 bg-[radial-gradient(circle_at_18%_78%,rgba(14,165,233,0.08),transparent_22%),radial-gradient(circle_at_84%_72%,rgba(245,158,11,0.08),transparent_20%),linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,0.9))] dark:bg-[radial-gradient(circle_at_18%_78%,rgba(56,189,248,0.08),transparent_22%),radial-gradient(circle_at_84%_72%,rgba(249,115,22,0.10),transparent_20%),linear-gradient(180deg,rgba(15,20,32,0),rgba(12,17,28,0.92))]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <AktualnosciSection />
            </div>
            {!isMobile ? (
              <div className="lg:col-span-1">
                <SidebarWidgets />
              </div>
            ) : null}
          </div>
        </div>

        {!isMobile ? (
          <HomepageFeedBand
            key="homepage-places-band"
            shellClassName="relative z-10 pb-3"
          >
            <HomepageDirectoryFeedSections key="homepage-places-feed" sections={["places"]} backgroundClassName="bg-transparent" />
          </HomepageFeedBand>
        ) : null}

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
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(255,255,255,0.52)_42%,rgba(255,255,255,0)_100%)] dark:bg-[linear-gradient(180deg,rgba(14,18,30,0.9),rgba(14,18,30,0.42)_42%,rgba(14,18,30,0)_100%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(248,250,252,0.26)_20%,rgba(255,248,240,0.28)_44%,rgba(255,255,255,0.94)_100%)] dark:bg-[linear-gradient(180deg,rgba(12,17,28,0)_0%,rgba(20,27,42,0.3)_20%,rgba(40,24,26,0.22)_44%,rgba(10,14,24,0.96)_100%)]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[26rem] bg-[radial-gradient(circle_at_14%_18%,rgba(14,165,233,0.06),transparent_24%),radial-gradient(circle_at_82%_16%,rgba(245,158,11,0.08),transparent_22%),radial-gradient(circle_at_50%_56%,rgba(251,191,36,0.04),transparent_26%)] dark:bg-[radial-gradient(circle_at_14%_18%,rgba(56,189,248,0.08),transparent_24%),radial-gradient(circle_at_82%_16%,rgba(249,115,22,0.10),transparent_22%),radial-gradient(circle_at_50%_56%,rgba(251,191,36,0.06),transparent_26%)]" />
          <div className="pointer-events-none absolute left-[-4rem] top-28 h-48 w-48 rounded-full bg-sky-100/20 blur-3xl dark:bg-sky-400/8" />
          <div className="pointer-events-none absolute right-[-3rem] top-56 h-56 w-56 rounded-full bg-amber-100/20 blur-3xl dark:bg-orange-300/8" />
          <div className="pointer-events-none absolute right-[10%] bottom-20 h-40 w-40 rounded-full bg-blue-100/18 blur-3xl dark:bg-cyan-300/8" />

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

            {!isMobile ? (
              <HomepageFeedBand
                key="homepage-businesses-band"
                shellClassName="pt-4 pb-0"
              >
                <HomepageDirectoryFeedSections key="homepage-businesses-feed" sections={["businesses"]} backgroundClassName="bg-transparent" />
              </HomepageFeedBand>
            ) : null}

            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}