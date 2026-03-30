import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import { Target, Heart, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function OurActionsPage() {
  const articles = useQuery(api.articles.list, { category: "nasze_dzialania", limit: 50 });
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filteredArticles = articles?.filter(article => {
    if (typeFilter === "all") return true;
    return (article as any).ourActions?.actionType === typeFilter;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-white to-fuchsia-50 py-16 dark:from-purple-950/20 dark:via-slate-900 dark:to-fuchsia-950/20">
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-purple-400/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-fuchsia-400/30 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-purple-100 px-4 py-2 dark:bg-purple-900/30">
              <Target className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <span className="text-sm font-black uppercase tracking-wider text-purple-900 dark:text-purple-300">
                Nasze Działania
              </span>
            </div>
            <h1 className="mb-4 text-4xl font-black text-foreground md:text-5xl">
              Co Robimy dla Miasta
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Akcje, projekty i kampanie redakcji Love Bydgoszcz
            </p>
          </motion.div>

          {/* CTA */}
          <div className="mt-8 text-center">
            <Button size="lg" className="gap-2">
              <Heart className="h-5 w-5" />
              Dołącz do Akcji
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="border-b border-border bg-card/50 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 overflow-x-auto">
            <Filter className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
            <div className="flex gap-2">
              <Button
                variant={typeFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setTypeFilter("all")}
                className="whitespace-nowrap"
              >
                Wszystkie
              </Button>
              <Button
                variant={typeFilter === "akcja" ? "default" : "outline"}
                size="sm"
                onClick={() => setTypeFilter("akcja")}
                className="whitespace-nowrap"
              >
                🎯 Akcje
              </Button>
              <Button
                variant={typeFilter === "projekt" ? "default" : "outline"}
                size="sm"
                onClick={() => setTypeFilter("projekt")}
                className="whitespace-nowrap"
              >
                🚀 Projekty
              </Button>
              <Button
                variant={typeFilter === "kampania" ? "default" : "outline"}
                size="sm"
                onClick={() => setTypeFilter("kampania")}
                className="whitespace-nowrap"
              >
                📢 Kampanie
              </Button>
              <Button
                variant={typeFilter === "wspolpraca" ? "default" : "outline"}
                size="sm"
                onClick={() => setTypeFilter("wspolpraca")}
                className="whitespace-nowrap"
              >
                🤝 Współprace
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
            <Target className="mx-auto mb-4 h-16 w-16 text-muted-foreground/50" />
            <h3 className="mb-2 text-xl font-bold text-foreground">Brak działań</h3>
            <p className="text-muted-foreground">
              {typeFilter === "all"
                ? "Nie ma jeszcze żadnych artykułów o naszych działaniach."
                : "Nie znaleziono działań wybranego typu."}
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
