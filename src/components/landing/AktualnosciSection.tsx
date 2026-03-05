import { useState } from "react";
import { motion } from "framer-motion";
import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import ArticleCard from "@/components/ArticleCard";
import { TrendingUp } from "lucide-react";

export default function AktualnosciSection() {
  const [activeCategory, setActiveCategory] = useState<string | "all">("all");
  
  const { results, status, loadMore } = usePaginatedQuery(
    api.articles.listPaginated,
    { category: activeCategory === "all" ? undefined : (activeCategory as any) },
    { initialNumItems: 7 }
  );

  const categories = [
    { id: "all", label: "Wszystkie" },
    { id: "miasto", label: "Miasto" },
    { id: "rozrywka", label: "Rozrywka" },
    { id: "kultura", label: "Kultura" },
    { id: "biznes", label: "Biznes" },
    { id: "gastronomia", label: "Gastronomia" },
  ];

  return (
    <section id="aktualnosci" className="scroll-mt-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner border border-primary/20">
            <TrendingUp className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight text-slate-900">Aktualności</h2>
            <p className="text-sm text-slate-500 mt-1 font-medium">Najnowsze artykuły, wywiady i relacje z życia miasta</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105"
                  : "bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-primary"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </motion.div>

      {status === "LoadingFirstPage" ? (
        <div className="flex flex-col gap-6">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="h-64 rounded-[2rem] bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-[2rem] border border-slate-100">
          <p className="text-lg text-slate-500 font-medium">Brak artykułów w tej kategorii.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {results.map((article, i) => (
            <ArticleCard key={article._id} article={article} index={i} list />
          ))}
          
          {status === "CanLoadMore" && (
            <div className="flex justify-center mt-8">
              <button
                onClick={() => loadMore(7)}
                className="bg-white text-slate-900 font-bold px-8 py-3.5 rounded-full transition-all border-2 border-slate-200 hover:border-slate-900 hover:bg-slate-50 flex items-center gap-2 text-sm shadow-sm"
              >
                Załaduj więcej
              </button>
            </div>
          )}
          {status === "LoadingMore" && (
            <div className="flex justify-center mt-8">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
