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
        className="rounded-3xl border border-amber-200/60 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-5 shadow-sm dark:border-cyan-500/20 dark:bg-[linear-gradient(135deg,rgba(8,47,73,0.94),rgba(15,23,42,0.96)_34%,rgba(76,29,149,0.92)_100%)] dark:shadow-[0_30px_80px_-40px_rgba(14,165,233,0.5)]"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center shadow-sm shadow-amber-200 dark:bg-cyan-400 dark:shadow-cyan-400/30">
              <Zap className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-base dark:text-white">Najnowsze aktualizacje</h3>
              <p className="text-xs text-slate-500 dark:text-slate-300">Bieżące informacje z Bydgoszczy</p>
            </div>
          </div>
          <Link
            to="/aktualizacje"
            className="flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-xl transition-colors dark:bg-[color:var(--bg-surface)] dark:text-primary dark:hover:bg-[color:var(--bg-surface-elevated)]"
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
          <p className="text-sm text-slate-400 text-center py-4 dark:text-slate-300">Brak aktualizacji</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {latest.map((upd, i) => (
              <motion.div
                key={upd._id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="rounded-2xl border border-amber-100 bg-white p-3 transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface)] dark:backdrop-blur-xl dark:hover:bg-[color:var(--bg-surface-elevated)]"
              >
                <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                  <span className="text-xs font-black text-amber-500 dark:text-primary">{formatTime(upd.publishedAt)}</span>
                  {upd.category && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${CATEGORY_COLORS[upd.category] || "bg-slate-100 text-slate-600"}`}>
                      {CATEGORY_LABELS[upd.category] || upd.category}
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 dark:text-white">{upd.title}</p>
                {upd.location && (
                  <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-0.5 dark:text-slate-300">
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
  return (
    <div className="min-h-screen bg-background transition-colors duration-500">
      <SEO 
        title="Strona Główna" 
        description="Love Bydgoszcz - Najlepszy portal informacyjny o Bydgoszczy. Wiadomości, wydarzenia, kultura i biznes."
      />
      <Navbar />
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[radial-gradient(circle_at_10%_10%,rgba(14,165,233,0.12),transparent_30%),radial-gradient(circle_at_82%_12%,rgba(251,191,36,0.12),transparent_24%),radial-gradient(circle_at_50%_42%,rgba(59,130,246,0.06),transparent_34%),radial-gradient(circle_at_18%_78%,rgba(14,165,233,0.10),transparent_26%),radial-gradient(circle_at_84%_74%,rgba(251,191,36,0.10),transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.88)_24%,rgba(255,255,255,0.94)_58%,rgba(248,250,252,0.98))]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-full opacity-0 transition-opacity duration-500 dark:opacity-100 dark:bg-[radial-gradient(circle_at_18%_12%,rgba(56,189,248,0.18),transparent_24%),radial-gradient(circle_at_82%_14%,rgba(244,114,182,0.14),transparent_20%),radial-gradient(circle_at_50%_34%,rgba(99,102,241,0.18),transparent_28%),radial-gradient(circle_at_20%_82%,rgba(34,211,238,0.12),transparent_22%),radial-gradient(circle_at_78%_74%,rgba(251,191,36,0.10),transparent_18%),linear-gradient(180deg,rgba(2,6,23,0.98),rgba(10,15,34,0.96)_24%,rgba(12,20,40,0.98)_58%,rgba(3,7,18,1))]" />
        <div className="pointer-events-none absolute left-[8%] top-16 h-28 w-28 rounded-full bg-sky-200/20 blur-3xl" />
        <div className="pointer-events-none absolute right-[10%] top-20 h-24 w-24 rounded-full bg-amber-200/20 blur-3xl" />
        <div className="pointer-events-none absolute left-[26%] top-[40%] h-24 w-24 rounded-full bg-blue-200/15 blur-3xl" />
        <div className="pointer-events-none absolute left-[12%] top-[72%] h-24 w-24 rounded-full bg-sky-200/15 blur-3xl" />
        <div className="pointer-events-none absolute right-[14%] top-[70%] h-20 w-20 rounded-full bg-amber-200/15 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 dark:opacity-100 dark:bg-[radial-gradient(circle_at_20%_18%,rgba(255,255,255,0.12)_0_1px,transparent_1.5px),radial-gradient(circle_at_72%_28%,rgba(255,255,255,0.12)_0_1px,transparent_1.5px),radial-gradient(circle_at_58%_12%,rgba(255,255,255,0.09)_0_1px,transparent_1.5px),radial-gradient(circle_at_34%_30%,rgba(255,255,255,0.10)_0_1px,transparent_1.5px)] dark:bg-size-[240px_180px]" />
        <div className="pointer-events-none absolute left-1/2 top-8 z-10 h-[26rem] w-[82rem] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.72),rgba(255,255,255,0.28)_34%,rgba(255,255,255,0)_68%)] blur-3xl dark:bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.12),rgba(99,102,241,0.10)_30%,rgba(2,6,23,0)_72%)]" />
        <div className="pointer-events-none absolute left-1/2 top-16 z-10 h-[18rem] w-[68rem] -translate-x-1/2 rounded-[50%] border border-white/45 bg-[linear-gradient(180deg,rgba(255,255,255,0.42),rgba(255,255,255,0.06))] opacity-85 blur-2xl dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0))] dark:opacity-100" />
        <div className="pointer-events-none absolute left-[8%] top-28 z-10 h-48 w-48 rounded-full bg-rose-200/20 blur-3xl dark:bg-primary/8" />
        <div className="pointer-events-none absolute right-[9%] top-24 z-10 h-52 w-52 rounded-full bg-cyan-200/20 blur-3xl dark:bg-cyan-400/12" />
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-40 bg-[linear-gradient(180deg,rgba(255,255,255,0.66),rgba(255,255,255,0))] dark:bg-[linear-gradient(180deg,rgba(2,6,23,0.34),rgba(2,6,23,0))]" />
        <div className="relative z-10">
          <HomepageHeroAd />
          <HeroSection />
          <StoriesSection />
        </div>
      </div>

      <HomepageUpdatesStrip />

      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.94)_16%,rgba(255,255,255,0.92)_38%,rgba(248,250,252,0.96)_64%,rgba(255,255,255,0.98)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_14%_18%,rgba(14,165,233,0.10),transparent_24%),radial-gradient(circle_at_84%_16%,rgba(251,191,36,0.08),transparent_20%),radial-gradient(circle_at_48%_44%,rgba(59,130,246,0.05),transparent_30%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-96 bg-[radial-gradient(circle_at_18%_78%,rgba(14,165,233,0.08),transparent_22%),radial-gradient(circle_at_84%_72%,rgba(245,158,11,0.08),transparent_20%),linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,0.9))]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_20%,rgba(255,255,255,0.54),transparent_24%),radial-gradient(circle_at_84%_18%,rgba(255,247,237,0.42),transparent_20%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.26)_22%,rgba(255,255,255,0)_44%),radial-gradient(circle_at_12%_56%,rgba(125,211,252,0.10),transparent_18%),radial-gradient(circle_at_88%_44%,rgba(251,191,36,0.10),transparent_18%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 dark:opacity-100 dark:bg-[linear-gradient(180deg,rgba(6,10,24,0.95),rgba(10,15,34,0.92)_16%,rgba(10,18,40,0.88)_38%,rgba(7,11,24,0.94)_64%,rgba(4,7,17,0.98)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-0 transition-opacity duration-500 dark:opacity-100 dark:bg-[radial-gradient(circle_at_16%_18%,rgba(34,211,238,0.16),transparent_24%),radial-gradient(circle_at_82%_14%,rgba(244,114,182,0.12),transparent_18%),radial-gradient(circle_at_48%_44%,rgba(99,102,241,0.12),transparent_30%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-96 opacity-0 transition-opacity duration-500 dark:opacity-100 dark:bg-[radial-gradient(circle_at_20%_78%,rgba(56,189,248,0.12),transparent_22%),radial-gradient(circle_at_84%_72%,rgba(251,191,36,0.08),transparent_20%),linear-gradient(180deg,rgba(15,23,42,0),rgba(2,6,23,0.78))]" />
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 dark:opacity-100 dark:bg-[linear-gradient(135deg,rgba(2,6,23,0)_0%,rgba(34,211,238,0.06)_24%,rgba(2,6,23,0)_42%),radial-gradient(circle_at_10%_62%,rgba(56,189,248,0.10),transparent_18%),radial-gradient(circle_at_88%_46%,rgba(244,114,182,0.08),transparent_18%)]" />

        {/* Main content with sidebar */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-8">
          <div className="rounded-[2rem] border border-white/60 bg-[linear-gradient(180deg,rgba(255,255,255,0.74),rgba(255,255,255,0.54))] p-4 shadow-[0_35px_80px_-55px_rgba(15,23,42,0.35)] backdrop-blur-xl dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.42),rgba(2,6,23,0.26))] dark:shadow-[0_35px_90px_-55px_rgba(8,145,178,0.35)] sm:p-5 lg:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <AktualnosciSection />
              </div>
              <div className="lg:col-span-1">
                <SidebarWidgets />
              </div>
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
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(255,255,255,0.52)_42%,rgba(255,255,255,0)_100%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(248,250,252,0.26)_20%,rgba(255,248,240,0.28)_44%,rgba(255,255,255,0.94)_100%)]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[26rem] bg-[radial-gradient(circle_at_14%_18%,rgba(14,165,233,0.06),transparent_24%),radial-gradient(circle_at_82%_16%,rgba(245,158,11,0.08),transparent_22%),radial-gradient(circle_at_50%_56%,rgba(251,191,36,0.04),transparent_26%)]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-0 transition-opacity duration-500 dark:opacity-100 dark:bg-[linear-gradient(180deg,rgba(2,6,23,0.84),rgba(2,6,23,0.42)_42%,rgba(2,6,23,0)_100%)]" />
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 dark:opacity-100 dark:bg-[linear-gradient(180deg,rgba(2,6,23,0)_0%,rgba(15,23,42,0.34)_20%,rgba(76,29,149,0.14)_44%,rgba(2,6,23,0.92)_100%)]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[26rem] opacity-0 transition-opacity duration-500 dark:opacity-100 dark:bg-[radial-gradient(circle_at_14%_18%,rgba(56,189,248,0.10),transparent_24%),radial-gradient(circle_at_82%_16%,rgba(244,114,182,0.10),transparent_22%),radial-gradient(circle_at_50%_56%,rgba(251,191,36,0.06),transparent_26%)]" />
          <div className="pointer-events-none absolute left-[-4rem] top-28 h-48 w-48 rounded-full bg-sky-100/20 blur-3xl" />
          <div className="pointer-events-none absolute right-[-3rem] top-56 h-56 w-56 rounded-full bg-amber-100/20 blur-3xl" />
          <div className="pointer-events-none absolute right-[10%] bottom-20 h-40 w-40 rounded-full bg-blue-100/18 blur-3xl" />

          <div className="relative z-10">
            <div className="mx-auto mb-6 max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="rounded-[2.25rem] border border-white/50 bg-white/50 p-1 shadow-[0_30px_80px_-60px_rgba(15,23,42,0.4)] backdrop-blur-xl dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-section)] dark:shadow-[0_30px_90px_-60px_rgba(0,0,0,0.28)]" />
            </div>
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