import { motion } from "framer-motion";
import { Instagram, Facebook, Youtube, Twitter } from "lucide-react";

export default function SocialWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="bg-card rounded-2xl border border-border shadow-sm p-4 flex flex-col items-center justify-center text-center"
    >
      <h3 className="font-bold text-sm mb-3 text-foreground">Znajdziesz nas na...</h3>
      <div className="flex items-center gap-3">
        <a href="#" className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors shadow-sm">
          <Facebook className="w-5 h-5" />
        </a>
        <a href="#" className="w-10 h-10 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-colors shadow-sm">
          <Instagram className="w-5 h-5" />
        </a>
        <a href="#" className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors shadow-sm">
          <Youtube className="w-5 h-5" />
        </a>
        <a href="#" className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-800 hover:text-white transition-colors shadow-sm">
          <Twitter className="w-5 h-5" />
        </a>
      </div>
    </motion.div>
  );
}