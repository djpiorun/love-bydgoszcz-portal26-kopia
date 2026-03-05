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
      <a href="#" className="w-full flex items-center justify-between bg-[#1877F2] text-white p-4 rounded-2xl hover:bg-[#1877F2]/90 transition-all hover:-translate-y-0.5 shadow-sm hover:shadow-md">
        <div className="flex items-center gap-3">
          <Facebook className="w-6 h-6" />
          <span className="font-bold text-sm">Facebook</span>
        </div>
        <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-lg">45 594 polubień</span>
      </a>
      
      <a href="#" className="w-full flex items-center justify-between bg-gradient-to-r from-[#FD1D1D] via-[#E1306C] to-[#C13584] text-white p-4 rounded-2xl hover:opacity-90 transition-all hover:-translate-y-0.5 shadow-sm hover:shadow-md">
        <div className="flex items-center gap-3">
          <Instagram className="w-6 h-6" />
          <span className="font-bold text-sm">Instagram</span>
        </div>
        <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-lg">7 504 obs.</span>
      </a>
      
      <div className="flex items-center justify-center gap-4 mt-2">
        <a href="#" className="w-12 h-12 rounded-full bg-[#FF0000] text-white flex items-center justify-center hover:scale-110 transition-transform shadow-sm hover:shadow-md">
          <Youtube className="w-5 h-5" />
        </a>
        <a href="#" className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center hover:scale-110 transition-transform shadow-sm hover:shadow-md">
          <Twitter className="w-5 h-5" />
        </a>
      </div>
    </motion.div>
  );
}