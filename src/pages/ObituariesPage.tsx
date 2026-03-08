import { useState } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { Search, Plus, LayoutGrid, List as ListIcon } from "lucide-react";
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
    <div className="min-h-screen bg-[#f4f4f5] flex flex-col font-serif text-black relative">
      <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/wall-4-light.png')] opacity-50 pointer-events-none z-0"></div>
      
      <SEO 
        title="Strefa Pamięci - Nekrologi i Wspomnienia | Love Bydgoszcz"
        description="Miejsce poświęcone osobom, których nie ma już z nami. Publikujemy nekrologi, wspomnienia oraz pożegnania mieszkańców Bydgoszczy."
      />
      <Navbar />
      
      <main className="flex-1 pt-20 pb-16 relative z-10">
        {/* Hero Section */}
        <div className="bg-white border-b-[8px] border-black py-16 mb-12 relative shadow-sm">
          <div className="absolute inset-0 border-b border-black/20 bottom-[8px]"></div>
          <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
            <CrossIcon className="w-8 h-12 mx-auto mb-6 text-black" />
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-widest text-black uppercase">Strefa Pamięci</h1>
            
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="w-16 h-px bg-black"></div>
              <div className="w-2 h-2 rotate-45 bg-black"></div>
              <div className="w-16 h-px bg-black"></div>
            </div>

            <p className="text-xl md:text-2xl text-gray-800 italic mb-10">
              „Nie umiera ten, kto trwa w pamięci żywych.”
            </p>
            
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button className="bg-black text-white hover:bg-gray-800 rounded-none px-8 py-6 text-sm font-bold tracking-widest uppercase border-2 border-black hover:border-gray-800 transition-colors">
                  <Plus className="w-4 h-4 mr-2" />
                  Dodaj wpis
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white text-black border-4 border-black rounded-none">
                <DialogHeader>
                  <DialogTitle className="font-serif text-2xl font-bold uppercase tracking-widest text-center border-b-2 border-black pb-4 mb-4">Dodaj wpis do Strefy Pamięci</DialogTitle>
                </DialogHeader>
                <ObituaryForm onSuccess={() => setIsFormOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters & Search */}
          <div className="bg-white p-4 border-4 border-black mb-12 flex flex-col sm:flex-row gap-4 max-w-3xl mx-auto shadow-md">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <Input
                placeholder="Szukaj po nazwisku..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 bg-gray-50 border-2 border-gray-300 focus:border-black focus:ring-0 text-black placeholder:text-gray-500 rounded-none h-12 text-lg w-full font-sans"
              />
            </div>
            <div className="flex gap-2">
              <Button 
                variant={viewMode === 'grid' ? 'default' : 'outline'} 
                onClick={() => setViewMode('grid')} 
                size="icon"
                className={`h-12 w-12 rounded-none border-2 ${viewMode === 'grid' ? 'bg-black text-white border-black' : 'border-gray-300 text-gray-600 hover:border-black hover:text-black bg-white'}`}
              >
                <LayoutGrid className="w-5 h-5" />
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'default' : 'outline'} 
                onClick={() => setViewMode('list')} 
                size="icon"
                className={`h-12 w-12 rounded-none border-2 ${viewMode === 'list' ? 'bg-black text-white border-black' : 'border-gray-300 text-gray-600 hover:border-black hover:text-black bg-white'}`}
              >
                <ListIcon className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* List */}
          <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "flex flex-col gap-6 max-w-4xl mx-auto"}>
            {results.map((obituary) => (
              <Link key={obituary._id} to={`/nekrolog/${obituary.slug}`} className="group block h-full">
                <div className={`bg-white border-[4px] border-black p-1.5 relative flex ${viewMode === 'grid' ? 'flex-col h-full' : 'flex-col sm:flex-row'} shadow-sm hover:shadow-xl transition-shadow duration-300`}>
                  <div className={`border border-black p-6 flex ${viewMode === 'grid' ? 'flex-col items-center text-center h-full' : 'flex-row items-center text-left w-full gap-8'}`}>
                    
                    {viewMode === 'grid' && (
                      <CrossIcon className="w-6 h-10 mb-4 text-black opacity-80" />
                    )}

                    {viewMode === 'list' && obituary.type === 'wspomnienie' && obituary.image && (
                      <div className="w-32 h-32 shrink-0 border-2 border-black p-1">
                        <img src={obituary.image} alt="" className="w-full h-full object-cover grayscale" />
                      </div>
                    )}
                    
                    {viewMode === 'list' && obituary.type !== 'wspomnienie' && (
                      <div className="w-24 shrink-0 flex justify-center">
                        <CrossIcon className="w-8 h-12 text-black opacity-80" />
                      </div>
                    )}

                    <div className={`flex-1 flex flex-col ${viewMode === 'grid' ? 'items-center' : 'items-start'}`}>
                      <div className="text-[10px] font-bold uppercase tracking-widest border border-black px-2 py-0.5 mb-4 inline-block">
                        {obituary.type}
                      </div>
                      
                      <h3 className="text-2xl font-bold text-black mb-2 uppercase tracking-wider leading-tight">
                        Śp. {obituary.firstName} {obituary.lastName}
                      </h3>
                      
                      {(obituary.birthDate || obituary.deathDate) && (
                        <div className="text-sm text-gray-600 mb-4 font-bold tracking-widest">
                          {obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'} 
                          <span className="mx-2">-</span> 
                          {obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}
                        </div>
                      )}
                      
                      <p className={`text-gray-800 text-sm italic leading-relaxed ${viewMode === 'grid' ? 'line-clamp-3 mb-6' : 'line-clamp-2 mb-4'}`}>
                        {obituary.shortDescription || obituary.content}
                      </p>
                      
                      <div className={`mt-auto pt-4 border-t border-gray-200 w-full ${viewMode === 'grid' ? 'text-center' : 'text-left'}`}>
                        <span className="text-xs font-bold text-black uppercase tracking-widest group-hover:underline underline-offset-4">
                          Informacje
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {status === "CanLoadMore" && (
            <div className="mt-16 text-center">
              <Button onClick={() => loadMore(12)} variant="outline" className="rounded-none px-10 py-6 font-bold border-2 border-black text-black hover:bg-black hover:text-white bg-transparent tracking-widest uppercase transition-colors">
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