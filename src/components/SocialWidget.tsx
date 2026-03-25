import { motion } from "framer-motion";
import { Instagram, Facebook, Youtube, Twitter } from "lucide-react";

export default function SocialWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="flex w-full flex-col gap-2.5"
    >
      <a
        href="#"
        className="group flex h-7 w-full items-center justify-between rounded-full bg-[linear-gradient(90deg,#3783f6_0%,#3a7df0_100%)] px-3 text-white shadow-[0_12px_26px_-20px_rgba(47,128,237,0.52)] transition-all hover:-translate-y-0.5 dark:bg-[linear-gradient(90deg,#215fbb_0%,#174ea6_100%)]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white/18 text-white transition-transform group-hover:scale-105">
            <Facebook className="h-3 w-3" />
          </div>
          <span className="text-[10px] font-black">Facebook</span>
        </div>
        <span className="rounded-full bg-white/18 px-2.5 py-0.5 text-[9px] font-black">
          45.5k polubień
        </span>
      </a>

      <a
        href="#"
        className="group flex h-7 w-full items-center justify-between rounded-full bg-[linear-gradient(90deg,#a35ce5_0%,#ff3153_52%,#ff7248_100%)] px-3 text-white shadow-[0_12px_26px_-20px_rgba(255,75,82,0.44)] transition-all hover:-translate-y-0.5 dark:bg-[linear-gradient(90deg,#7135a4_0%,#cb1f39_52%,#dd5636_100%)]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white/18 text-white transition-transform group-hover:scale-105">
            <Instagram className="h-3 w-3" />
          </div>
          <span className="text-[10px] font-black">Instagram</span>
        </div>
        <span className="rounded-full bg-white/18 px-2.5 py-0.5 text-[9px] font-black">
          7.5k obserwujących
        </span>
      </a>

      <div className="mt-1 flex items-center justify-center gap-2.5">
        <a
          href="#"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ff170d] text-white shadow-[0_12px_22px_-16px_rgba(255,23,13,0.6)] transition-transform hover:-translate-y-1 dark:bg-[#c5110a]"
        >
          <Youtube className="h-3.5 w-3.5" />
        </a>
        <a
          href="#"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white shadow-[0_12px_22px_-16px_rgba(15,23,42,0.45)] transition-transform hover:-translate-y-1 dark:bg-slate-900"
        >
          <Twitter className="h-3.5 w-3.5" />
        </a>
      </div>
    </motion.div>
  );
}
