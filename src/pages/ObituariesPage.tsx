import { useState } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { Search, Calendar, MapPin, Plus, Flame, LayoutGrid, List as ListIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import ObituaryForm from "@/components/obituaries/ObituaryForm";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ObituariesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { results, status, loadMore } = usePaginatedQuery(
    api.obituaries.getObituaries,
    { searchQuery: searchQuery || undefined },
    { initialNumItems: 12 }
  );

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-200 relative overflow-hidden">
      {/* Deep navy background with subtle radial gradients */}
      <div className="fixed inset-0 bg-slate-950 -z-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 mix-blend-screen"></div>
      </div>
      
      <SEO 
        title="Strefa Pamięci - Nekrologi i Wspomnienia | Love Bydgoszcz"
        description="Miejsce poświęcone osobom, których nie ma już z nami. Publikujemy nekrologi, wspomnienia oraz pożegnania mieszkańców Bydgoszczy."
      />
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16 relative z-10">
        {/* Hero Section */}
        <div className="relative pt-32 pb-24 mb-16 overflow-hidden border-b border-amber-900/20">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1501159599894-15598227fe06?q=80&w=2000&auto=format&fit=crop')] opacity-5 bg-cover bg-center mix-blend-luminosity"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/80 to-slate-950"></div>
          
          {/* Decorative top/bottom borders */}
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent"></div>
          <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent"></div>
          
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-slate-900/80 backdrop-blur-md border border-amber-500/20 mb-10 shadow-[0_0_40px_rgba(245,158,11,0.1)] relative">
              <div className="absolute inset-0 rounded-full bg-amber-500/10 animate-ping" style={{ animationDuration: '3s' }}></div>
              <Flame className="w-12 h-12 text-amber-500/80 animate-pulse" style={{ animationDuration: '2s' }} />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif mb-6 tracking-[0.2em] text-white/90 uppercase font-light">Strefa Pamięci</h1>
            
            {/* Ornament separator */}
            <div className="flex items-center justify-center gap-4 mb-8 opacity-60">
              <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-500/50"></div>
              <div className="w-2 h-2 rotate-45 border border-amber-500/50"></div>
              <div className="w-16 h-px bg-gradient-to-l from-transparent to-amber-500/50"></div>
            </div>

            <p className="text-lg md:text-xl text-slate-400 leading-relaxed max-w-2xl mx-auto font-light italic font-serif tracking-wide">
              „Nie umiera ten, kto trwa w pamięci żywych.”
            </p>
            
            <div className="mt-14">
              <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-slate-900/80 text-white/90 hover:bg-slate-800 border border-amber-900/50 hover:border-amber-500/50 rounded-full px-8 py-6 text-sm font-medium tracking-[0.15em] uppercase transition-all duration-500 hover:shadow-[0_0_30px_rgba(245,158,11,0.2)] backdrop-blur-md">
                    <Plus className="w-4 h-4 mr-3 text-amber-500/80" />
                    Dodaj wpis
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-950 text-slate-200 border-amber-900/30 shadow-2xl">
                  <DialogHeader>
                    <DialogTitle className="font-serif text-2xl text-white/90 tracking-wide">Dodaj wpis do Strefy Pamięci</DialogTitle>
                  </DialogHeader>
                  <ObituaryForm onSuccess={() => setIsFormOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters & Search */}
          <div className="bg-slate-900/80 p-3 rounded-2xl shadow-2xl border border-amber-900/30 mb-16 flex flex-col sm:flex-row gap-4 max-w-3xl mx-auto relative -mt-24 z-10 backdrop-blur-xl items-center ring-1 ring-white/5">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-500/50" />
              <Input
                placeholder="Szukaj po nazwisku..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-14 bg-slate-950/50 border-amber-900/30 focus:border-amber-500/50 focus:ring-amber-500/20 text-white placeholder:text-slate-500/70 rounded-xl h-14 text-lg w-full transition-all font-light"
              />
            </div>
            <div className="flex gap-2 px-2">
              <Button 
                variant={viewMode === 'grid' ? 'default' : 'outline'} 
                onClick={() => setViewMode('grid')} 
                size="icon"
                className={`h-14 w-14 rounded-xl transition-all duration-300 ${viewMode === 'grid' ? 'bg-amber-900/40 hover:bg-amber-900/60 text-amber-500 border border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.15)]' : 'border-amber-900/30 text-slate-400 hover:text-amber-500 hover:bg-amber-900/20 bg-slate-950/50'}`}
              >
                <LayoutGrid className="w-6 h-6" />
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'default' : 'outline'} 
                onClick={() => setViewMode('list')} 
                size="icon"
                className={`h-14 w-14 rounded-xl transition-all duration-300 ${viewMode === 'list' ? 'bg-amber-900/40 hover:bg-amber-900/60 text-amber-500 border border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.15)]' : 'border-amber-900/30 text-slate-400 hover:text-amber-500 hover:bg-amber-900/20 bg-slate-950/50'}`}
              >
                <ListIcon className="w-6 h-6" />
              </Button>
            </div>
          </div>

          {/* List */}
          <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" : "flex flex-col gap-6 max-w-4xl mx-auto"}>
            {results.map((obituary) => (
              <Link key={obituary._id} to={`/nekrolog/${obituary.slug}`} className="group">
                <div className={`bg-slate-900/60 rounded-2xl overflow-hidden border border-amber-900/30 hover:border-amber-500/50 transition-all duration-500 flex ${viewMode === 'grid' ? 'flex-col h-full' : 'flex-col sm:flex-row'} relative shadow-lg hover:shadow-[0_0_30px_rgba(245,158,11,0.1)]`}>
                  <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  
                  <div className={`${viewMode === 'grid' ? 'aspect-[4/3] w-full' : 'w-full sm:w-64 aspect-[4/3] sm:aspect-square'} bg-slate-950 relative overflow-hidden shrink-0`}>
                    {obituary.image ? (
                      <img src={obituary.image} alt={`${obituary.firstName} ${obituary.lastName}`} className="w-full h-full object-cover grayscale opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-700" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 text-slate-600 relative">
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10"></div>
                        <Flame className="w-12 h-12 opacity-30 mb-4 text-amber-500 group-hover:opacity-60 transition-opacity duration-500" />
                        <span className="font-serif text-xs tracking-[0.3em] uppercase opacity-50">Pamiętamy</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
                    <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-medium text-amber-500/90 uppercase tracking-[0.2em] border border-amber-500/30 shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                      {obituary.type}
                    </div>
                  </div>
                  
                  <div className={`p-6 sm:p-8 flex-1 flex flex-col relative z-10 ${viewMode === 'grid' ? '-mt-10 bg-gradient-to-b from-transparent via-slate-900/90 to-slate-900' : 'bg-slate-900/40'}`}>
                    <h3 className="text-2xl font-serif text-white/90 mb-3 group-hover:text-amber-400 transition-colors tracking-wide">
                      {obituary.firstName} {obituary.lastName}
                    </h3>
                    {(obituary.birthDate || obituary.deathDate) && (
                      <div className="flex items-center gap-3 text-sm text-slate-400/80 mb-5 font-serif tracking-wider">
                        <span>{obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'}</span>
                        <span className="text-[10px] opacity-50 text-amber-500/50">✦</span>
                        <span>{obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}</span>
                      </div>
                    )}
                    <p className="text-slate-400/80 text-sm line-clamp-3 mb-6 flex-1 font-light leading-relaxed">
                      {obituary.shortDescription || obituary.content}
                    </p>
                    <div className="mt-auto pt-5 border-t border-amber-900/30 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-amber-500/70 uppercase tracking-[0.2em] group-hover:text-amber-400 transition-colors flex items-center gap-3">
                        INFORMACJE
                        <span className="w-6 h-px bg-amber-500/30 group-hover:w-10 group-hover:bg-amber-500/60 transition-all duration-500"></span>
                      </span>
                      <span className="text-xs text-slate-500/60 font-serif tracking-wider">{new Date(obituary.publishedAt || obituary.createdAt).toLocaleDateString('pl-PL')}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {status === "CanLoadMore" && (
            <div className="mt-16 text-center">
              <Button onClick={() => loadMore(12)} variant="outline" className="rounded-full px-10 py-6 font-medium border-amber-900/30 text-slate-300 hover:bg-slate-900 hover:text-white bg-slate-950/50 backdrop-blur-sm tracking-wide transition-all duration-300 hover:border-amber-500/50">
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