import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Search, User, ShieldCheck, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

export default function AuthorsListPage() {
  const authors = useQuery(api.users.getAuthors);
  const [searchQuery, setSearchQuery] = useState("");
  const isMobile = useIsMobile();

  const filteredAuthors = authors?.filter(author => {
    const searchLower = searchQuery.toLowerCase();
    return (
      author.name?.toLowerCase().includes(searchLower) ||
      author.subtitle?.toLowerCase().includes(searchLower)
    );
  });

  if (isMobile) {
    return (
      <div
        className="min-h-screen bg-background"
        style={{ paddingTop: "calc(4.5rem + env(safe-area-inset-top,0px))", paddingBottom: "calc(5.5rem + env(safe-area-inset-bottom,0px))" }}
      >
        {/* Header */}
        <div className="px-4 pt-3 pb-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h1 className="text-[26px] font-black tracking-tight text-foreground">
              Nasi <span className="text-primary">Autorzy</span>
            </h1>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Poznaj zespół redakcyjny Love Bydgoszcz
            </p>
          </motion.div>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.08 }}
            className="mt-3 flex items-center gap-2.5 rounded-[1.25rem] border border-border/50 bg-card px-3.5 shadow-sm"
          >
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="text"
              placeholder="Szukaj autora..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 flex-1 bg-transparent text-[13px] font-medium text-foreground outline-none placeholder:text-muted-foreground/55"
            />
          </motion.div>
        </div>

        {/* Authors list */}
        <div className="px-4 space-y-2.5">
          {!authors ? (
            // Skeleton
            [...Array(5)].map((_, i) => (
              <div key={i} className="h-[76px] rounded-[1.4rem] bg-muted animate-pulse" />
            ))
          ) : filteredAuthors?.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-foreground/40">
              <User className="h-10 w-10 mb-3 opacity-30" />
              <p className="font-bold text-[14px]">Brak wyników</p>
            </div>
          ) : (
            filteredAuthors?.map((author, i) => {
              const slug = author.slug || (author.name ? author.name.toLowerCase().replace(/\s+/g, '-') : "nieznany");
              return (
                <motion.div
                  key={author._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.04 }}
                >
                  <Link
                    to={`/autor/${slug}`}
                    className="flex items-center gap-3.5 rounded-[1.4rem] border border-border/30 bg-card px-4 py-3.5 shadow-sm active:scale-[0.985] transition-transform duration-150"
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <div className="h-12 w-12 overflow-hidden rounded-[0.9rem] border border-border/30 bg-muted shadow-sm">
                        {author.image ? (
                          <img src={author.image} alt={author.name ?? ""} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <User className="h-5 w-5 text-muted-foreground/50" />
                          </div>
                        )}
                      </div>
                      {author.isLoveBydgoszczTeam && (
                        <div className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-primary border border-background shadow-sm" style={{ width: "1.1rem", height: "1.1rem" }}>
                          <ShieldCheck className="h-2.5 w-2.5 text-white" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-bold text-foreground">{author.name}</p>
                      <p className="truncate text-[11px] font-medium text-muted-foreground mt-0.5">
                        {author.subtitle || "Autor"}
                      </p>
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-foreground/25" />
                  </Link>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // Desktop version
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <div className="relative pt-20">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-100 to-white dark:from-slate-900 dark:to-background z-0" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] z-0" />
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary opacity-20 blur-[100px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20"
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-4 tracking-tight text-foreground">
              Nasi <span className="text-primary">Autorzy</span>
            </h1>
            <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 text-muted-foreground">
              Poznaj zespół redakcyjny oraz twórców współpracujących z Love Bydgoszcz.
            </p>
            
            <div className="max-w-xl mx-auto relative group mt-8">
              <div className="relative flex items-center w-full">
                <div className="absolute left-6 flex items-center pointer-events-none">
                  <Search className="h-6 w-6 text-slate-400 group-focus-within:text-primary transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Szukaj autora..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-16 pr-8 py-4 rounded-full border-2 border-border bg-card focus:border-primary focus:ring-4 focus:ring-primary/20 outline-none transition-all text-lg shadow-lg placeholder:text-muted-foreground text-foreground"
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
          <div className="py-24 rounded-3xl text-center bg-card border border-border">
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
                <Link to={`/autor/${author.slug || (author.name ? author.name.toLowerCase().replace(/\s+/g, '-') : "nieznany")}`} className="block group h-full">
                  <div className="rounded-3xl bg-card border border-border overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                    <div className="px-6 pt-8 pb-6 flex-1 flex flex-col relative items-center text-center justify-start">
                      <div className="w-28 h-28 mb-6 rounded-full border-4 border-background bg-muted overflow-hidden flex items-center justify-center shadow-lg relative z-10 shrink-0">
                        {author.image ? (
                          <img src={author.image} alt={author.name ?? ""} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        ) : (
                          <User className="w-12 h-12 text-muted-foreground group-hover:scale-110 transition-transform duration-500" />
                        )}
                      </div>
                      
                      <div className="flex-1 w-full flex flex-col items-center justify-start">
                        <div className="flex flex-col items-center gap-2 mb-3">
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
                        
                        <p className="text-sm font-medium text-primary mb-3">{author.subtitle || "Autor"}</p>
                        
                        {author.description ? (
                          <p className="text-sm text-muted-foreground line-clamp-3 mb-4 px-2">{author.description}</p>
                        ) : (
                          <p className="text-sm text-muted-foreground/50 italic line-clamp-3 mb-4 px-2">Brak opisu profilu.</p>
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