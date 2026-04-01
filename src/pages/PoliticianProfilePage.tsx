import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useParams, Link } from "react-router";
import { motion } from "framer-motion";
import { Building2, Globe, Facebook, Twitter, ChevronLeft, FileText, Scale } from "lucide-react";
import { getArticleHref } from "@/lib/articleRouting";

export default function PoliticianProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const politician = useQuery(api.politicians.get, slug ? { slug } : "skip");
  const articles = useQuery(api.articles.list, { category: "polityka", limit: 50 });

  // Filter articles that mention this politician
  const relatedArticles = articles?.filter(a => {
    const politics = (a as any).politics;
    if (!politics) return false;
    const id = politician?._id;
    // Check mainPoliticianId
    if (id && politics.mainPoliticianId === id) return true;
    // Check politicianIds array
    if (id && politics.politicianIds?.includes(id)) return true;
    // Check nested politicians array (by id or slug)
    if (politics.politicians?.some((p: any) => p.id === id || p.slug === slug)) return true;
    // Fallback: name match
    if (politician?.fullName && politics.politicians?.some((p: any) => p.name === politician.fullName)) return true;
    return false;
  }).slice(0, 6);

  if (politician === undefined) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  if (politician === null) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-2xl px-4 py-32 text-center">
          <Scale className="mx-auto mb-4 h-16 w-16 text-muted-foreground/40" />
          <h1 className="mb-2 text-2xl font-black text-foreground">Polityk nie znaleziony</h1>
          <Link to="/polityka" className="text-primary hover:underline">Wróć do polityki</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 pt-24 pb-16">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:4rem_4rem]" />
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link to="/polityka" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-white/60 hover:text-white transition-colors">
            <ChevronLeft className="h-4 w-4" />
            Polityka
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-6 text-center md:flex-row md:text-left"
          >
            {/* Photo */}
            <div className="shrink-0">
              {politician.photo ? (
                <img
                  src={politician.photo}
                  alt={politician.fullName}
                  className="h-32 w-32 rounded-full object-cover border-4 border-white/20 shadow-2xl"
                />
              ) : (
                <div className="flex h-32 w-32 items-center justify-center rounded-full bg-slate-600 border-4 border-white/20 text-4xl font-black text-white shadow-2xl">
                  {politician.fullName[0]}
                </div>
              )}
            </div>
            {/* Info */}
            <div className="flex-1">
              <h1 className="mb-2 text-4xl font-black text-white md:text-5xl">{politician.fullName}</h1>
              {politician.position && (
                <p className="mb-3 text-lg font-semibold text-white/70">{politician.position}</p>
              )}
              {politician.party && (
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/20 px-4 py-2">
                  <Building2 className="h-4 w-4 text-white/70" />
                  <span className="text-sm font-bold text-white/80">{politician.party}</span>
                </div>
              )}
              {/* Social links */}
              <div className="flex justify-center gap-3 md:justify-start">
                {politician.facebookUrl && (
                  <a href={politician.facebookUrl} target="_blank" rel="noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 border border-white/20 text-white/70 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all">
                    <Facebook className="h-4 w-4" />
                  </a>
                )}
                {politician.twitterUrl && (
                  <a href={politician.twitterUrl} target="_blank" rel="noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 border border-white/20 text-white/70 hover:bg-slate-900 hover:text-white transition-all">
                    <Twitter className="h-4 w-4" />
                  </a>
                )}
                {politician.websiteUrl && (
                  <a href={politician.websiteUrl} target="_blank" rel="noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 border border-white/20 text-white/70 hover:bg-primary hover:text-primary-foreground transition-all">
                    <Globe className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {politician.bio && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12 rounded-3xl border border-border/50 bg-card p-8"
          >
            <h2 className="mb-4 text-xl font-black text-foreground">Biogram</h2>
            <p className="text-base leading-relaxed text-foreground/80">{politician.bio}</p>
          </motion.div>
        )}

        {/* Related articles */}
        {relatedArticles && relatedArticles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-700 shadow-lg">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <h2 className="text-2xl font-black text-foreground">Powiązane artykuły</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedArticles.map((article, i) => (
                <motion.a
                  key={article._id}
                  href={getArticleHref(article)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.06 }}
                  className="group flex gap-4 rounded-2xl border border-border/50 bg-card p-4 hover:border-primary/40 hover:shadow-md transition-all"
                >
                  {article.imageUrl && (
                    <img src={article.imageUrl} alt={article.title} className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                  )}
                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-sm font-bold text-foreground group-hover:text-primary transition-colors">{article.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{new Date(article.publishedAt).toLocaleDateString("pl-PL")}</p>
                  </div>
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
}
