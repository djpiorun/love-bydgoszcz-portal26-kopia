import { useState } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { Search, Calendar, MapPin, Plus } from "lucide-react";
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
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <SEO 
        title="Strefa Pamięci - Nekrologi i Wspomnienia | Love Bydgoszcz"
        description="Miejsce poświęcone osobom, których nie ma już z nami. Publikujemy nekrologi, wspomnienia oraz pożegnania mieszkańców Bydgoszczy."
      />
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
        {/* Hero Section */}
        <div className="relative bg-slate-900 text-white py-20 mb-12 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1501159599894-15598227fe06?q=80&w=2000&auto=format&fit=crop')] opacity-20 bg-cover bg-center mix-blend-luminosity"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 via-slate-900/80 to-slate-900"></div>
          
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-slate-300"><path d="M12 2v20"/><path d="M8 6h8"/><path d="M8 14h8"/></svg>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif mb-6 tracking-wide">Strefa Pamięci</h1>
            <p className="text-lg md:text-xl text-slate-300 leading-relaxed max-w-2xl mx-auto font-light italic">
              „Nie umiera ten, kto trwa w pamięci żywych.”
            </p>
            <p className="text-slate-400 mt-4 max-w-2xl mx-auto">
              Miejsce poświęcone osobom, których nie ma już z nami. Publikujemy nekrologi, wspomnienia oraz pożegnania, aby zachować pamięć o ich życiu i historii bydgoszczan.
            </p>
            
            <div className="mt-10">
              <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-white text-slate-900 hover:bg-slate-100 rounded-full px-8 py-6 text-base font-medium shadow-xl transition-all hover:scale-105">
                    <Plus className="w-5 h-5 mr-2" />
                    Dodaj wpis do Strefy Pamięci
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="font-serif text-2xl">Dodaj wpis do Strefy Pamięci</DialogTitle>
                  </DialogHeader>
                  <ObituaryForm onSuccess={() => setIsFormOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters & Search */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-10 flex flex-col sm:flex-row gap-4 max-w-3xl mx-auto relative -mt-20 z-10">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Szukaj po nazwisku..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-50 border-transparent focus:bg-white"
            />
          </div>
        </div>

        {/* List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((obituary) => (
            <Link key={obituary._id} to={`/nekrologi/${obituary.slug}`} className="group">
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300 h-full flex flex-col">
                <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                  {obituary.image ? (
                    <img src={obituary.image} alt={`${obituary.firstName} ${obituary.lastName}`} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-200 text-slate-400">
                      <span className="text-6xl font-serif opacity-20">{obituary.firstName[0]}{obituary.lastName[0]}</span>
                    </div>
                  )}
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium text-slate-700 uppercase tracking-wider">
                    {obituary.type}
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-serif text-slate-900 mb-2 group-hover:text-primary transition-colors">
                    {obituary.firstName} {obituary.lastName}
                  </h3>
                  {(obituary.birthDate || obituary.deathDate) && (
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                      <Calendar className="w-4 h-4" />
                      <span>{obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '?'} - {obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '?'}</span>
                    </div>
                  )}
                  {obituary.city && (
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                      <MapPin className="w-4 h-4" />
                      <span>{obituary.city}</span>
                    </div>
                  )}
                  <p className="text-slate-600 text-sm line-clamp-3 mb-4 flex-1">
                    {obituary.shortDescription || obituary.content}
                  </p>
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-medium text-primary">Czytaj więcej</span>
                    <span className="text-xs text-slate-400">{new Date(obituary.publishedAt || obituary.createdAt).toLocaleDateString('pl-PL')}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

          {status === "CanLoadMore" && (
            <div className="mt-16 text-center">
              <Button onClick={() => loadMore(12)} variant="outline" className="rounded-full px-10 py-6 font-medium border-slate-300 text-slate-700 hover:bg-slate-50">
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