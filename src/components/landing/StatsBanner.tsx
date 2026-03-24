import { motion } from "framer-motion";
import { Users, Calendar, Sparkles, Clock } from "lucide-react";

export default function StatsBanner() {
  const stats = [
    { icon: Users, value: "120 000+", label: "Czytelników miesięcznie" },
    { icon: Calendar, value: "500+", label: "Wydarzeń każdego miesiąca" },
    { icon: Sparkles, value: "5", label: "Kategorii tematycznych" },
    { icon: Clock, value: "24/7", label: "Aktualizacje na bieżąco" },
  ];

  return (
    <section className="py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] bg-[linear-gradient(90deg,#c026d3,#d946ef,#ec4899)] px-4 py-4 shadow-[0_24px_50px_-30px_rgba(192,38,211,0.5)] dark:bg-[linear-gradient(90deg,#701a75,#86198f,#9d174d)] sm:px-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="text-center text-white"
            >
              <stat.icon className="mx-auto mb-2 h-5 w-5 text-white/75" />
              <p className="mb-1 text-2xl font-black">{stat.value}</p>
              <p className="text-xs font-medium text-white/78">{stat.label}</p>
            </motion.div>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}
