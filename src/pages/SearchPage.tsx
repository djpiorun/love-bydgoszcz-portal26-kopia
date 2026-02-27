import { useSearchParams } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import EventCard from "@/components/EventCard";
import { Search as SearchIcon } from "lucide-react";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const articles = useQuery(api.articles.search, { query });
  const events = useQuery(api.events.search, { query });

  const isLoading = articles === undefined || events === undefined;
  const hasResults = (articles?.length || 0) > 0 || (events?.length || 0) > 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h1 className="text-4xl font-black mb-4">Wyniki wyszukiwania</h1>
            <p className="text-xl text-muted-foreground">
              Dla frazy: <span className="text-foreground font-bold">"{query}"</span>
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : !hasResults ? (
            <div className="text-center py-20 bg-card rounded-[2rem] border border-border">
              <SearchIcon className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
              <h2 className="text-2xl font-bold mb-2">Brak wyników</h2>
              <p className="text-muted-foreground">Nie znaleźliśmy niczego, co pasuje do Twojego zapytania.</p>
            </div>
          ) : (
            <div className="space-y-16">
              {articles && articles.length > 0 && (
                <section>
                  <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                    Artykuły
                    <span className="text-sm font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary">
                      {articles.length}
                    </span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {articles.map((article, i) => (
                      <ArticleCard key={article._id} article={article} index={i} />
                    ))}
                  </div>
                </section>
              )}

              {events && events.length > 0 && (
                <section>
                  <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                    Wydarzenia
                    <span className="text-sm font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary">
                      {events.length}
                    </span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map((event, i) => (
                      <EventCard key={event._id} event={event} index={i} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
