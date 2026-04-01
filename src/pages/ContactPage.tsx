import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Clock, Send, Facebook, Instagram, Youtube, Target, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: "easeOut" as const },
});

export default function ContactPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Wypełnij wszystkie wymagane pola");
      return;
    }
    setSending(true);
    await new Promise(r => setTimeout(r, 1200));
    setSending(false);
    toast.success("Wiadomość wysłana! Odpiszemy wkrótce.");
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-16">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(244,63,94,0.07),transparent_40%),radial-gradient(circle_at_80%_70%,rgba(14,165,233,0.06),transparent_40%)]" />
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.div {...fadeUp(0)}>
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-rose-600 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-400 mb-5">
              <Mail className="h-3.5 w-3.5" />
              Kontakt z redakcją
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-foreground mb-4 leading-tight">
              Napisz do nas
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Masz pytanie, propozycję artykułu lub chcesz nawiązać współpracę?<br className="hidden sm:block" /> Jesteśmy tu dla Ciebie.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main content */}
      <section className="pb-16 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">

            {/* Sidebar */}
            <motion.div className="lg:col-span-2 space-y-4" {...fadeUp(0.1)}>

              {/* Contact info */}
              <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
                <h2 className="text-base font-black text-foreground mb-5">Dane kontaktowe</h2>
                <div className="space-y-4">
                  {[
                    { icon: Mail,   label: "E-mail",          content: <a href="mailto:redakcja@lovebydgoszcz.pl" className="text-sm font-semibold text-foreground hover:text-primary transition-colors">redakcja@lovebydgoszcz.pl</a> },
                    { icon: Phone,  label: "Telefon",         content: <a href="tel:+48523353000" className="text-sm font-semibold text-foreground hover:text-primary transition-colors">+48 52 335 30 00</a> },
                    { icon: MapPin, label: "Adres",           content: <><p className="text-sm font-semibold text-foreground">Bydgoszcz, Polska</p><p className="text-xs text-muted-foreground">Kujawsko-Pomorskie</p></> },
                    { icon: Clock,  label: "Godziny pracy",   content: <><p className="text-sm font-semibold text-foreground">Pon–Pt: 8:00–18:00</p><p className="text-xs text-muted-foreground">Sob: 9:00–14:00</p></> },
                  ].map(({ icon: Icon, label, content }) => (
                    <div key={label} className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-0.5">{label}</p>
                        {content}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Social */}
              <div className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
                <h3 className="text-sm font-black text-foreground mb-3">Social media</h3>
                <div className="flex gap-2.5">
                  {[
                    { href: "https://facebook.com/lovebydgoszcz", icon: Facebook, hoverClass: "hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white" },
                    { href: "https://instagram.com/lovebydgoszcz", icon: Instagram, hoverClass: "hover:border-[#E4405F] hover:bg-[#E4405F] hover:text-white" },
                    { href: "#", icon: Youtube, hoverClass: "hover:border-[#FF0000] hover:bg-[#FF0000] hover:text-white" },
                  ].map(({ href, icon: Icon, hoverClass }) => (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all duration-200 ${hoverClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Nasze Działania CTA */}
              <motion.button
                onClick={() => navigate("/nasze-dzialania")}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full rounded-3xl border border-emerald-200 bg-emerald-50 p-5 text-left transition-all hover:border-emerald-300 hover:shadow-md dark:border-emerald-900/40 dark:bg-emerald-950/20 group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                      <Target className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-black text-emerald-800 dark:text-emerald-300">Nasze Działania</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
                  Poznaj nasze inicjatywy i projekty dla Bydgoszczy. Dołącz do społeczności!
                </p>
              </motion.button>
            </motion.div>

            {/* Form */}
            <motion.div className="lg:col-span-3" {...fadeUp(0.15)}>
              <div className="rounded-3xl border border-border/60 bg-card p-6 sm:p-8 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-base font-black text-foreground">Wyślij wiadomość</h2>
                  <p className="text-xs text-muted-foreground mt-1">Formularz demonstracyjny — odpowiadamy w ciągu 24h w dni robocze.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1.5">
                        Imię i nazwisko <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        placeholder="Jan Kowalski"
                        className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1.5">
                        Adres e-mail <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                        placeholder="jan@example.com"
                        className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1.5">
                      Temat
                    </label>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                      placeholder="Temat wiadomości"
                      className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1.5">
                      Wiadomość <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      value={form.message}
                      onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                      placeholder="Napisz swoją wiadomość..."
                      rows={6}
                      className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
                    />
                  </div>

                  <motion.button
                    type="submit"
                    disabled={sending}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {sending ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                        Wysyłanie...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Wyślij wiadomość
                      </>
                    )}
                  </motion.button>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}