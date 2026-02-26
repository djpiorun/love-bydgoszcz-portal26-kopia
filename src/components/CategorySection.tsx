import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import ArticleCard from "./ArticleCard";
import { ChevronRight } from "lucide-react";

interface CategorySectionProps {
  id: string;
  title: string;
  category: "miasto" | "rozrywka" | "kultura" | "biznes" | "gastronomia";
  description: string;
  icon: React.ReactNode;
  accentColor: string;
}

export default function CategorySection({ id, title, category, description, icon, accentColor }: CategorySectionProps) {
  const articles = useQuery(api.articles.list, { category, limit: 5 });

  return (
    <section id={id} className="py-16 scroll-mt-20 even:bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${accentColor} flex items-center justify-center`}>
              {icon}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{title}</h2>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          </div>
          <button className="hidden sm:flex items-center gap-1 text-sm text-primary font-medium hover:underline">
            Więcej <ChevronRight className="w-4 h-4" />
          </button>
        </motion.div>

        {!articles ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`h-64 rounded-2xl bg-muted animate-pulse ${i === 0 ? "md:col-span-2 lg:col-span-2 lg:row-span-2 h-full" : ""}`} />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>Brak artykułów w tej kategorii.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {articles.map((article, i) => (
              <div key={article._id} className={i === 0 ? "md:col-span-2 lg:col-span-2 lg:row-span-2" : ""}>
                <ArticleCard article={article} featured index={i} large={i === 0} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
