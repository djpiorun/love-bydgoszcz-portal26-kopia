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
      className="rounded-[1.75rem] border border-slate-200 bg-white p-4 text-center shadow-[0_18px_36px_-28px_rgba(15,23,42,0.22)] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]"
    >
      <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Mail className="w-5 h-5" />
      </div>
      <h3 className="mb-1 text-sm font-bold text-foreground">Bądź na bieżąco z nami</h3>
      <p className="mb-4 text-xs text-muted-foreground">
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
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-white/10 dark:bg-white/6"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-3 py-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors flex items-center justify-center shrink-0"
          >
            {loading ? "..." : <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
      )}
    </motion.div>
  );
}
