import { useParams, Navigate } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import { motion } from "framer-motion";
import { Building2, Music, Palette, Briefcase, UtensilsCrossed, Sparkles, Users, HeartPulse } from "lucide-react";

interface CategoryTheme {
  primary: string;
  bg: string;
  accent: string;
  gradient: string;
  lightBg: string;
  border: string;
  badge: string;
  pattern: string;
  patternSize?: string;
  patternOpacity?: string;
}

interface CategoryConfig {
  title: string;
  description: string;
  icon: React.ElementType;
  theme: CategoryTheme;
}

const categoryConfig: Record<string, CategoryConfig> = {
  miasto: {
    title: "Miasto",
    description: "Rozwój, inwestycje i życie miejskie. Bądź na bieżąco z tym, co dzieje się w Bydgoszczy.",
    icon: Building2,
    theme: {
      primary: "text-blue-600",
      bg: "bg-blue-50/50",
      accent: "bg-blue-600",
      gradient: "from-blue-600 to-cyan-500",
      lightBg: "bg-slate-50",
      border: "border-blue-100",
      badge: "bg-blue-100 text-blue-700 border-blue-200",
      pattern: "radial-gradient(#3b82f6 1px, transparent 1px)"
    }
  },
  rozrywka: {
    title: "Rozrywka",
    description: "Koncerty, wystawy i życie nocne. Odkryj najlepsze miejsca na spędzenie wolnego czasu.",
    icon: Music,
    theme: {
      primary: "text-purple-600",
      bg: "bg-purple-50/50",
      accent: "bg-purple-600",
      gradient: "from-purple-600 to-pink-500",
      lightBg: "bg-slate-50",
      border: "border-purple-100",
      badge: "bg-purple-100 text-purple-700 border-purple-200",
      pattern: "radial-gradient(#a855f7 1px, transparent 1px)"
    }
  },
  kultura: {
    title: "Kultura",
    description: "Teatr, muzea i festiwale. Zanurz się w bogatym życiu kulturalnym naszego miasta.",
    icon: Palette,
    theme: {
      primary: "text-amber-600",
      bg: "bg-amber-50/50",
      accent: "bg-amber-600",
      gradient: "from-amber-600 to-orange-500",
      lightBg: "bg-slate-50",
      border: "border-amber-100",
      badge: "bg-amber-100 text-amber-700 border-amber-200",
      pattern: "radial-gradient(#f59e0b 1px, transparent 1px)"
    }
  },
  biznes: {
    title: "Biznes",
    description: "Gospodarka, przedsiębiorczość i innowacje. Śledź rozwój bydgoskiego rynku.",
    icon: Briefcase,
    theme: {
      primary: "text-emerald-600",
      bg: "bg-emerald-50/50",
      accent: "bg-emerald-600",
      gradient: "from-emerald-600 to-teal-500",
      lightBg: "bg-slate-50",
      border: "border-emerald-100",
      badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
      pattern: "radial-gradient(#10b981 1px, transparent 1px)"
    }
  },
  gastronomia: {
    title: "Gastronomia",
    description: "Restauracje, kawiarnie i lokalne smaki. Przewodnik po kulinarnych zakątkach Bydgoszczy.",
    icon: UtensilsCrossed,
    theme: {
      primary: "text-orange-600",
      bg: "bg-orange-50/50",
      accent: "bg-orange-600",
      gradient: "from-orange-600 to-red-500",
      lightBg: "bg-slate-50",
      border: "border-orange-100",
      badge: "bg-orange-100 text-orange-700 border-orange-200",
      pattern: "radial-gradient(#f97316 1px, transparent 1px)"
    }
  },
  bydgoszczanie: {
    title: "Bydgoszczanie",
    description: "Poznaj niezwykłych ludzi z naszego miasta. Sylwetki, wywiady i historie mieszkańców Bydgoszczy.",
    icon: Users,
    theme: {
      primary: "text-rose-600",
      bg: "bg-rose-50/50",
      accent: "bg-rose-600",
      gradient: "from-rose-600 to-pink-500",
      lightBg: "bg-slate-50",
      border: "border-rose-100",
      badge: "bg-rose-100 text-rose-700 border-rose-200",
      pattern: "radial-gradient(#e11d48 1px, transparent 1px)"
    }
  },
  medyczna: {
    title: "Medyczna Bydgoszcz",
    description: "Zdrowie, medycyna, porady i informacje z bydgoskich placówek medycznych.",
    icon: HeartPulse,
    theme: {
      primary: "text-teal-600",
      bg: "bg-teal-50/50",
      accent: "bg-teal-600",
      gradient: "from-teal-600 to-cyan-500",
      lightBg: "bg-slate-50",
      border: "border-teal-100",
      badge: "bg-teal-100 text-teal-700 border-teal-200",
      pattern: "url(\"data:image/svg+xml,%3Csvg width='400' height='400' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%230d9488' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M40 40 v-10 h10 v-10 h-10 v-10 h-10 v10 h-10 v10 h10 v10 z' transform='translate(50, 50)'/%3E%3Cpath d='M150 80 h20 l10 -20 l15 40 l10 -20 h20' /%3E%3Cg transform='translate(280, 60) rotate(45)'%3E%3Crect x='-15' y='-8' width='30' height='16' rx='8' /%3E%3Cline x1='0' y1='-8' x2='0' y2='8' /%3E%3C/g%3E%3Cg transform='translate(80, 200)'%3E%3Cpath d='M0 0 c0 20 30 20 30 0 v-30' /%3E%3Ccircle cx='15' cy='30' r='8' /%3E%3Cpath d='M-5 -30 c0 -10 10 -10 10 0' /%3E%3Cpath d='M35 -30 c0 -10 -10 -10 -10 0' /%3E%3C/g%3E%3Cg transform='translate(250, 220) rotate(-45)'%3E%3Crect x='-5' y='-20' width='10' height='40' /%3E%3Cline x1='0' y1='20' x2='0' y2='35' /%3E%3Cline x1='-10' y1='-20' x2='10' y2='-20' /%3E%3Cline x1='0' y1='-20' x2='0' y2='-30' /%3E%3Crect x='-3' y='-30' width='6' height='10' /%3E%3C/g%3E%3Cg transform='translate(350, 300)'%3E%3Cpath d='M-10 20 h20' /%3E%3Cpath d='M-5 20 v-10 c0 -10 10 -10 10 0 v10' /%3E%3Crect x='-15' y='-20' width='10' height='20' transform='rotate(30)' /%3E%3C/g%3E%3Cg transform='translate(150, 320)'%3E%3Crect x='-20' y='-20' width='40' height='40' /%3E%3Cpath d='M-5 -5 h10 M0 -10 v10' /%3E%3Crect x='-30' y='0' width='10' height='20' /%3E%3Crect x='20' y='0' width='10' height='20' /%3E%3C/g%3E%3Cg transform='translate(50, 350)'%3E%3Cpath d='M-10 -20 q20 20 0 40' /%3E%3Cpath d='M10 -20 q-20 20 0 40' /%3E%3Cline x1='-5' y1='-10' x2='5' y2='-10' /%3E%3Cline x1='-8' y1='0' x2='8' y2='0' /%3E%3Cline x1='-5' y1='10' x2='5' y2='10' /%3E%3C/g%3E%3Cg transform='translate(350, 150)'%3E%3Cpath d='M-5 -15 v20 l5 10 l5 -10 v-20 z' /%3E%3Cpath d='M-5 -15 c0 -10 10 -10 10 0' /%3E%3Ccircle cx='0' cy='35' r='3' /%3E%3C/g%3E%3Cpath d='M200 200 v-5 h5 v-5 h-5 v-5 h-5 v5 h-5 v5 h5 v5 z' transform='scale(0.5) translate(400, 400)' /%3E%3Cpath d='M200 200 v-5 h5 v-5 h-5 v-5 h-5 v5 h-5 v5 h5 v5 z' transform='scale(0.5) translate(100, 600)' /%3E%3Cpath d='M200 200 v-5 h5 v-5 h-5 v-5 h-5 v5 h-5 v5 h5 v5 z' transform='scale(0.5) translate(600, 100)' /%3E%3C/g%3E%3C/svg%3E\")",
      patternSize: "400px 400px",
      patternOpacity: "opacity-[0.08]"
    }
  }
};

export default function CategoryPage() {
  const params = useParams<{ slug?: string }>();
  const slug = params.slug;
  
  if (!slug || !(slug in categoryConfig)) {
    return <Navigate to="/404" />;
  }

  const config = categoryConfig[slug as keyof typeof categoryConfig];
  const Icon = config.icon;
  
  const articles = useQuery(api.articles.list, { category: slug as any, limit: 20 });

  return (
    <div className={`min-h-screen flex flex-col ${config.theme.lightBg}`}>
      <Navbar />
      
      {/* Category Hero */}
      <div className={`relative pt-32 pb-20 overflow-hidden ${config.theme.bg} border-b ${config.theme.border}`}>
        {/* Decorative background pattern */}
        <div 
          className={`absolute inset-0 ${config.theme.patternOpacity || 'opacity-[0.03]'}`} 
          style={{ 
            backgroundImage: config.theme.pattern, 
            backgroundSize: config.theme.patternSize || '24px 24px' 
          }}
        />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col items-center text-center"
          >
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className={`inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full mb-6 border ${config.theme.badge}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Kategoria
            </motion.div>

            <div className={`w-24 h-24 rounded-[2rem] bg-white shadow-2xl flex items-center justify-center mb-8 ${config.theme.primary} transform rotate-3 hover:rotate-0 transition-transform duration-300`}>
              <Icon className="w-12 h-12" />
            </div>
            
            <h1 className={`text-5xl sm:text-6xl md:text-7xl font-black mb-6 tracking-tight bg-clip-text text-transparent bg-gradient-to-r ${config.theme.gradient}`}>
              {config.title}
            </h1>
            
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl font-medium leading-relaxed">
              {config.description}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Articles Grid */}
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            Najnowsze wpisy
            <span className={`text-sm font-semibold px-3 py-1 rounded-full bg-white border ${config.theme.border} ${config.theme.primary}`}>
              {articles?.length || 0}
            </span>
          </h2>
        </div>

        {!articles ? (
          <div className="flex flex-col gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-[500px] rounded-[2.5rem] bg-white/60 animate-pulse border border-slate-100" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24 bg-white rounded-[3rem] border border-slate-100 shadow-sm"
          >
            <Icon className={`w-16 h-16 mx-auto mb-4 opacity-20 ${config.theme.primary}`} />
            <h3 className="text-2xl font-bold mb-2">Brak artykułów</h3>
            <p className="text-muted-foreground">W tej kategorii nie ma jeszcze żadnych wpisów.</p>
          </motion.div>
        ) : slug === 'bydgoszczanie' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article, i) => (
              <motion.div
                key={article._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`h-full ${i % 5 === 0 ? 'md:col-span-2 lg:col-span-2' : ''}`}
              >
                <ArticleCard article={article} index={i} large={i % 5 === 0} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {articles.map((article, i) => (
              <motion.div
                key={article._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <ArticleCard article={article} index={i} list />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}