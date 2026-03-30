import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import { Trophy, TrendingUp, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function SportPage() {
  const articles = useQuery(api.articles.list, { category: "sport", limit: 50 });
  const [sportFilter, setSportFilter] = useState<string>("all");

  const filteredArticles = articles?.filter(article => {
    if (sportFilter === "all") return true;
    return (article as any).sport?.sportType === sportFilter;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-16 dark:from-blue-950/20 dark:via-slate-900 dark:to-indigo-950/20">
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-400/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-indigo-400/30 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 dark:bg-blue-900/30">
              <Trophy className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-black uppercase tracking-wider text-blue-900 dark:text-blue-300">
                Sport
              </span>
            </div>
            <h1 className="mb-4 text-4xl font-black text-foreground md:text-5xl">
              Sport w Bydgoszczy
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Relacje z meczów, wyniki, składy i wszystko o sporcie w naszym mieście
            </p>
          </motion.div>
        </div>
      </div>

      {/* Filters */}
      <div className="border-b border-border bg-card/50 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 overflow-x-auto">
            <Filter className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
            <div className="flex gap-2">
              <Button
                variant={sportFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSportFilter("all")}
                className="whitespace-nowrap"
              >
                Wszystkie
              </Button>
              <Button
                variant={sportFilter === "pilka_nozna" ? "default" : "outline"}
                size="sm"
                onClick={() => setSportFilter("pilka_nozna")}
                className="whitespace-nowrap"
              >
                ⚽ Piłka nożna
              </Button>
              <Button
                variant={sportFilter === "zuzel" ? "default" : "outline"}
                size="sm"
                onClick={() => setSportFilter("zuzel")}
                className="whitespace-nowrap"
              >
                🏍️ Żużel
              </Button>
              <Button
                variant={sportFilter === "siatkowka" ? "default" : "outline"}
                size="sm"
                onClick={() => setSportFilter("siatkowka")}
                className="whitespace-nowrap"
              >
                🏐 Siatkówka
              </Button>
              <Button
                variant={sportFilter === "inne" ? "default" : "outline"}
                size="sm"
                onClick={() => setSportFilter("inne")}
                className="whitespace-nowrap"
              >
                🏆 Inne
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {!filteredArticles ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-96 animate-pulse rounded-3xl bg-muted" />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="py-20 text-center">
            <Trophy className="mx-auto mb-4 h-16 w-16 text-muted-foreground/50" />
            <h3 className="mb-2 text-xl font-bold text-foreground">Brak artykułów</h3>
            <p className="text-muted-foreground">
              {sportFilter === "all"
                ? "Nie ma jeszcze żadnych artykułów sportowych."
                : "Nie znaleziono artykułów dla wybranego sportu."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article, index) => (
              <motion.div
                key={article._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ArticleCard article={article} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
