import { useState } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { Search, Calendar, MapPin, Plus, Flame } from "lucide-react";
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

  const { results, status, loadMore } = usePaginatedQuery(
    api.obituaries.getObituaries,
    { searchQuery: searchQuery || undefined },
    { initialNumItems: 12 }
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col font-sans text-slate-200">
      <SEO 
        title="Strefa Pamięci - Nekrologi i Wspomnienia | Love Bydgoszcz"
        description="Miejsce poświęcone osobom, których nie ma już z nami. Publikujemy nekrologi, wspomnienia oraz pożegnania mieszkańców Bydgoszczy."
      />
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
        {/* Hero Section */}
        <div className="relative bg-[#050505] text-white py-24 mb-12 overflow-hidden border-b border-white/5">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1501159599894-15598227fe06?q=80&w=2000&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-luminosity"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/80 via-[#050505]/90 to-[#0a0a0a]"></div>
          
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 backdrop-blur-sm border border-white/10 mb-8 shadow-[0_0_30px_rgba(255,255,255,0.05)]">
              <Flame className="w-8 h-8 text-amber-500/70 animate-pulse" />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif mb-6 tracking-widest text-white/90 uppercase">Strefa Pamięci</h1>
            <p className="text-lg md:text-xl text-slate-400 leading-relaxed max-w-2xl mx-auto font-light italic font-serif">
              „Nie umiera ten, kto trwa w pamięci żywych.”
            </p>
            
            <div className="mt-12">
              <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-white/10 text-white hover:bg-white/20 border border-white/20 rounded-full px-8 py-6 text-sm font-medium tracking-wide uppercase transition-all hover:scale-105 backdrop-blur-md">
                    <Plus className="w-4 h-4 mr-2" />
                    Dodaj wpis
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#111] text-slate-200 border-white/10">
                  <DialogHeader>
                    <DialogTitle className="font-serif text-2xl text-white">Dodaj wpis do Strefy Pamięci</DialogTitle>
                  </DialogHeader>
                  <ObituaryForm onSuccess={() => setIsFormOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters & Search */}
          <div className="bg-[#111] p-2 rounded-full shadow-2xl border border-white/5 mb-12 flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto relative -mt-20 z-10 backdrop-blur-xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <Input
                placeholder="Szukaj po nazwisku..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 bg-transparent border-transparent focus:bg-white/5 text-white placeholder:text-slate-600 rounded-full h-12 text-lg"
              />
            </div>
          </div>

          {/* List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {results.map((obituary) => (
              <Link key={obituary._id} to={`/nekrolog/${obituary.slug}`} className="group">
                <div className="bg-[#111] rounded-xl overflow-hidden border border-white/5 hover:border-white/20 transition-all duration-500 h-full flex flex-col relative">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  
                  <div className="aspect-[4/3] bg-[#0a0a0a] relative overflow-hidden">
                    {obituary.image ? (
                      <img src={obituary.image} alt={`${obituary.firstName} ${obituary.lastName}`} className="w-full h-full object-cover grayscale opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#0a0a0a] text-slate-800">
                        <Flame className="w-16 h-16 opacity-20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-transparent to-transparent"></div>
                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-slate-300 uppercase tracking-widest border border-white/10">
                      {obituary.type}
                    </div>
                  </div>
                  
                  <div className="p-8 flex-1 flex flex-col relative z-10 -mt-8 bg-gradient-to-b from-transparent to-[#111]">
                    <h3 className="text-2xl font-serif text-white mb-2 group-hover:text-amber-500/80 transition-colors">
                      {obituary.firstName} {obituary.lastName}
                    </h3>
                    {(obituary.birthDate || obituary.deathDate) && (
                      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4 font-serif">
                        <span>{obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'}</span>
                        <span className="text-xs opacity-50 mx-2">•</span>
                        <span>{obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}</span>
                      </div>
                    )}
                    <p className="text-slate-400 text-sm line-clamp-3 mb-6 flex-1 font-light leading-relaxed">
                      {obituary.shortDescription || obituary.content}
                    </p>
                    <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider group-hover:text-white transition-colors">Czytaj więcej</span>
                      <span className="text-xs text-slate-600">{new Date(obituary.publishedAt || obituary.createdAt).toLocaleDateString('pl-PL')}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {status === "CanLoadMore" && (
            <div className="mt-16 text-center">
              <Button onClick={() => loadMore(12)} variant="outline" className="rounded-full px-10 py-6 font-medium border-white/10 text-slate-300 hover:bg-white/5 hover:text-white bg-transparent">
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