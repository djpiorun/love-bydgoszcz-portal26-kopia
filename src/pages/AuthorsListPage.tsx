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
      
      <div className="pt-32 pb-16 bg-muted/30 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-black mb-6 tracking-tight text-foreground">
            Nasi Autorzy
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Poznaj zespół redakcyjny oraz twórców współpracujących z Love Bydgoszcz.
          </p>
          
          <div className="max-w-md mx-auto relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Szukaj autora..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-full border border-border bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>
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
                <Link to={`/autor/${encodeURIComponent(author.name || "")}`} className="block group h-full">
                  <div className="bg-card rounded-3xl border border-border overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                    <div className="h-32 bg-muted relative overflow-hidden">
                      {author.coverImage ? (
                        <img src={author.coverImage} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
                      )}
                    </div>
                    <div className="px-6 pb-6 flex-1 flex flex-col relative">
                      <div className="w-20 h-20 rounded-full border-4 border-card bg-muted absolute -top-10 left-6 overflow-hidden flex items-center justify-center shadow-sm">
                        {author.image ? (
                          <img src={author.image} alt={author.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-8 h-8 text-muted-foreground" />
                        )}
                      </div>
                      
                      <div className="mt-12 flex-1">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                            {author.name}
                          </h3>
                          {author.isLoveBydgoszczTeam && (
                            <div className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0">
                              <ShieldCheck className="w-3 h-3" />
                              Zespół
                            </div>
                          )}
                        </div>
                        
                        {author.subtitle && (
                          <p className="text-sm font-medium text-primary mb-3">{author.subtitle}</p>
                        )}
                        
                        {author.status && (
                          <span className="inline-block px-2.5 py-1 bg-muted text-muted-foreground text-xs font-semibold rounded-lg mb-3">
                            {author.status}
                          </span>
                        )}
                        
                        {author.description && (
                          <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                            {author.description}
                          </p>
                        )}
                      </div>
                      
                      <div className="pt-4 border-t border-border mt-auto flex items-center justify-between text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
                        <span>Zobacz profil</span>
                        <span>&rarr;</span>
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
