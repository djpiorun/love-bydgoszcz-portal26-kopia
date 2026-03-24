import { motion } from "framer-motion";
import { Instagram, Facebook, Youtube, Twitter } from "lucide-react";

export default function SocialWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="flex w-full flex-col gap-4"
    >
      <a
        href="#"
        className="group flex w-full items-center justify-between rounded-full bg-[linear-gradient(90deg,#2f80ed_0%,#2d74e8_100%)] px-5 py-4 text-white shadow-[0_16px_36px_-24px_rgba(47,128,237,0.5)] transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_42px_-26px_rgba(47,128,237,0.58)] dark:bg-[linear-gradient(90deg,#215fbb_0%,#174ea6_100%)]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/18 text-white transition-transform group-hover:scale-105">
            <Facebook className="h-6 w-6" />
          </div>
          <span className="text-[1.05rem] font-black tracking-[-0.02em]">Facebook</span>
        </div>
        <span className="rounded-full bg-white/16 px-4 py-2 text-sm font-black shadow-inner shadow-white/10 backdrop-blur-sm">
          45.5k polubień
        </span>
      </a>

      <a
        href="#"
        className="group flex w-full items-center justify-between rounded-full bg-[linear-gradient(90deg,#8d44c9_0%,#ff2641_52%,#ff6a45_100%)] px-5 py-4 text-white shadow-[0_16px_38px_-24px_rgba(255,75,82,0.42)] transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_44px_-26px_rgba(255,75,82,0.5)] dark:bg-[linear-gradient(90deg,#7135a4_0%,#cb1f39_52%,#dd5636_100%)]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/18 text-white transition-transform group-hover:scale-105">
            <Instagram className="h-6 w-6" />
          </div>
          <span className="text-[1.05rem] font-black tracking-[-0.02em]">Instagram</span>
        </div>
        <span className="rounded-full bg-white/16 px-4 py-2 text-sm font-black shadow-inner shadow-white/10 backdrop-blur-sm">
          7.5k obserwujących
        </span>
      </a>

      <div className="mt-1 flex items-center justify-center gap-4">
        <a
          href="#"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ff170d] text-white shadow-[0_18px_30px_-18px_rgba(255,23,13,0.6)] transition-transform hover:-translate-y-1 dark:bg-[#c5110a]"
        >
          <Youtube className="h-6 w-6" />
        </a>
        <a
          href="#"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-[0_18px_30px_-18px_rgba(15,23,42,0.45)] transition-transform hover:-translate-y-1 dark:bg-slate-900"
        >
          <Twitter className="h-6 w-6" />
        </a>
      </div>
    </motion.div>
  );
}
