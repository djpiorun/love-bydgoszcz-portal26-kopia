import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import ArticleCard from "./ArticleCard";
import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";

interface CategorySectionProps {
  id: string;
  title: string;
  category: "miasto" | "rozrywka" | "kultura" | "biznes" | "gastronomia" | "bydgoszczanie";
  description: string;
  icon: React.ReactNode;
  accentColor: string;
  bgColor?: string;
  className?: string;
}

const categoryShells: Record<CategorySectionProps["category"], string> = {
  miasto: "bg-[linear-gradient(135deg,rgba(239,246,255,0.92),rgba(255,255,255,0.84)_42%,rgba(240,249,255,0.9))]",
  rozrywka: "bg-[linear-gradient(135deg,rgba(250,245,255,0.92),rgba(255,255,255,0.84)_42%,rgba(253,242,248,0.88))]",
  kultura: "bg-[linear-gradient(135deg,rgba(255,251,235,0.94),rgba(255,255,255,0.86)_42%,rgba(255,247,237,0.9))]",
  biznes: "bg-[linear-gradient(135deg,rgba(236,253,245,0.94),rgba(255,255,255,0.86)_42%,rgba(240,253,250,0.88))]",
  gastronomia: "bg-[linear-gradient(135deg,rgba(255,247,237,0.94),rgba(255,255,255,0.86)_42%,rgba(255,251,235,0.9))]",
  bydgoszczanie: "bg-[linear-gradient(135deg,rgba(255,241,242,0.94),rgba(255,255,255,0.86)_42%,rgba(253,242,248,0.9))]",
};

const categoryOrbs: Record<CategorySectionProps["category"], { top: string; bottom: string; line: string }> = {
  miasto: {
    top: "bg-sky-200/60",
    bottom: "bg-blue-200/40",
    line: "from-sky-300/80 via-blue-200/30 to-transparent",
  },
  rozrywka: {
    top: "bg-fuchsia-200/55",
    bottom: "bg-violet-200/35",
    line: "from-fuchsia-300/80 via-violet-200/30 to-transparent",
  },
  kultura: {
    top: "bg-amber-200/60",
    bottom: "bg-orange-200/35",
    line: "from-amber-300/80 via-orange-200/30 to-transparent",
  },
  biznes: {
    top: "bg-emerald-200/60",
    bottom: "bg-teal-200/35",
    line: "from-emerald-300/80 via-teal-200/30 to-transparent",
  },
  gastronomia: {
    top: "bg-orange-200/60",
    bottom: "bg-amber-200/35",
    line: "from-orange-300/80 via-amber-200/30 to-transparent",
  },
  bydgoszczanie: {
    top: "bg-rose-200/60",
    bottom: "bg-pink-200/35",
    line: "from-rose-300/80 via-pink-200/30 to-transparent",
  },
};

export default function CategorySection({ id, title, category, description, icon, accentColor, className = "" }: CategorySectionProps) {
  const articles = useQuery(api.articles.list, { category, limit: 7 });
  const navigate = useNavigate();
  const shellClass = categoryShells[category];
  const orbClass = categoryOrbs[category];
  const categoryHref = `/${category}`;

  return (
    <section id={id} className={`pt-6 pb-6 scroll-mt-20 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`relative overflow-hidden rounded-[2rem] border border-white/80 px-4 py-5 shadow-[0_20px_56px_rgba(15,23,42,0.07)] backdrop-blur-sm sm:px-6 sm:py-6 ${shellClass} dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-section)]`}>
          <div className={`pointer-events-none absolute right-0 top-0 h-36 w-36 translate-x-1/4 -translate-y-1/4 rounded-full blur-3xl ${orbClass.top}`} />
          <div className={`pointer-events-none absolute bottom-0 left-0 h-40 w-40 -translate-x-1/4 translate-y-1/4 rounded-full blur-3xl ${orbClass.bottom}`} />
          <div className={`pointer-events-none absolute left-6 right-6 top-0 h-px bg-gradient-to-r ${orbClass.line}`} />
          <div className={`pointer-events-none absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r ${orbClass.line} opacity-70`} />
          <div className="pointer-events-none absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />

          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-2xl ${accentColor} flex items-center justify-center shadow-sm ring-1 ring-white/80`}>
                  {icon}
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900">{title}</h2>
                  <p className="text-sm text-slate-600">{description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(categoryHref)}
                  className="group hidden h-11 rounded-2xl border-white/80 bg-white/80 px-5 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white sm:inline-flex dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface)] dark:text-[color:var(--text-secondary)] dark:hover:bg-[color:var(--bg-surface-elevated)]"
                >
                  Zobacz więcej
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(categoryHref)}
                  className="group inline-flex h-10 rounded-xl border-white/80 bg-white/80 px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-300 hover:bg-white sm:hidden dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface)] dark:text-[color:var(--text-secondary)] dark:hover:bg-[color:var(--bg-surface-elevated)]"
                >
                  Więcej
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Button>
              </div>
            </motion.div>

            {!articles ? (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr] xl:grid-cols-[1fr_1fr]">
                <div className="h-[28rem] rounded-2xl bg-white/60 animate-pulse dark:bg-[color:var(--bg-surface)]" />
                <div className="grid content-start grid-cols-1 gap-5 sm:grid-cols-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-56 rounded-2xl bg-white/60 animate-pulse dark:bg-[color:var(--bg-surface)]" />
                  ))}
                </div>
              </div>
            ) : articles.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <p>Brak artykułów w tej kategorii.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr] xl:grid-cols-[1fr_1fr]">
                <div className="grid content-start gap-5">
                  <motion.div
                    key={articles[0]?._id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                  >
                    {articles[0] && <ArticleCard article={articles[0]} featured index={0} large />}
                  </motion.div>

                  {articles[1] && (
                    <motion.div
                      key={articles[1]._id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.05 }}
                    >
                      <ArticleCard article={articles[1]} featured index={1} wide />
                    </motion.div>
                  )}

                  {articles[2] && (
                    <motion.div
                      key={articles[2]._id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.1 }}
                    >
                      <ArticleCard article={articles[2]} featured index={2} wideCompact />
                    </motion.div>
                  )}
                </div>

                <div className="grid content-start grid-cols-1 gap-5 sm:grid-cols-2">
                  {articles.slice(3).map((article, i) => (
                    <motion.div
                      key={article._id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: i * 0.06 }}
                    >
                      <ArticleCard article={article} featured index={i + 3} />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}