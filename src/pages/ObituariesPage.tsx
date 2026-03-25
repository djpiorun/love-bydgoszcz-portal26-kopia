import { useState } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { ArrowLeft, Flame, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import ObituaryForm from "@/components/obituaries/ObituaryForm";
import RealisticCandle from "@/components/obituaries/RealisticCandle";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useIsMobile } from "@/hooks/use-mobile";

const CrossIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 36" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M10 0V10H4V14H10V36H14V14H20V10H14V0H10Z" />
  </svg>
);

function ObituaryCard({ obituary }: { obituary: any }) {
  const isNekrolog = obituary.type === 'nekrolog';
  const addedDate = new Date(obituary._creationTime).toLocaleDateString('pl-PL');

  return (
    <Link to={`/nekrolog/${obituary.slug}`} className="group block h-full">
      {isNekrolog ? (
        <div className="bg-[#f4f4f5] border-2 border-black p-1 relative flex flex-col h-full hover:shadow-xl transition-all duration-500">
          <div className="border border-black p-4 flex flex-col items-center text-center h-full bg-white">
            <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-black"></div>
            <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-black"></div>
            <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-black"></div>
            <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-black"></div>

            <CrossIcon className="w-5 h-8 mb-3 text-black opacity-80 group-hover:opacity-100 transition-opacity" />
            
            <div className="flex-1 flex flex-col items-center w-full">
              <div className="text-[9px] font-bold uppercase tracking-widest border border-black text-black px-2 py-0.5 mb-2 inline-block">
                Nekrolog
              </div>
              <h3 className="text-lg font-bold text-black mb-1.5 uppercase tracking-wider leading-tight group-hover:text-gray-700 transition-colors">
                Śp. {obituary.firstName} {obituary.lastName}
              </h3>
              {(obituary.age || obituary.birthDate || obituary.deathDate) && (
                <div className="text-xs text-gray-800 mb-2 font-bold tracking-widest">
                  {obituary.age ? `${obituary.age} lat` : `${obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'} - ${obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}`}
                </div>
              )}
              <p className="text-gray-700 text-xs italic leading-relaxed font-light line-clamp-3 mb-4">
                {obituary.shortDescription || obituary.content}
              </p>
              <div className="mt-auto pt-2 border-t border-black/20 w-full flex justify-between items-center">
                <span className="text-[9px] text-gray-400">Dodano: {addedDate}</span>
                <span className="text-[9px] font-bold text-black uppercase tracking-widest group-hover:text-gray-600 transition-colors flex items-center gap-1.5">
                  Informacje
                  <span className="w-2 h-px bg-black group-hover:w-5 transition-all duration-300"></span>
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative flex flex-col h-full overflow-hidden border border-amber-500/20 hover:border-amber-500/50 transition-all duration-500 hover:shadow-[0_0_30px_rgba(245,158,11,0.1)] bg-slate-900">
          {obituary.image ? (
            <div className="relative overflow-hidden w-full aspect-[4/3] shrink-0">
              <img
                src={obituary.image}
                alt=""
                className="w-full h-full object-cover object-top grayscale group-hover:grayscale-0 transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/30 to-slate-900/95"></div>
            </div>
          ) : (
            <div className="w-full flex justify-center pt-6 pb-2 shrink-0">
              <RealisticCandle className="w-10 h-16 opacity-60 group-hover:opacity-90 transition-opacity" />
            </div>
          )}

          <div className="flex-1 flex flex-col p-5 z-10 items-center text-center">
            <div className="text-[9px] font-bold uppercase tracking-widest border border-amber-500/30 text-amber-500/80 px-2.5 py-1 mb-3 inline-block bg-amber-500/5">
              {obituary.type}
            </div>
            <h3 className="text-xl font-bold text-slate-200 mb-2 uppercase tracking-wider leading-tight group-hover:text-amber-400 transition-colors w-full">
              Śp. {obituary.firstName} {obituary.lastName}
            </h3>
            {(obituary.age || obituary.birthDate || obituary.deathDate) && (
              <div className="text-xs text-slate-400 mb-3 font-bold tracking-widest">
                {obituary.age ? `${obituary.age} lat` : `${obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'} - ${obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}`}
              </div>
            )}
            <p className="text-slate-400 text-sm italic leading-relaxed font-light line-clamp-3 mb-4 w-full">
              {obituary.shortDescription || obituary.content}
            </p>
            <div className="mt-auto pt-3 border-t border-amber-500/10 w-full flex justify-between items-center">
              <span className="text-[9px] text-slate-500">Dodano: {addedDate}</span>
              <span className="text-[9px] font-bold text-amber-500/70 uppercase tracking-widest group-hover:text-amber-400 transition-colors flex items-center gap-1.5">
                Informacje
                <span className="w-3 h-px bg-amber-500/50 group-hover:w-6 transition-all duration-300"></span>
              </span>
            </div>
          </div>
        </div>
      )}
    </Link>
  );
}

function ObituarySection({ type, title, onViewMore }: { type: "nekrolog" | "wspomnienie" | "pozegnanie", title: string, onViewMore: () => void }) {
  const { results, status } = usePaginatedQuery(
    api.obituaries.getObituaries,
    { type },
    { initialNumItems: 4 }
  );

  if (results.length === 0 && status !== "LoadingFirstPage") return null;

  return (
    <div className="mb-16">
      <div className="flex justify-between items-end mb-6 border-b border-border pb-2">
        <h2 className="text-2xl font-serif font-bold uppercase tracking-wider">{title}</h2>
        <Button variant="ghost" onClick={onViewMore} className="text-sm font-serif tracking-widest uppercase">
          Zobacz więcej
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {results.map(obituary => (
          <ObituaryCard key={obituary._id} obituary={obituary} />
        ))}
      </div>
    </div>
  );
}

function SearchResults({ query }: { query: string }) {
  const { results, status, loadMore } = usePaginatedQuery(
    api.obituaries.getObituaries,
    { searchQuery: query },
    { initialNumItems: 12 }
  );

  if (status === "LoadingFirstPage") {
    return <div className="text-center py-12"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div></div>;
  }

  if (results.length === 0) {
    return <div className="text-center py-12 text-muted-foreground font-serif text-lg">Nie znaleziono wpisów dla "{query}".</div>;
  }

  return (
    <div className="animate-in fade-in duration-500">
      <h2 className="text-2xl font-serif font-bold uppercase tracking-wider mb-8 border-b border-border pb-4">
        Wyniki wyszukiwania
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {results.map(obituary => (
          <ObituaryCard key={obituary._id} obituary={obituary} />
        ))}
      </div>
      {status === "CanLoadMore" && (
        <div className="mt-12 text-center">
          <Button onClick={() => loadMore(12)} variant="outline" className="font-serif tracking-widest uppercase">
            Załaduj więcej
          </Button>
        </div>
      )}
    </div>
  );
}

function FullList({ type, title, onBack }: { type: "nekrolog" | "wspomnienie" | "pozegnanie", title: string, onBack: () => void }) {
  const { results, status, loadMore } = usePaginatedQuery(
    api.obituaries.getObituaries,
    { type },
    { initialNumItems: 12 }
  );

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-8 border-b border-border pb-4">
        <h2 className="text-3xl font-serif font-bold uppercase tracking-wider">{title}</h2>
        <Button variant="outline" onClick={onBack} className="font-serif tracking-widest uppercase text-xs">
          <ArrowLeft className="w-4 h-4 mr-2" /> Powrót
        </Button>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {results.map(obituary => (
          <ObituaryCard key={obituary._id} obituary={obituary} />
        ))}
      </div>

      {status === "CanLoadMore" && (
        <div className="mt-12 text-center">
          <Button onClick={() => loadMore(12)} variant="outline" className="font-serif tracking-widest uppercase">
            Załaduj więcej
          </Button>
        </div>
      )}
    </div>
  );
}

export default function ObituariesPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeType, setActiveType] = useState<"all" | "nekrolog" | "wspomnienie" | "pozegnanie">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const isMobile = useIsMobile();

  const getTitleForType = (type: string) => {
    switch(type) {
      case "nekrolog": return "Nekrologi";
      case "wspomnienie": return "Wspomnienia";
      case "pozegnanie": return "Pożegnania";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className={`${isMobile ? "mx-auto max-w-md px-4 pt-24 pb-28" : "pt-28 pb-16"}`}>
        {isMobile ? (
          <section className="mb-4 rounded-[1.9rem] border border-border/60 bg-card/96 p-4 shadow-lg backdrop-blur-xl">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Flame className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-foreground">Strefa Pamięci</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Nekrologi, wspomnienia i możliwość zapalenia wirtualnego znicza.
                </p>
              </div>
            </div>
          </section>
        ) : null}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="flex justify-center mb-6">
              <RealisticCandle className="w-12 h-36" />
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-2 tracking-widest uppercase">
              Strefa Pamięci
            </h1>
            
            <p className="text-lg text-muted-foreground italic mb-8 font-light max-w-2xl mx-auto">
              „Nie umiera ten, kto trwa w pamięci żywych."
            </p>

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="font-serif tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90">
                  <Flame className="w-4 h-4 mr-2 animate-flicker text-amber-400" />
                  Dodaj wpis
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="font-serif text-2xl font-bold uppercase tracking-widest text-center border-b pb-4 mb-4">
                    Dodaj wpis do Strefy Pamięci
                  </DialogTitle>
                </DialogHeader>
                <ObituaryForm onSuccess={() => setIsFormOpen(false)} />
              </DialogContent>
            </Dialog>

            <div className="max-w-md mx-auto mt-8 relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input 
                placeholder="Wpisz Nazwisko..." 
                className="pl-10 font-serif text-lg h-12 bg-white/50 backdrop-blur-sm border-primary/20 focus:border-primary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Content Sections */}
          {searchQuery.trim() !== "" ? (
            <SearchResults key="search" query={searchQuery} />
          ) : activeType === "all" ? (
            <div key="all" className="space-y-8">
              <ObituarySection type="nekrolog" title="Nekrologi" onViewMore={() => setActiveType("nekrolog")} />
              <ObituarySection type="wspomnienie" title="Wspomnienia" onViewMore={() => setActiveType("wspomnienie")} />
              <ObituarySection type="pozegnanie" title="Pożegnania" onViewMore={() => setActiveType("pozegnanie")} />
            </div>
          ) : (
            <FullList 
              key={`list-${activeType}`}
              type={activeType} 
              title={getTitleForType(activeType)} 
              onBack={() => setActiveType("all")} 
            />
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}