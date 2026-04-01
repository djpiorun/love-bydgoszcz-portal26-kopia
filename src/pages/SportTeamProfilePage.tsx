import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useParams, Link, useNavigate } from "react-router";
import { motion } from "framer-motion";
import { Trophy, Globe, ChevronLeft, FileText, Users, MapPin, Calendar, Zap } from "lucide-react";
import { getArticleHref } from "@/lib/articleRouting";
import { useResolvedArticles } from "@/hooks/use-resolved-articles";

const SPORT_TYPE_LABELS: Record<string, string> = {
  pilka_nozna: "Piłka nożna",
  zuzel: "Żużel",
  siatkowka: "Siatkówka",
  inne: "Inne",
};

const SPORT_TYPE_EMOJI: Record<string, string> = {
  pilka_nozna: "⚽",
  zuzel: "🏍️",
  siatkowka: "🏐",
  inne: "🏆",
};

export default function SportTeamProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const nav = useNavigate();
  const team = useQuery(api.sportTeams.get, slug ? { slug } : "skip");
  const allArticles = useQuery(api.articles.list, { category: "sport", limit: 100 });
  const resolvedArticles = useResolvedArticles(allArticles);

  // Filter articles related to this team
  const relatedArticles = resolvedArticles?.filter(a => {
    const sport = (a as any).sport;
    if (!sport) return false;
    const teamId = team?._id;
    const teamSlug = slug;
    // Check teamIds array
    if (sport.teamIds?.includes(teamId) || sport.teamIds?.includes(teamSlug)) return true;
    // Check homeTeam / awayTeam
    if (sport.homeTeam?.id === teamId || sport.homeTeam?.id === teamSlug) return true;
    if (sport.awayTeam?.id === teamId || sport.awayTeam?.id === teamSlug) return true;
    // Check name match as fallback
    if (team?.name && (sport.homeTeam?.name === team.name || sport.awayTeam?.name === team.name)) return true;
    return false;
  }).slice(0, 8) || [];

  if (team === undefined) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  if (team === null) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-2xl px-4 py-32 text-center">
          <Trophy className="mx-auto mb-4 h-16 w-16 text-muted-foreground/40" />
          <h1 className="mb-2 text-2xl font-black text-foreground">Drużyna nie znaleziona</h1>
          <Link to="/sport" className="text-primary hover:underline">Wróć do sportu</Link>
        </div>
      </div>
    );
  }

  const sportEmoji = SPORT_TYPE_EMOJI[team.sportType] || "🏆";
  const sportLabel = SPORT_TYPE_LABELS[team.sportType] || team.sportType;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 dark:from-[#0a0f1e] dark:via-[#0d1530] dark:to-[#0a0f1e] pt-24 pb-16">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:3rem_3rem]" />
        <div className="absolute right-0 top-0 h-[500px] w-[500px] -translate-y-1/3 translate-x-1/3 rounded-full bg-white/10 blur-[120px]" />

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link to="/sport" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-white/60 hover:text-white transition-colors">
            <ChevronLeft className="h-4 w-4" />
            Sport
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-6 text-center md:flex-row md:text-left"
          >
            {/* Logo */}
            <div className="shrink-0">
              {team.logo ? (
                <div className="flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-white/20 bg-white/10 backdrop-blur-sm shadow-2xl p-3">
                  <img src={team.logo} alt={team.name} className="h-full w-full object-contain" />
                </div>
              ) : (
                <div
                  className="flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-white/20 shadow-2xl text-3xl font-black text-white"
                  style={{ backgroundColor: team.primaryColor || "rgba(255,255,255,0.15)" }}
                >
                  {(team.shortName || team.name).slice(0, 3)}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="mb-2 flex items-center justify-center gap-2 md:justify-start">
                <span className="text-2xl">{sportEmoji}</span>
                <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-black uppercase tracking-wider text-white/80">
                  {sportLabel}
                </span>
              </div>
              <h1 className="mb-2 text-4xl font-black text-white md:text-5xl">{team.name}</h1>
              {team.shortName && (
                <p className="mb-3 text-lg font-bold text-white/60">{team.shortName}</p>
              )}
              <div className="flex flex-wrap justify-center gap-3 md:justify-start">
                {team.league && (
                  <div className="flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-1.5">
                    <Trophy className="h-3.5 w-3.5 text-white/70" />
                    <span className="text-xs font-bold text-white/80">{team.league}</span>
                  </div>
                )}
                {team.city && (
                  <div className="flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-1.5">
                    <MapPin className="h-3.5 w-3.5 text-white/70" />
                    <span className="text-xs font-bold text-white/80">{team.city}</span>
                  </div>
                )}
                {team.stadium && (
                  <div className="flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-1.5">
                    <Zap className="h-3.5 w-3.5 text-white/70" />
                    <span className="text-xs font-bold text-white/80">{team.stadium}</span>
                  </div>
                )}
                {team.website && (
                  <a href={team.website} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-1.5 hover:bg-white/25 transition-colors">
                    <Globe className="h-3.5 w-3.5 text-white/70" />
                    <span className="text-xs font-bold text-white/80">Strona www</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Team details card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[
            { label: "Dyscyplina", value: `${sportEmoji} ${sportLabel}`, show: true },
            { label: "Liga / Rozgrywki", value: team.league, show: !!team.league },
            { label: "Miasto", value: team.city, show: !!team.city },
            { label: "Stadion", value: team.stadium, show: !!team.stadium },
            { label: "Rok założenia", value: team.founded, show: !!team.founded },
          ].filter(d => d.show).map((detail, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="rounded-2xl border border-border/50 bg-card p-5"
            >
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">{detail.label}</p>
              <p className="text-base font-black text-foreground">{detail.value}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Related articles */}
        {relatedArticles.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-foreground">Artykuły o drużynie</h2>
                <p className="text-xs text-muted-foreground">{relatedArticles.length} materiałów</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedArticles.map((article, i) => (
                <motion.div
                  key={article._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.06 }}
                  onClick={() => nav(getArticleHref(article))}
                  className="group flex cursor-pointer gap-4 rounded-2xl border border-border/50 bg-card p-4 hover:border-blue-400/40 hover:shadow-md transition-all"
                >
                  {article.imageUrl ? (
                    <img src={article.imageUrl} alt={article.title} className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/30">
                      <span className="text-2xl">{sportEmoji}</span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-sm font-bold text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{article.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{new Date(article.publishedAt).toLocaleDateString("pl-PL")}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="rounded-3xl border border-dashed border-border/60 bg-muted/30 py-16 text-center"
          >
            <span className="mb-3 block text-4xl">{sportEmoji}</span>
            <p className="text-sm font-bold text-muted-foreground">Brak artykułów powiązanych z tą drużyną</p>
            <Link to="/sport" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline">
              <ChevronLeft className="h-3 w-3" />
              Wróć do sportu
            </Link>
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
}
