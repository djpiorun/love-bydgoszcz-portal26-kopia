import { motion } from "framer-motion";
import { Instagram, Facebook, Youtube, Twitter } from "lucide-react";

export default function SocialWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-2.5 w-full"
    >
      <a href="#" className="w-full flex items-center justify-between bg-[#1877F2] text-white p-3 rounded-2xl hover:bg-[#1864D9] transition-all hover:-translate-y-0.5 shadow-sm hover:shadow-md group">
        <div className="flex items-center gap-2.5">
          <div className="bg-white/20 p-1.5 rounded-xl group-hover:scale-110 transition-transform">
            <Facebook className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm">Facebook</span>
        </div>
        <span className="text-[11px] font-bold bg-white/20 px-2 py-1 rounded-lg">45.5k obs.</span>
      </a>
      
      <a href="#" className="w-full flex items-center justify-between bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F56040] text-white p-3 rounded-2xl hover:opacity-90 transition-all hover:-translate-y-0.5 shadow-sm hover:shadow-md group">
        <div className="flex items-center gap-2.5">
          <div className="bg-white/20 p-1.5 rounded-xl group-hover:scale-110 transition-transform">
            <Instagram className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm">Instagram</span>
        </div>
        <span className="text-[11px] font-bold bg-white/20 px-2 py-1 rounded-lg">7.5k obs.</span>
      </a>
      
      <div className="flex items-center justify-center gap-3 mt-1">
        <a href="#" className="w-10 h-10 rounded-2xl bg-[#FF0000] text-white flex items-center justify-center hover:-translate-y-1 transition-transform shadow-sm hover:shadow-md">
          <Youtube className="w-4 h-4" />
        </a>
        <a href="#" className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center hover:-translate-y-1 transition-transform shadow-sm hover:shadow-md">
          <Twitter className="w-4 h-4" />
        </a>
      </div>
    </motion.div>
  );
}