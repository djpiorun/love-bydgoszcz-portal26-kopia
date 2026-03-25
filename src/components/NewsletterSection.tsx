import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Mail, CheckCircle, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const subscribe = useMutation(api.newsletter.subscribe);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const result = await subscribe({ email });
      if (result.success) {
        setSubscribed(true);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("Wystąpił błąd. Spróbuj ponownie.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="rounded-[1.35rem] border border-[#f0d9eb] bg-[linear-gradient(180deg,#fff6fb,#fff0f8)] p-5 text-center shadow-[0_16px_36px_-28px_rgba(217,70,239,0.24)] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]"
    >
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#ffe0f5] text-[#d946ef] shadow-inner">
        <Mail className="h-4.5 w-4.5" />
      </div>
      <h3 className="mb-1 text-[1.05rem] font-black tracking-[-0.03em] text-slate-900 dark:text-white">Bądź na bieżąco z nami</h3>
      <p className="mb-4 text-[11px] text-slate-500 dark:text-slate-300">
        Podaj swój mail, a będziesz na bieżąco z aktualnościami.
      </p>

      {subscribed ? (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-green-50 py-2 text-xs font-bold text-green-600 dark:bg-green-500/10 dark:text-green-300">
          <CheckCircle className="w-4 h-4" />
          Zapisano pomyślnie!
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="email"
            placeholder="Twój adres email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-w-0 flex-1 rounded-full border border-[#e3e7ef] bg-white px-4 py-2.5 text-[11px] text-slate-700 shadow-inner focus:outline-none focus:ring-2 focus:ring-fuchsia-300/40 dark:border-white/10 dark:bg-white/6"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c43cb6] text-white shadow-[0_14px_24px_-16px_rgba(196,60,182,0.52)] transition-colors hover:bg-[#b532a8]"
          >
            {loading ? "..." : <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
      )}
    </motion.div>
  );
}
