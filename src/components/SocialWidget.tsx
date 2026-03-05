import { motion } from "framer-motion";
import { Instagram, Facebook, Youtube, Twitter } from "lucide-react";

export default function SocialWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-3 w-full"
    >
      <a href="#" className="w-full flex items-center justify-between bg-blue-600 text-white p-4 rounded-2xl hover:bg-blue-700 transition-all hover:-translate-y-0.5 shadow-sm hover:shadow-md">
        <div className="flex items-center gap-3">
          <Facebook className="w-6 h-6" />
          <span className="font-bold text-sm">Facebook</span>
        </div>
        <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-lg">45 594 polubień</span>
      </a>
      
      <a href="#" className="w-full flex items-center justify-between bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white p-4 rounded-2xl hover:opacity-90 transition-all hover:-translate-y-0.5 shadow-sm hover:shadow-md">
        <div className="flex items-center gap-3">
          <Instagram className="w-6 h-6" />
          <span className="font-bold text-sm">Instagram</span>
        </div>
        <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-lg">7 504 obs.</span>
      </a>
      
      <div className="flex items-center justify-center gap-4 mt-2">
        <a href="#" className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center hover:scale-110 transition-transform shadow-sm hover:shadow-md">
          <Youtube className="w-5 h-5" />
        </a>
        <a href="#" className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center hover:scale-110 transition-transform shadow-sm hover:shadow-md">
          <Twitter className="w-5 h-5" />
        </a>
      </div>
    </motion.div>
  );
}