import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Search, User, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthorsListPage() {
  const authors = useQuery(api.users.getAuthors);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredAuthors = authors?.filter(author => {
    const searchLower = searchQuery.toLowerCase();
    return (
      author.name?.toLowerCase().includes(searchLower) ||
      author.subtitle?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <div className="relative pt-32 pb-20 overflow-hidden border-b border-border">
        {/* Decorative Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-muted/30 z-0" />
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute top-[60%] -right-[10%] w-[40%] h-[60%] rounded-full bg-blue-500/5 blur-3xl" />
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.03) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-6 tracking-tight text-foreground">
              Nasi <span className="text-primary">Autorzy</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Poznaj zespół redakcyjny oraz twórców współpracujących z Love Bydgoszcz.
            </p>
            
            <div className="max-w-xl mx-auto relative group">
              <div className="absolute inset-0 bg-primary/5 rounded-full blur-md group-hover:bg-primary/10 transition-colors duration-500" />
              <div className="relative flex items-center">
                <Search className="w-5 h-5 absolute left-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                  type="text"
                  placeholder="Szukaj autora..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 rounded-full border-2 border-border bg-background/80 backdrop-blur-sm focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-lg shadow-sm"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        {!authors ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-[400px] rounded-3xl bg-muted animate-pulse border border-border" />
            ))}
          </div>
        ) : filteredAuthors?.length === 0 ? (
          <div className="text-center py-24 bg-card rounded-3xl border border-border">
            <User className="w-16 h-16 mx-auto mb-4 opacity-20 text-primary" />
            <h3 className="text-2xl font-bold mb-2">Brak wyników</h3>
            <p className="text-muted-foreground">Nie znaleziono autorów pasujących do wyszukiwania.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredAuthors?.map((author, i) => (
              <motion.div
                key={author._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Link to={`/autor/${author.slug || encodeURIComponent(author.name || "")}`} className="block group h-full">
                  <div className="bg-card rounded-3xl border border-border overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                    <div className="px-6 pt-8 pb-6 flex-1 flex flex-col relative items-center text-center justify-center">
                      <div className="w-28 h-28 rounded-full border-4 border-background bg-muted overflow-hidden flex items-center justify-center shadow-lg mb-5 relative z-10 group-hover:scale-105 transition-transform duration-500">
                        {author.image ? (
                          <img src={author.image} alt={author.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-12 h-12 text-muted-foreground" />
                        )}
                      </div>
                      
                      <div className="flex-1 w-full flex flex-col items-center justify-center">
                        <div className="flex flex-col items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                            {author.name}
                          </h3>
                          {author.isLoveBydgoszczTeam && (
                            <div className="flex items-center gap-1 bg-primary/10 text-primary px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0">
                              <ShieldCheck className="w-3 h-3" />
                              Zespół
                            </div>
                          )}
                        </div>
                        
                        {author.subtitle && (
                          <p className="text-sm font-medium text-primary mb-3">{author.subtitle}</p>
                        )}
                        
                        {author.status && (
                          <span className="inline-block px-3 py-1 bg-muted/50 text-muted-foreground text-xs font-semibold rounded-lg mb-3 border border-border/50">
                            {author.status}
                          </span>
                        )}
                        
                        {author.description && (
                          <p className="text-sm text-muted-foreground line-clamp-3 mb-4 px-2">
                            {author.description}
                          </p>
                        )}
                      </div>
                      
                      <div className="pt-4 border-t border-border/50 mt-auto w-full flex items-center justify-center text-sm font-semibold text-muted-foreground group-hover:text-primary transition-colors">
                        <span>Zobacz profil</span>
                        <span className="ml-2 group-hover:translate-x-1 transition-transform">&rarr;</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
