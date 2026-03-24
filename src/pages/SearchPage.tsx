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
    <div className="min-h-screen flex flex-col bg-background dark:bg-[color:var(--bg-base)]">
      <Navbar />
      
      <main className="flex-1 pt-32 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Search Header & Input */}
          <div className="portal-section portal-subtle-grid mb-12 overflow-hidden px-6 py-10 text-center dark:border-[color:var(--border-soft)] dark:bg-[image:none] dark:bg-[color:var(--bg-section)]">
            <h1 className="text-4xl font-black mb-8 text-foreground">Czego szukasz?</h1>
            
            <div className="relative max-w-2xl mx-auto">
              <form onSubmit={handleSearch} className="relative z-20">
                <div className={`flex items-center rounded-2xl border-2 bg-background/80 backdrop-blur-sm transition-all duration-300 ${isFocused ? 'border-primary shadow-lg shadow-primary/10' : 'border-border shadow-sm hover:border-primary/30'} dark:bg-[color:var(--bg-surface)] dark:border-[color:var(--border-soft)]`}>
                  <SearchIcon className={`w-6 h-6 ml-4 ${isFocused ? 'text-primary' : 'text-muted-foreground'}`} />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                    placeholder="Wpisz szukaną frazę..."
                    className="w-full bg-transparent px-4 py-4 text-lg font-medium text-foreground outline-none placeholder:text-muted-foreground dark:text-[color:var(--text-primary)] dark:placeholder:text-[color:var(--text-muted)]"
                  />
                  <button 
                    type="submit"
                    className="mr-2 rounded-xl bg-primary px-6 py-2 font-bold text-primary-foreground transition-colors hover:opacity-90"
                  >
                    Szukaj
                  </button>
                </div>
              </form>

              {/* Search History Dropdown */}
              {isFocused && searchHistory.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-10 mt-2 overflow-hidden rounded-2xl border border-border bg-background/95 shadow-xl backdrop-blur-xl dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface)]/96">
                  <div className="flex items-center gap-2 border-b border-border bg-muted/40 p-3 text-sm font-bold text-muted-foreground dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface-elevated)] dark:text-[color:var(--text-muted)]">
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
                          className="group flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted/50 dark:hover:bg-[color:var(--accent-soft)]"
                        >
                          <span className="font-medium text-foreground/85 transition-colors group-hover:text-primary dark:text-[color:var(--text-secondary)] dark:group-hover:text-[color:var(--text-primary)]">{item}</span>
                          <div 
                            onClick={(e) => removeHistoryItem(item, e)}
                            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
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
              <p className="mb-8 text-center text-lg text-muted-foreground">
                Wyniki dla: <span className="font-bold text-foreground">"{query}"</span>
              </p>

              {isLoading ? (
                <div className="flex justify-center py-20">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : !hasResults ? (
                <div className="portal-panel text-center py-20 rounded-[2rem] dark:border-[color:var(--border-soft)] dark:bg-[image:none] dark:bg-[color:var(--bg-section)]">
                  <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted/60 dark:bg-[color:var(--bg-surface)]">
                    <SearchIcon className="h-10 w-10 text-muted-foreground dark:text-[color:var(--text-muted)]" />
                  </div>
                  <h2 className="mb-2 text-2xl font-bold text-foreground dark:text-[color:var(--text-primary)]">Brak wyników</h2>
                  <p className="text-muted-foreground dark:text-[color:var(--text-secondary)]">Spróbuj wpisać inną frazę lub sprawdź pisownię.</p>
                </div>
              ) : (
                <div className="space-y-12">
                  {articles && articles.length > 0 && (
                    <section>
                      <h2 className="text-2xl font-black mb-6 flex items-center gap-3 text-slate-900 dark:text-[color:var(--text-primary)]">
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
                      <h2 className="text-2xl font-black mb-6 flex items-center gap-3 text-slate-900 dark:text-[color:var(--text-primary)]">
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