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
    <section className="py-6 bg-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="text-center text-white"
            >
              <stat.icon className="w-5 h-5 mx-auto mb-2 text-white/70" />
              <p className="text-2xl font-black mb-1">{stat.value}</p>
              <p className="text-xs text-white/70">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
