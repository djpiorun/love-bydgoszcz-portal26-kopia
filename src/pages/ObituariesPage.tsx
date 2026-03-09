import { useState } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { Search, Plus, LayoutGrid, List as ListIcon, BookOpen, Feather } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import ObituaryForm from "@/components/obituaries/ObituaryForm";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const CrossIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 36" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M10 0V10H4V14H10V36H14V14H20V10H14V0H10Z" />
  </svg>
);

const RealisticCandle = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 60 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Glow */}
    <circle cx="30" cy="35" r="30" fill="url(#glow-realistic)" className="animate-pulse opacity-50" />
    
    {/* Flame Outer */}
    <path d="M30 10 C30 10 40 30 40 45 C40 55 30 55 30 55 C30 55 20 55 20 45 C20 30 30 10 30 10Z" fill="url(#flame-outer)" className="animate-flicker" />
    
    {/* Flame Inner */}
    <path d="M30 25 C30 25 35 38 35 48 C35 52 30 52 30 52 C30 52 25 52 25 48 C25 38 30 25 30 25Z" fill="url(#flame-inner)" className="animate-flicker" style={{ animationDelay: '0.1s' }} />
    
    {/* Wick */}
    <path d="M30 50 V58" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" />
    
    {/* Candle Body */}
    <path d="M20 56 C20 56 30 52 40 56 V135 C40 138 30 140 20 135 V56Z" fill="url(#candle-body)" />
    
    {/* Melted wax top */}
    <ellipse cx="30" cy="56" rx="10" ry="3" fill="#fdfbf7" />
    <path d="M22 56 Q25 65 28 57" stroke="#fdfbf7" strokeWidth="1.5" fill="none" />
    
    <defs>
      <radialGradient id="glow-realistic" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stopColor="#ffaa00" stopOpacity="0.8" />
        <stop offset="50%" stopColor="#ff5500" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#ff0000" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="flame-outer" x1="30" y1="10" x2="30" y2="55" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffcc00" stopOpacity="0.9"/>
        <stop offset="50%" stopColor="#ff6600" stopOpacity="0.9"/>
        <stop offset="100%" stopColor="#cc0000" stopOpacity="0.8"/>
      </linearGradient>
      <linearGradient id="flame-inner" x1="30" y1="25" x2="30" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="40%" stopColor="#ffff00" />
        <stop offset="100%" stopColor="#ff9900" />
      </linearGradient>
      <linearGradient id="candle-body" x1="20" y1="56" x2="40" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e6e4e0" />
        <stop offset="20%" stopColor="#fdfbf7" />
        <stop offset="50%" stopColor="#ffffff" />
        <stop offset="80%" stopColor="#f0eee9" />
        <stop offset="100%" stopColor="#dcdad5" />
      </linearGradient>
    </defs>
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
      {/* Fixed background to prevent white flash/scroll issues */}
      <div className="fixed inset-0 z-[-2] bg-[#080c17]"></div>
      {/* Background effects */}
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
          <div className="inline-flex items-center justify-center p-4 rounded-full bg-slate-900/50 border border-amber-500/20 mb-6 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
            <RealisticCandle className="w-10 h-16" />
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
            „Nie umiera ten, kto trwa w pamięci żywych.”
          </p>
          
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-amber-600 to-amber-500 text-white hover:from-amber-500 hover:to-amber-400 rounded-full px-8 py-6 text-sm font-bold tracking-widest uppercase border-none transition-all duration-300 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:-translate-y-1">
                <Plus className="w-5 h-5 mr-2" />
                Dodaj wpis
              </Button>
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
          {/* Filters & Search */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <Button
              variant="outline"
              onClick={() => setTypeFilter("all")}
              className={`rounded-full border px-5 py-2 font-bold tracking-widest uppercase text-[10px] transition-all duration-300 ${typeFilter === "all" ? "bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.15)]" : "bg-[#080c17] border-amber-500/20 text-slate-400 hover:border-amber-500/40 hover:text-amber-400"}`}
            >
              Wszystkie
            </Button>
            <Button
              variant="outline"
              onClick={() => setTypeFilter("nekrolog")}
              className={`rounded-full border px-5 py-2 font-bold tracking-widest uppercase text-[10px] transition-all duration-300 ${typeFilter === "nekrolog" ? "bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.15)]" : "bg-[#080c17] border-amber-500/20 text-slate-400 hover:border-amber-500/40 hover:text-amber-400"}`}
            >
              <CrossIcon className="w-2.5 h-3.5 mr-2" /> Nekrologi
            </Button>
            <Button
              variant="outline"
              onClick={() => setTypeFilter("wspomnienie")}
              className={`rounded-full border px-5 py-2 font-bold tracking-widest uppercase text-[10px] transition-all duration-300 ${typeFilter === "wspomnienie" ? "bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.15)]" : "bg-[#080c17] border-amber-500/20 text-slate-400 hover:border-amber-500/40 hover:text-amber-400"}`}
            >
              <BookOpen className="w-3.5 h-3.5 mr-2" /> Wspomnienia
            </Button>
            <Button
              variant="outline"
              onClick={() => setTypeFilter("pozegnanie")}
              className={`rounded-full border px-5 py-2 font-bold tracking-widest uppercase text-[10px] transition-all duration-300 ${typeFilter === "pozegnanie" ? "bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.15)]" : "bg-[#080c17] border-amber-500/20 text-slate-400 hover:border-amber-500/40 hover:text-amber-400"}`}
            >
              <Feather className="w-3.5 h-3.5 mr-2" /> Pożegnania
            </Button>
          </div>

          <div className="bg-slate-900/60 p-4 border border-amber-500/20 mb-12 flex flex-col sm:flex-row gap-4 max-w-3xl mx-auto backdrop-blur-sm">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <Input
                placeholder="Szukaj po nazwisku..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 bg-[#080c17] border border-amber-500/20 focus:border-amber-500/50 focus:ring-0 text-slate-200 placeholder:text-slate-600 rounded-none h-12 text-lg w-full font-sans transition-colors"
              />
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={() => setViewMode('grid')} 
                size="icon"
                className={`h-12 w-12 rounded-none border ${viewMode === 'grid' ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' : 'bg-[#080c17] border-amber-500/20 text-slate-500 hover:border-amber-500/40 hover:text-amber-400'} transition-colors`}
              >
                <LayoutGrid className="w-5 h-5" />
              </Button>
              <Button 
                variant="outline"
                onClick={() => setViewMode('list')} 
                size="icon"
                className={`h-12 w-12 rounded-none border ${viewMode === 'list' ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' : 'bg-[#080c17] border-amber-500/20 text-slate-500 hover:border-amber-500/40 hover:text-amber-400'} transition-colors`}
              >
                <ListIcon className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* List */}
          <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "flex flex-col gap-6 max-w-4xl mx-auto"}>
            {results.map((obituary) => {
              const isNekrolog = obituary.type === 'nekrolog';
              
              return (
                <Link key={obituary._id} to={`/nekrolog/${obituary.slug}`} className="group block h-full">
                  {isNekrolog ? (
                    <div className={`bg-[#f4f4f5] border-2 border-black p-1 relative flex ${viewMode === 'grid' ? 'flex-col h-full' : 'flex-col sm:flex-row'} hover:shadow-xl transition-all duration-500`}>
                      <div className={`border border-black p-4 flex ${viewMode === 'grid' ? 'flex-col items-center text-center h-full' : 'flex-row items-center text-left w-full gap-6'} bg-white`}>
                        
                        <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-black"></div>
                        <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-black"></div>
                        <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-black"></div>
                        <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-black"></div>

                        {viewMode === 'grid' && (
                          <CrossIcon className="w-6 h-10 mb-4 text-black opacity-80 group-hover:opacity-100 transition-opacity" />
                        )}

                        {viewMode === 'list' && (
                          <div className="w-16 shrink-0 flex justify-center">
                            <CrossIcon className="w-6 h-10 text-black opacity-80 group-hover:opacity-100 transition-opacity" />
                          </div>
                        )}

                        <div className={`flex-1 flex flex-col ${viewMode === 'grid' ? 'items-center' : 'items-start'}`}>
                          <div className="text-[10px] font-bold uppercase tracking-widest border border-black text-black px-2 py-0.5 mb-3 inline-block">
                            Nekrolog
                          </div>
                          
                          <h3 className="text-xl font-bold text-black mb-2 uppercase tracking-wider leading-tight group-hover:text-gray-700 transition-colors">
                            Śp. {obituary.firstName} {obituary.lastName}
                          </h3>
                          
                          {(obituary.birthDate || obituary.deathDate) && (
                            <div className="text-xs text-gray-800 mb-3 font-bold tracking-widest">
                              {obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'} 
                              <span className="mx-2">-</span> 
                              {obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}
                            </div>
                          )}
                          
                          <p className={`text-gray-700 text-xs italic leading-relaxed font-light ${viewMode === 'grid' ? 'line-clamp-3 mb-6' : 'line-clamp-2 mb-4'}`}>
                            {obituary.shortDescription || obituary.content}
                          </p>
                          
                          <div className={`mt-auto pt-3 border-t border-black/20 w-full ${viewMode === 'grid' ? 'text-center' : 'text-left'}`}>
                            <span className="text-[10px] font-bold text-black uppercase tracking-widest group-hover:text-gray-600 transition-colors flex items-center justify-center gap-2">
                              Informacje
                              <span className="w-3 h-px bg-black group-hover:w-6 transition-all duration-300"></span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={`bg-slate-900/80 border border-amber-500/20 p-1.5 relative flex ${viewMode === 'grid' ? 'flex-col h-full' : 'flex-col sm:flex-row'} hover:border-amber-500/50 transition-all duration-500 hover:shadow-[0_0_30px_rgba(245,158,11,0.1)] backdrop-blur-sm`}>
                      <div className={`border border-amber-500/10 p-6 flex ${viewMode === 'grid' ? 'flex-col items-center text-center h-full' : 'flex-row items-center text-left w-full gap-8'} bg-gradient-to-b from-transparent to-slate-950/50`}>
                        
                        {obituary.image ? (
                          <div className={`shrink-0 border border-amber-500/30 p-1 relative overflow-hidden ${viewMode === 'grid' ? 'w-full aspect-[4/3] mb-6' : 'w-32 h-32'} ${obituary.type === 'pozegnanie' ? 'rounded-full' : ''}`}>
                            <img src={obituary.image} alt="" className={`w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 ${obituary.type === 'pozegnanie' ? 'rounded-full' : ''}`} />
                            <div className={`absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent opacity-80 ${obituary.type === 'pozegnanie' ? 'rounded-full' : ''}`}></div>
                          </div>
                        ) : (
                          <div className={`shrink-0 flex justify-center items-center ${viewMode === 'grid' ? 'w-full aspect-[4/3] mb-6 bg-slate-950/40 border border-amber-500/10' : 'w-24'}`}>
                            <RealisticCandle className="w-10 h-14 opacity-50 group-hover:opacity-80 transition-opacity" />
                          </div>
                        )}

                        <div className={`flex-1 flex flex-col ${viewMode === 'grid' ? 'items-center' : 'items-start'}`}>
                          <div className="text-[10px] font-bold uppercase tracking-widest border border-amber-500/30 text-amber-500/80 px-3 py-1 mb-5 inline-block bg-amber-500/5">
                            {obituary.type}
                          </div>
                          
                          <h3 className="text-2xl font-bold text-slate-200 mb-3 uppercase tracking-wider leading-tight group-hover:text-amber-400 transition-colors">
                            Śp. {obituary.firstName} {obituary.lastName}
                          </h3>
                          
                          {(obituary.birthDate || obituary.deathDate) && (
                            <div className="text-sm text-slate-400 mb-5 font-bold tracking-widest">
                              {obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'} 
                              <span className="mx-3 text-amber-500/50">-</span> 
                              {obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}
                            </div>
                          )}
                          
                          <p className={`text-slate-400 text-sm italic leading-relaxed font-light ${viewMode === 'grid' ? 'line-clamp-3 mb-8' : 'line-clamp-2 mb-6'}`}>
                            {obituary.shortDescription || obituary.content}
                          </p>
                          
                          <div className={`mt-auto pt-5 border-t border-amber-500/10 w-full ${viewMode === 'grid' ? 'text-center' : 'text-left'}`}>
                            <span className="text-xs font-bold text-amber-500/70 uppercase tracking-widest group-hover:text-amber-400 transition-colors flex items-center justify-center gap-2">
                              Informacje
                              <span className="w-4 h-px bg-amber-500/50 group-hover:w-8 transition-all duration-300"></span>
                            </span>
                          </div>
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
              <Button onClick={() => loadMore(12)} variant="outline" className="rounded-none px-10 py-6 font-bold border border-amber-500/30 text-amber-500 hover:bg-amber-500/10 hover:text-amber-400 bg-transparent tracking-widest uppercase transition-all duration-300">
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