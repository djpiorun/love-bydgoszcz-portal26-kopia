import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import ArticleCard from "@/components/ArticleCard";
import { TrendingUp, ChevronLeft, ChevronRight } from "lucide-react";

const ITEMS_PER_PAGE = 5;

export default function AktualnosciSection() {
  const [activeCategory, setActiveCategory] = useState<string | "all">("all");
  const [currentPage, setCurrentPage] = useState(1);
  
  const { results, status, loadMore } = usePaginatedQuery(
    api.articles.listPaginated,
    { category: activeCategory === "all" ? undefined : (activeCategory as any) },
    { initialNumItems: ITEMS_PER_PAGE }
  );

  // Reset page when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory]);

  const handleNextPage = () => {
    if (currentPage * ITEMS_PER_PAGE >= results.length && status === "CanLoadMore") {
      loadMore(ITEMS_PER_PAGE);
    }
    setCurrentPage(p => p + 1);
    
    // Scroll to top of section smoothly
    const el = document.getElementById("aktualnosci");
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const handlePrevPage = () => {
    setCurrentPage(p => Math.max(1, p - 1));
    
    // Scroll to top of section smoothly
    const el = document.getElementById("aktualnosci");
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const currentResults = results.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const totalPages = Math.max(1, Math.ceil(results.length / ITEMS_PER_PAGE) + (status === "CanLoadMore" ? 1 : 0));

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
          {[...Array(ITEMS_PER_PAGE)].map((_, i) => (
            <div key={i} className="h-64 rounded-[2rem] bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-[2rem] border border-slate-100">
          <p className="text-lg text-slate-500 font-medium">Brak artykułów w tej kategorii.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {currentResults.length > 0 ? (
            currentResults.map((article, i) => (
              <ArticleCard key={article._id} article={article} index={i} list />
            ))
          ) : (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          
          {/* Pagination Controls */}
          <div className="flex items-center justify-between mt-8 bg-white border border-slate-200 rounded-2xl p-2 shadow-sm">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 text-slate-700"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Poprzednia</span>
            </button>
            
            <div className="flex items-center gap-2 px-4">
              <span className="text-sm font-bold text-slate-700">
                Strona {currentPage}
              </span>
              {status !== "CanLoadMore" && (
                <span className="text-sm text-slate-400 font-medium">
                  z {Math.ceil(results.length / ITEMS_PER_PAGE)}
                </span>
              )}
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPage * ITEMS_PER_PAGE >= results.length && status !== "CanLoadMore"}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 text-slate-700"
            >
              <span className="hidden sm:inline">Następna</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
