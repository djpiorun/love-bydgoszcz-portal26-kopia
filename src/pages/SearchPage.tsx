import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import EventCard from "@/components/EventCard";
import { Search as SearchIcon, History, X } from "lucide-react";
import { motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get("q") || "";
  const [searchInput, setSearchInput] = useState(query);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const history = JSON.parse(localStorage.getItem("searchHistory") || "[]");
    setSearchHistory(history);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    
    const newHistory = [searchInput, ...searchHistory.filter(h => h !== searchInput)].slice(0, 5);
    setSearchHistory(newHistory);
    localStorage.setItem("searchHistory", JSON.stringify(newHistory));
    
    navigate(`/szukaj?q=${encodeURIComponent(searchInput)}`);
    setIsFocused(false);
  };

  const removeHistoryItem = (item: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newHistory = searchHistory.filter(h => h !== item);
    setSearchHistory(newHistory);
    localStorage.setItem("searchHistory", JSON.stringify(newHistory));
  };

  const articles = useQuery(api.articles.search, { query });
  const events = useQuery(api.events.search, { query });

  const isLoading = query && (articles === undefined || events === undefined);
  const hasResults = (articles?.length || 0) > 0 || (events?.length || 0) > 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className={`flex-1 ${isMobile ? "pb-28 pt-24" : "pt-32 pb-16"}`}>
        <div className={`${isMobile ? "max-w-md" : "max-w-4xl"} mx-auto px-4 sm:px-6 lg:px-8`}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className={isMobile ? "mb-6" : "mb-12 text-center"}
          >
            <div className={isMobile ? "mb-4" : ""}>
              <h1 className={`${isMobile ? "text-2xl" : "text-4xl"} font-black mb-3 text-foreground`}>
                Czego szukasz?
              </h1>
              <p className={`${isMobile ? "text-sm" : "text-base"} text-muted-foreground`}>
                Szukaj artykułów, wydarzeń i tematów z Bydgoszczy.
              </p>
            </div>
            
            <div className={`relative ${isMobile ? "" : "max-w-2xl mx-auto"}`}>
              <form onSubmit={handleSearch} className="relative z-20">
                <div className={`flex items-center rounded-[1.5rem] border transition-all duration-300 ${
                  isMobile
                    ? "border-border bg-card px-1 py-1 shadow-sm"
                    : isFocused
                      ? "border-primary bg-white shadow-lg shadow-primary/10"
                      : "border-slate-200 bg-white shadow-sm hover:border-slate-300"
                }`}>
                  <SearchIcon className={`ml-4 h-5 w-5 ${isMobile ? "text-muted-foreground" : isFocused ? "text-primary" : "text-slate-400"}`} />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                    placeholder="Wpisz szukaną frazę..."
                    className={`w-full bg-transparent outline-none ${
                      isMobile
                        ? "px-3 py-3 text-sm font-medium text-foreground placeholder:text-muted-foreground"
                        : "px-4 py-4 text-lg font-medium text-slate-900 placeholder:text-slate-400"
                    }`}
                  />
                  <button 
                    type="submit"
                    className={`mr-1 rounded-[1.1rem] font-bold transition-colors ${
                      isMobile
                        ? "px-4 py-2.5 text-sm bg-primary text-primary-foreground"
                        : "px-6 py-2 bg-primary text-white hover:bg-blue-600"
                    }`}
                  >
                    Szukaj
                  </button>
                </div>
              </form>

              {isFocused && searchHistory.length > 0 && (
                <div className={`absolute top-full left-0 right-0 mt-2 overflow-hidden rounded-[1.5rem] border shadow-xl z-10 ${
                  isMobile ? "border-border bg-card" : "border-slate-200 bg-white"
                }`}>
                  <div className={`flex items-center gap-2 border-b px-4 py-3 text-sm font-bold ${
                    isMobile ? "border-border bg-muted/50 text-muted-foreground" : "border-slate-100 bg-slate-50 text-slate-500"
                  }`}>
                    <History className="w-4 h-4" />
                    Ostatnie wyszukiwania
                  </div>
                  <ul>
                    {searchHistory.map((item, idx) => (
                      <li key={idx}>
                        <button
                          onClick={() => {
                            setSearchInput(item);
                            navigate(`/szukaj?q=${encodeURIComponent(item)}`);
                          }}
                          className={`w-full flex items-center justify-between px-4 py-3 text-left transition-colors group ${
                            isMobile ? "hover:bg-muted" : "hover:bg-slate-50"
                          }`}
                        >
                          <span className={`font-medium transition-colors ${
                            isMobile ? "text-foreground group-hover:text-primary" : "text-slate-700 group-hover:text-primary"
                          }`}>
                            {item}
                          </span>
                          <div 
                            onClick={(e) => removeHistoryItem(item, e)}
                            className={`p-1 rounded-md transition-colors ${
                              isMobile ? "text-muted-foreground hover:bg-muted" : "text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                            }`}
                          >
                            <X className="w-4 h-4" />
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>

          {query && (
            <div className={isMobile ? "mt-6 space-y-8" : "mt-8"}>
              <p className={`${isMobile ? "mb-6 text-sm" : "mb-8 text-lg text-center"} text-muted-foreground`}>
                Wyniki dla: <span className="font-bold text-foreground">"{query}"</span>
              </p>

              {isLoading ? (
                <div className="flex justify-center py-20">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : !hasResults ? (
                <div className={`text-center border shadow-sm ${
                  isMobile
                    ? "rounded-[1.75rem] border-border bg-card px-5 py-12"
                    : "rounded-[2rem] border-slate-200 bg-white py-20"
                }`}>
                  <div className={`mx-auto mb-6 flex items-center justify-center rounded-full ${
                    isMobile ? "h-16 w-16 bg-muted" : "h-20 w-20 bg-slate-50"
                  }`}>
                    <SearchIcon className={`${isMobile ? "h-8 w-8 text-muted-foreground" : "w-10 h-10 text-slate-300"}`} />
                  </div>
                  <h2 className={`${isMobile ? "text-xl" : "text-2xl"} font-bold mb-2 text-foreground`}>Brak wyników</h2>
                  <p className="text-muted-foreground">Spróbuj wpisać inną frazę lub sprawdź pisownię.</p>
                </div>
              ) : (
                <div className={isMobile ? "space-y-8" : "space-y-12"}>
                  {articles && articles.length > 0 && (
                    <section>
                      <h2 className={`mb-5 flex items-center gap-3 font-black text-foreground ${isMobile ? "text-xl" : "text-2xl"}`}>
                        Artykuły
                        <span className="text-sm font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">
                          {articles.length}
                        </span>
                      </h2>
                      <div className={`grid ${isMobile ? "grid-cols-1 gap-4" : "grid-cols-1 md:grid-cols-2 gap-6"}`}>
                        {articles.map((article, i) => (
                          <ArticleCard key={article._id} article={article} index={i} />
                        ))}
                      </div>
                    </section>
                  )}

                  {events && events.length > 0 && (
                    <section>
                      <h2 className={`mb-5 flex items-center gap-3 font-black text-foreground ${isMobile ? "text-xl" : "text-2xl"}`}>
                        Wydarzenia
                        <span className="text-sm font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">
                          {events.length}
                        </span>
                      </h2>
                      <div className={`grid ${isMobile ? "grid-cols-1 gap-4" : "grid-cols-1 md:grid-cols-2 gap-6"}`}>
                        {events.map((event, i) => (
                          <EventCard key={event._id} event={event} index={i} />
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}