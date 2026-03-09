import { useState } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { Search, LayoutGrid, List as ListIcon, BookOpen, Feather, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import ObituaryForm from "@/components/obituaries/ObituaryForm";
import RealisticCandle from "@/components/obituaries/RealisticCandle";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const CrossIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 36" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M10 0V10H4V14H10V36H14V14H20V10H14V0H10Z" />
  </svg>
);

export default function ObituariesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [typeFilter, setTypeFilter] = useState<"all" | "nekrolog" | "wspomnienie" | "pozegnanie">("all");

  const { results, status, loadMore } = usePaginatedQuery(
    api.obituaries.getObituaries,
    {
      searchQuery: searchQuery || undefined,
      type: typeFilter === "all" ? undefined : typeFilter
    },
    { initialNumItems: 12 }
  );

  return (
    <div className="min-h-screen flex flex-col font-serif text-slate-200 relative selection:bg-amber-500/30">
      <div className="fixed inset-0 z-[-2] bg-[#080c17]"></div>
      <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none z-[-1]"></div>
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-amber-900/10 rounded-full blur-[120px] pointer-events-none z-[-1]"></div>

      <SEO
        title="Strefa Pamięci - Nekrologi i Wspomnienia | Love Bydgoszcz"
        description="Miejsce poświęcone osobom, których nie ma już z nami. Publikujemy nekrologi, wspomnienia oraz pożegnania mieszkańców Bydgoszczy."
      />
      <Navbar />

      <main className="flex-1 pt-24 pb-16 relative z-10">
        {/* Hero Section */}
        <div className="max-w-5xl mx-auto px-4 mb-10 text-center">
          {/* Animated candles row */}
          <div className="flex items-end justify-center gap-6 mb-8">
            <RealisticCandle className="w-7 h-20 opacity-60" />
            <RealisticCandle className="w-9 h-28 opacity-80" />
            <RealisticCandle className="w-12 h-36" />
            <RealisticCandle className="w-9 h-28 opacity-80" />
            <RealisticCandle className="w-7 h-20 opacity-60" />
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 uppercase">
            Strefa Pamięci
          </h1>

          <div className="flex items-center justify-center gap-4 mb-6 opacity-60">
            <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-500"></div>
            <div className="w-1.5 h-1.5 rotate-45 bg-amber-500"></div>
            <div className="w-16 h-px bg-gradient-to-l from-transparent to-amber-500"></div>
          </div>

          <p className="text-lg md:text-xl text-slate-400 italic mb-8 font-light max-w-2xl mx-auto leading-relaxed">
            „Nie umiera ten, kto trwa w pamięci żywych."
          </p>

          {/* New "Dodaj wpis" button design */}
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <button className="group relative inline-flex items-center gap-3 px-8 py-4 overflow-hidden border border-amber-500/40 text-amber-400 font-bold tracking-widest uppercase text-sm transition-all duration-500 hover:border-amber-400/70 hover:text-amber-300">
                <span className="absolute inset-0 bg-gradient-to-r from-amber-900/0 via-amber-800/20 to-amber-900/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                <Flame className="w-4 h-4 animate-flicker" />
                <span className="relative">Dodaj wpis</span>
                <span className="w-4 h-px bg-amber-500/50 group-hover:w-8 transition-all duration-300"></span>
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0f172a] text-slate-200 border border-amber-500/30 rounded-none shadow-2xl">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl font-bold uppercase tracking-widest text-center border-b border-amber-500/20 pb-4 mb-4 text-amber-500">Dodaj wpis do Strefy Pamięci</DialogTitle>
              </DialogHeader>
              <ObituaryForm onSuccess={() => setIsFormOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {[
              { key: "all", label: "Wszystkie", icon: null },
              { key: "nekrolog", label: "Nekrologi", icon: <CrossIcon className="w-2 h-3 mr-1.5" /> },
              { key: "wspomnienie", label: "Wspomnienia", icon: <BookOpen className="w-3 h-3 mr-1.5" /> },
              { key: "pozegnanie", label: "Pożegnania", icon: <Feather className="w-3 h-3 mr-1.5" /> },
            ].map(({ key, label, icon }) => (
              <button
                key={key}
                onClick={() => setTypeFilter(key as typeof typeFilter)}
                className={`inline-flex items-center rounded-full border px-4 py-1.5 font-bold tracking-widest uppercase text-[9px] transition-all duration-300 ${
                  typeFilter === key
                    ? "bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.15)]"
                    : "bg-[#080c17] border-amber-500/20 text-slate-500 hover:border-amber-500/40 hover:text-amber-400"
                }`}
              >
                {icon}{label}
              </button>
            ))}
          </div>

          {/* Search + view toggle */}
          <div className="bg-slate-900/60 p-3 border border-amber-500/20 mb-12 flex flex-col sm:flex-row gap-3 max-w-3xl mx-auto backdrop-blur-sm">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="Szukaj po nazwisku..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-[#080c17] border border-amber-500/20 focus:border-amber-500/50 focus:ring-0 text-slate-200 placeholder:text-slate-600 rounded-none h-10 text-base w-full font-sans transition-colors"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setViewMode('grid')}
                size="icon"
                className={`h-10 w-10 rounded-none border ${viewMode === 'grid' ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' : 'bg-[#080c17] border-amber-500/20 text-slate-500 hover:border-amber-500/40 hover:text-amber-400'} transition-colors`}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => setViewMode('list')}
                size="icon"
                className={`h-10 w-10 rounded-none border ${viewMode === 'list' ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' : 'bg-[#080c17] border-amber-500/20 text-slate-500 hover:border-amber-500/40 hover:text-amber-400'} transition-colors`}
              >
                <ListIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Cards */}
          <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "flex flex-col gap-6 max-w-4xl mx-auto"}>
            {results.map((obituary) => {
              const isNekrolog = obituary.type === 'nekrolog';
              const addedDate = new Date(obituary._creationTime).toLocaleDateString('pl-PL');

              return (
                <Link key={obituary._id} to={`/nekrolog/${obituary.slug}`} className="group block h-full">
                  {isNekrolog ? (
                    /* Nekrolog - light/classic */
                    <div className={`bg-[#f4f4f5] border-2 border-black p-1 relative flex ${viewMode === 'grid' ? 'flex-col h-full' : 'flex-col sm:flex-row'} hover:shadow-xl transition-all duration-500`}>
                      <div className={`border border-black p-4 flex ${viewMode === 'grid' ? 'flex-col items-center text-center h-full' : 'flex-row items-center text-left w-full gap-6'} bg-white`}>
                        <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-black"></div>
                        <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-black"></div>
                        <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-black"></div>
                        <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-black"></div>

                        {viewMode === 'grid' && <CrossIcon className="w-5 h-8 mb-3 text-black opacity-80 group-hover:opacity-100 transition-opacity" />}
                        {viewMode === 'list' && (
                          <div className="w-12 shrink-0 flex justify-center">
                            <CrossIcon className="w-5 h-8 text-black opacity-80" />
                          </div>
                        )}

                        <div className={`flex-1 flex flex-col ${viewMode === 'grid' ? 'items-center' : 'items-start'}`}>
                          <div className="text-[9px] font-bold uppercase tracking-widest border border-black text-black px-2 py-0.5 mb-2 inline-block">
                            Nekrolog
                          </div>
                          <h3 className="text-lg font-bold text-black mb-1.5 uppercase tracking-wider leading-tight group-hover:text-gray-700 transition-colors">
                            Śp. {obituary.firstName} {obituary.lastName}
                          </h3>
                          {(obituary.birthDate || obituary.deathDate) && (
                            <div className="text-xs text-gray-800 mb-2 font-bold tracking-widest">
                              {obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'}
                              <span className="mx-1.5">-</span>
                              {obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}
                            </div>
                          )}
                          <p className={`text-gray-700 text-xs italic leading-relaxed font-light ${viewMode === 'grid' ? 'line-clamp-3 mb-4' : 'line-clamp-2 mb-3'}`}>
                            {obituary.shortDescription || obituary.content}
                          </p>
                          <div className={`mt-auto pt-2 border-t border-black/20 w-full flex ${viewMode === 'grid' ? 'justify-between' : 'justify-between'} items-center`}>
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
                    /* Wspomnienie / Pożegnanie - dark/elegant */
                    <div className={`relative flex overflow-hidden ${viewMode === 'grid' ? 'flex-col h-full' : 'flex-col sm:flex-row'} border border-amber-500/20 hover:border-amber-500/50 transition-all duration-500 hover:shadow-[0_0_30px_rgba(245,158,11,0.1)] bg-slate-900/80`}>
                      {/* Image with gradient overlay */}
                      {obituary.image ? (
                        <div className={`relative overflow-hidden shrink-0 ${viewMode === 'grid' ? 'w-full aspect-[4/3]' : 'w-40 h-40 sm:h-auto'}`}>
                          <img
                            src={obituary.image}
                            alt=""
                            className="w-full h-full object-cover object-top grayscale group-hover:grayscale-0 transition-all duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/30 to-slate-900/95"></div>
                        </div>
                      ) : (
                        /* No image - just candle, no background box */
                        viewMode === 'grid' ? (
                          <div className="w-full flex justify-center pt-6 pb-2">
                            <RealisticCandle className="w-10 h-16 opacity-60 group-hover:opacity-90 transition-opacity" />
                          </div>
                        ) : (
                          <div className="w-20 shrink-0 flex justify-center items-center py-4">
                            <RealisticCandle className="w-8 h-14 opacity-60 group-hover:opacity-90 transition-opacity" />
                          </div>
                        )
                      )}

                      {/* Text content */}
                      <div className={`flex-1 flex flex-col p-5 ${viewMode === 'grid' ? '' : ''}`}>
                        <div className="text-[9px] font-bold uppercase tracking-widest border border-amber-500/30 text-amber-500/80 px-2.5 py-1 mb-3 inline-block bg-amber-500/5 self-start">
                          {obituary.type}
                        </div>
                        <h3 className="text-xl font-bold text-slate-200 mb-2 uppercase tracking-wider leading-tight group-hover:text-amber-400 transition-colors">
                          Śp. {obituary.firstName} {obituary.lastName}
                        </h3>
                        {(obituary.birthDate || obituary.deathDate) && (
                          <div className="text-xs text-slate-400 mb-3 font-bold tracking-widest">
                            {obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'}
                            <span className="mx-2 text-amber-500/50">-</span>
                            {obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}
                          </div>
                        )}
                        <p className={`text-slate-400 text-sm italic leading-relaxed font-light ${viewMode === 'grid' ? 'line-clamp-3 mb-4' : 'line-clamp-2 mb-3'}`}>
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
            })}
          </div>

          {status === "CanLoadMore" && (
            <div className="mt-16 text-center">
              <Button onClick={() => loadMore(12)} variant="outline" className="rounded-none px-10 py-5 font-bold border border-amber-500/30 text-amber-500 hover:bg-amber-500/10 hover:text-amber-400 bg-transparent tracking-widest uppercase transition-all duration-300 text-xs">
                Załaduj więcej wpisów
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}