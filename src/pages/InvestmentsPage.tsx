import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import { HardHat, TrendingUp, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";

export default function InvestmentsPage() {
  const articles = useQuery(api.articles.list, { category: "inwestycje", limit: 50 });
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredArticles = articles?.filter(article => {
    if (statusFilter === "all") return true;
    return (article as any).investment?.projectStatus === statusFilter;
  });

  const getStatusCount = (status: string) => {
    if (!articles) return 0;
    if (status === "all") return articles.length;
    return articles.filter(a => (a as any).investment?.projectStatus === status).length;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-white to-yellow-50 py-16 dark:from-amber-950/20 dark:via-slate-900 dark:to-yellow-950/20">
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-400/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-yellow-400/30 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 dark:bg-amber-900/30">
              <HardHat className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <span className="text-sm font-black uppercase tracking-wider text-amber-900 dark:text-amber-300">
                Inwestycje
              </span>
            </div>
            <h1 className="mb-4 text-4xl font-black text-foreground md:text-5xl">
              Inwestycje Miejskie
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Projekty budowlane, modernizacje i rozwój infrastruktury Bydgoszczy
            </p>
          </motion.div>

          {/* Link to Investments Tracker */}
          <div className="mt-8 text-center">
            <Link to="/inwestycje/tracking">
              <Button variant="outline" size="lg" className="gap-2">
                <TrendingUp className="h-5 w-5" />
                Śledzenie Inwestycji
              </Button>
            </Link>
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
                variant={statusFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("all")}
                className="whitespace-nowrap"
              >
                Wszystkie ({getStatusCount("all")})
              </Button>
              <Button
                variant={statusFilter === "w_trakcie" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("w_trakcie")}
                className="whitespace-nowrap"
              >
                W trakcie ({getStatusCount("w_trakcie")})
              </Button>
              <Button
                variant={statusFilter === "planowana" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("planowana")}
                className="whitespace-nowrap"
              >
                Planowane ({getStatusCount("planowana")})
              </Button>
              <Button
                variant={statusFilter === "zakonczona" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("zakonczona")}
                className="whitespace-nowrap"
              >
                Zakończone ({getStatusCount("zakonczona")})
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
            <HardHat className="mx-auto mb-4 h-16 w-16 text-muted-foreground/50" />
            <h3 className="mb-2 text-xl font-bold text-foreground">Brak inwestycji</h3>
            <p className="text-muted-foreground">
              {statusFilter === "all"
                ? "Nie ma jeszcze żadnych artykułów o inwestycjach."
                : "Nie znaleziono inwestycji dla wybranego statusu."}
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
