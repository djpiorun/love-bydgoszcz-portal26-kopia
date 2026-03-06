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
  const articles = useQuery(api.articles.list, { category, limit: 5 });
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`rounded-2xl bg-muted animate-pulse ${i === 0 ? "md:col-span-2 lg:col-span-2 lg:row-span-2 h-96" : "h-64"}`} />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>Brak artykułów w tej kategorii.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {articles.map((article, i) => (
              <motion.div
                key={article._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
                className={i === 0 ? "md:col-span-2 lg:col-span-2 lg:row-span-2" : ""}
              >
                <ArticleCard article={article} featured index={i} large={i === 0} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}