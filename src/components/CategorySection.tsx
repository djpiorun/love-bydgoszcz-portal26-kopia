import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import ArticleCard from "./ArticleCard";
import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router";

interface CategorySectionProps {
  id: string;
  title: string;
  category: "miasto" | "rozrywka" | "kultura" | "biznes" | "gastronomia" | "bydgoszczanie";
  description: string;
  icon: React.ReactNode;
  accentColor: string;
  bgColor?: string;
}

export default function CategorySection({ id, title, category, description, icon, accentColor, bgColor }: CategorySectionProps) {
  const articles = useQuery(api.articles.list, { category, limit: 6 });
  const navigate = useNavigate();

  return (
    <section id={id} className={`py-16 scroll-mt-20 ${bgColor || ""}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-2xl ${accentColor} flex items-center justify-center shadow-sm`}>
              {icon}
            </div>
            <div>
              <h2 className="text-2xl font-black">{title}</h2>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          </div>
          <button 
            onClick={() => navigate(`/${category}`)}
            className="hidden sm:flex items-center gap-1.5 text-sm text-primary font-semibold hover:underline bg-primary/5 px-4 py-2 rounded-xl hover:bg-primary/10 transition-colors"
          >
            Więcej <ChevronRight className="w-4 h-4" />
          </button>
        </motion.div>

        {!articles ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="h-[28rem] rounded-2xl bg-muted animate-pulse" />
            <div className="grid content-start grid-cols-1 gap-5 sm:grid-cols-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-56 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          </div>
        ) : articles.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            <p>Brak artykułów w tej kategorii.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_0.85fr]">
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
                  <ArticleCard article={articles[1]} featured index={1} large />
                </motion.div>
              )}

              {articles[2] && (
                <motion.div
                  key={`${articles[2]._id}-stacked`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className="hidden 2xl:block"
                >
                  <ArticleCard article={articles[2]} featured index={2} large />
                </motion.div>
              )}
            </div>

            <div className="grid content-start grid-cols-1 gap-5 sm:grid-cols-2">
              {articles.slice(2).map((article, i) => (
                <motion.div
                  key={article._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  className={i === 0 ? "2xl:hidden" : undefined}
                >
                  <ArticleCard article={article} featured index={i + 2} />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
