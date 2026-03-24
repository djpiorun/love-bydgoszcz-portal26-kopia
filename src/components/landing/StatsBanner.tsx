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
    <section className="relative py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(244,114,182,0.12),transparent_20%),radial-gradient(circle_at_82%_18%,rgba(14,165,233,0.12),transparent_18%),linear-gradient(180deg,rgba(255,255,255,0.44),rgba(255,255,255,0))] dark:bg-[radial-gradient(circle_at_18%_20%,rgba(244,114,182,0.10),transparent_20%),radial-gradient(circle_at_82%_18%,rgba(34,211,238,0.10),transparent_18%),linear-gradient(180deg,rgba(2,6,23,0.22),rgba(2,6,23,0))]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/65 bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(255,247,237,0.88)_38%,rgba(239,246,255,0.9)_100%)] p-5 shadow-[0_30px_80px_-50px_rgba(15,23,42,0.35)] backdrop-blur-xl dark:border-white/8 dark:bg-[linear-gradient(135deg,rgba(20,24,44,0.92),rgba(36,16,44,0.88)_38%,rgba(8,30,48,0.9)_100%)] dark:shadow-[0_35px_90px_-50px_rgba(34,211,238,0.24)] sm:p-6 lg:p-8">
          <div className="pointer-events-none absolute left-0 top-0 h-40 w-40 -translate-x-1/4 -translate-y-1/4 rounded-full bg-rose-200/40 blur-3xl dark:bg-fuchsia-500/12" />
          <div className="pointer-events-none absolute right-0 bottom-0 h-44 w-44 translate-x-1/4 translate-y-1/4 rounded-full bg-sky-200/40 blur-3xl dark:bg-cyan-400/12" />
          <div className="relative grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="rounded-[1.75rem] border border-white/70 bg-white/72 p-4 text-center shadow-[0_22px_40px_-32px_rgba(15,23,42,0.35)] backdrop-blur-md dark:border-white/10 dark:bg-white/6"
            >
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(244,114,182,0.14),rgba(14,165,233,0.14))] text-rose-500 dark:bg-[linear-gradient(135deg,rgba(244,114,182,0.18),rgba(34,211,238,0.18))] dark:text-cyan-200">
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="mb-1 text-2xl font-black text-slate-900 dark:text-white">{stat.value}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-300">{stat.label}</p>
            </motion.div>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}
