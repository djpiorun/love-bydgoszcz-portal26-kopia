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
      <div className="flex flex-col gap-2">
        <a href="#" className="w-full flex items-center gap-3 bg-[#1877F2] text-white p-3.5 rounded-2xl hover:bg-[#1877F2]/90 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-blue-500/20">
          <Facebook className="w-6 h-6" />
          <div className="flex flex-col text-left">
            <span className="text-sm font-bold leading-none mb-0.5">Facebook</span>
            <span className="text-[11px] text-white/80 font-medium">45 594 polubień</span>
          </div>
        </a>
        
        <a href="#" className="w-full flex items-center gap-3 bg-gradient-to-tr from-[#FD1D1D] via-[#E1306C] to-[#C13584] text-white p-3.5 rounded-2xl hover:opacity-90 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-pink-500/20">
          <Instagram className="w-6 h-6" />
          <div className="flex flex-col text-left">
            <span className="text-sm font-bold leading-none mb-0.5">Instagram</span>
            <span className="text-[11px] text-white/80 font-medium">7 504 obserwujących</span>
          </div>
        </a>
      </div>
      
      <div className="flex items-center justify-center gap-3 mt-1">
        <a href="#" className="w-12 h-12 rounded-full bg-[#FF0000] text-white flex items-center justify-center hover:bg-[#FF0000]/90 transition-all hover:scale-110 active:scale-95 shadow-md shadow-red-500/20">
          <Youtube className="w-5 h-5" />
        </a>
        <a href="#" className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center hover:bg-black/80 transition-all hover:scale-110 active:scale-95 shadow-md shadow-black/20">
          <Twitter className="w-5 h-5" />
        </a>
      </div>
    </motion.div>
  );
}