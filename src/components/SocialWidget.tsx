import { motion } from "framer-motion";
import { Instagram, Facebook, Youtube, Twitter } from "lucide-react";

export default function SocialWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="flex w-full flex-col gap-2"
    >
      <a href="#" className="group flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white p-2.5 px-3 shadow-[0_16px_34px_-28px_rgba(15,23,42,0.24)] transition-all hover:-translate-y-0.5 dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]">
        <div className="flex items-center gap-2">
          <div className="rounded-xl bg-[#1877F2] p-1.5 text-white group-hover:scale-105 transition-transform">
            <Facebook className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-slate-800 dark:text-white">Facebook</span>
        </div>
        <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-white/8 dark:text-slate-300">45.5k polubień</span>
      </a>
      
      <a href="#" className="group flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white p-2.5 px-3 shadow-[0_16px_34px_-28px_rgba(15,23,42,0.24)] transition-all hover:-translate-y-0.5 dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]">
        <div className="flex items-center gap-2">
          <div className="rounded-xl bg-[linear-gradient(135deg,#833AB4,#FD1D1D,#F56040)] p-1.5 text-white group-hover:scale-105 transition-transform">
            <Instagram className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-slate-800 dark:text-white">Instagram</span>
        </div>
        <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-white/8 dark:text-slate-300">7.5k obserwujących</span>
      </a>
      
      <div className="flex items-center justify-center gap-2 mt-1">
        <a href="#" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#FF0000] shadow-sm transition-transform hover:-translate-y-1 dark:border-white/8 dark:bg-white/6">
          <Youtube className="w-3.5 h-3.5" />
        </a>
        <a href="#" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-black shadow-sm transition-transform hover:-translate-y-1 dark:border-white/8 dark:bg-white/6 dark:text-white">
          <Twitter className="w-3.5 h-3.5" />
        </a>
      </div>
    </motion.div>
  );
}
