import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import EventCard from "@/components/EventCard";
import { Search as SearchIcon, History, X } from "lucide-react";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get("q") || "";
  const [searchInput, setSearchInput] = useState(query);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isFocused, setIsFocused] = useState(false);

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
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      
      <main className="flex-1 pt-32 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Search Header & Input */}
          <div className="mb-12 text-center">
            <h1 className="text-4xl font-black mb-8 text-slate-900">Czego szukasz?</h1>
            
            <div className="relative max-w-2xl mx-auto">
              <form onSubmit={handleSearch} className="relative z-20">
                <div className={`flex items-center bg-white rounded-2xl border-2 transition-all duration-300 ${isFocused ? 'border-primary shadow-lg shadow-primary/10' : 'border-slate-200 shadow-sm hover:border-slate-300'}`}>
                  <SearchIcon className={`w-6 h-6 ml-4 ${isFocused ? 'text-primary' : 'text-slate-400'}`} />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                    placeholder="Wpisz szukaną frazę..."
                    className="w-full py-4 px-4 bg-transparent outline-none text-lg font-medium text-slate-900 placeholder:text-slate-400"
                  />
                  <button 
                    type="submit"
                    className="mr-2 px-6 py-2 bg-primary text-white font-bold rounded-xl hover:bg-blue-600 transition-colors"
                  >
                    Szukaj
                  </button>
                </div>
              </form>

              {/* Search History Dropdown */}
              {isFocused && searchHistory.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl z-10 overflow-hidden">
                  <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2 text-sm font-bold text-slate-500">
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
                          className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors text-left group"
                        >
                          <span className="font-medium text-slate-700 group-hover:text-primary transition-colors">{item}</span>
                          <div 
                            onClick={(e) => removeHistoryItem(item, e)}
                            className="p-1 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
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
          </div>

          {/* Results Section */}
          {query && (
            <div className="mt-8">
              <p className="text-lg text-slate-500 mb-8 text-center">
                Wyniki dla: <span className="text-slate-900 font-bold">"{query}"</span>
              </p>

              {isLoading ? (
                <div className="flex justify-center py-20">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : !hasResults ? (
                <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-200 shadow-sm">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <SearchIcon className="w-10 h-10 text-slate-300" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2 text-slate-900">Brak wyników</h2>
                  <p className="text-slate-500">Spróbuj wpisać inną frazę lub sprawdź pisownię.</p>
                </div>
              ) : (
                <div className="space-y-12">
                  {articles && articles.length > 0 && (
                    <section>
                      <h2 className="text-2xl font-black mb-6 flex items-center gap-3 text-slate-900">
                        Artykuły
                        <span className="text-sm font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">
                          {articles.length}
                        </span>
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {articles.map((article, i) => (
                          <ArticleCard key={article._id} article={article} index={i} />
                        ))}
                      </div>
                    </section>
                  )}

                  {events && events.length > 0 && (
                    <section>
                      <h2 className="text-2xl font-black mb-6 flex items-center gap-3 text-slate-900">
                        Wydarzenia
                        <span className="text-sm font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">
                          {events.length}
                        </span>
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
