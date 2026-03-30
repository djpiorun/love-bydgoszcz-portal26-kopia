import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import { Building2, Users, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";

export default function PoliticsPage() {
  const articles = useQuery(api.articles.list, { category: "polityka", limit: 50 });
  const politicians = useQuery(api.politicians.list, {});

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-gray-50 py-16 dark:from-slate-950/20 dark:via-slate-900 dark:to-gray-950/20">
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-slate-400/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-gray-400/30 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 dark:bg-slate-800">
              <Building2 className="h-5 w-5 text-slate-700 dark:text-slate-300" />
              <span className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-slate-300">
                Polityka
              </span>
            </div>
            <h1 className="mb-4 text-4xl font-black text-foreground md:text-5xl">
              Polityka Lokalna
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Decyzje samorządowe, politycy i życie polityczne Bydgoszczy
            </p>
          </motion.div>

          {/* Link to Politicians Database */}
          <div className="mt-8 text-center">
            <Link to="/polityka/politycy">
              <Button variant="outline" size="lg" className="gap-2">
                <Users className="h-5 w-5" />
                Baza Polityków
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-black text-foreground">Najnowsze artykuły</h2>
        </div>

        {!articles ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-96 animate-pulse rounded-3xl bg-muted" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="py-20 text-center">
            <Building2 className="mx-auto mb-4 h-16 w-16 text-muted-foreground/50" />
            <h3 className="mb-2 text-xl font-bold text-foreground">Brak artykułów</h3>
            <p className="text-muted-foreground">Nie ma jeszcze żadnych artykułów politycznych.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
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
