import { motion } from "framer-motion";
import { Trophy, Calendar, MapPin, Users, TrendingUp, Award } from "lucide-react";

interface SportTeam {
  id: string;
  name: string;
  shortName?: string;
  logo?: string;
  color?: string;
  type: "home" | "away";
}

interface SportPlayer {
  id: string;
  name: string;
  number?: string;
  position?: string;
  rating?: number;
}

interface SportMatchStat {
  label: string;
  homeValue: string;
  awayValue: string;
}

interface ArticleSportProps {
  data: {
    enabled: boolean;
    sportType: "pilka_nozna" | "zuzel" | "siatkowka" | "inne";
    isMatchReport?: boolean;
    matchDate?: string;
    matchLocation?: string;
    league?: string;
    round?: string;
    homeTeam?: SportTeam;
    awayTeam?: SportTeam;
    homeScore?: string;
    awayScore?: string;
    matchStatus?: "zaplanowany" | "trwa" | "zakonczony" | "odwolany";
    homeLineup?: SportPlayer[];
    awayLineup?: SportPlayer[];
    matchStats?: SportMatchStat[];
    scorers?: string[];
    yellowCards?: string[];
    redCards?: string[];
    matchHighlights?: string[];
    leagueTableUrl?: string;
    styleVariant: "dynamic" | "modern" | "classic";
  };
}

export default function ArticleSport({ data }: ArticleSportProps) {
  if (!data.enabled || !data.isMatchReport) return null;

  const getSportIcon = () => {
    switch (data.sportType) {
      case "pilka_nozna": return "⚽";
      case "zuzel": return "🏍️";
      case "siatkowka": return "🏐";
      default: return "🏆";
    }
  };

  const getStatusColor = () => {
    switch (data.matchStatus) {
      case "trwa": return "bg-green-500";
      case "zakonczony": return "bg-slate-500";
      case "odwolany": return "bg-red-500";
      default: return "bg-blue-500";
    }
  };

  const getStatusLabel = () => {
    switch (data.matchStatus) {
      case "trwa": return "NA ŻYWO";
      case "zakonczony": return "KONIEC";
      case "odwolany": return "ODWOŁANY";
      default: return "ZAPOWIEDŹ";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="my-8 space-y-6"
    >
      {/* Scoreboard */}
      <div className="relative overflow-hidden rounded-3xl border border-border/50 bg-gradient-to-br from-slate-50 via-white to-slate-50/50 p-6 shadow-lg dark:from-slate-900 dark:via-slate-800 dark:to-slate-900/50 dark:border-border/30">
        {/* Background decoration */}
        <div className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-20">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />
        </div>

        <div className="relative z-10">
          {/* Match Info Header */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{getSportIcon()}</span>
              <div>
                {data.league && (
                  <p className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                    {data.league}
                  </p>
                )}
                {data.round && (
                  <p className="text-xs text-muted-foreground">{data.round}</p>
                )}
              </div>
            </div>
            <div className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider text-white ${getStatusColor()}`}>
              {getStatusLabel()}
            </div>
          </div>

          {/* Teams and Score */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6">
            {/* Home Team */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="flex flex-col items-center gap-3 text-center"
            >
              {data.homeTeam?.logo ? (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-3 shadow-md dark:bg-slate-800">
                  <img
                    src={data.homeTeam.logo}
                    alt={data.homeTeam.name}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-2xl text-3xl font-black text-white shadow-md"
                  style={{ backgroundColor: data.homeTeam?.color || "#3b82f6" }}
                >
                  {data.homeTeam?.shortName?.[0] || "H"}
                </div>
              )}
              <div>
                <h3 className="text-lg font-black text-foreground">
                  {data.homeTeam?.name || "Gospodarz"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {data.homeTeam?.shortName}
                </p>
              </div>
            </motion.div>

            {/* Score */}
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-3">
                <span className="text-5xl font-black text-foreground md:text-6xl">
                  {data.homeScore || "0"}
                </span>
                <span className="text-3xl font-black text-muted-foreground">
                  :
                </span>
                <span className="text-5xl font-black text-foreground md:text-6xl">
                  {data.awayScore || "0"}
                </span>
              </div>
            </div>

            {/* Away Team */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="flex flex-col items-center gap-3 text-center"
            >
              {data.awayTeam?.logo ? (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-3 shadow-md dark:bg-slate-800">
                  <img
                    src={data.awayTeam.logo}
                    alt={data.awayTeam.name}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-2xl text-3xl font-black text-white shadow-md"
                  style={{ backgroundColor: data.awayTeam?.color || "#ef4444" }}
                >
                  {data.awayTeam?.shortName?.[0] || "A"}
                </div>
              )}
              <div>
                <h3 className="text-lg font-black text-foreground">
                  {data.awayTeam?.name || "Gość"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {data.awayTeam?.shortName}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Match Details */}
          <div className="mt-6 flex flex-wrap justify-center gap-4 border-t border-border/50 pt-4 text-sm dark:border-border/30">
            {data.matchDate && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{new Date(data.matchDate).toLocaleDateString("pl-PL", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                })}</span>
              </div>
            )}
            {data.matchLocation && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{data.matchLocation}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Match Stats */}
      {data.matchStats && data.matchStats.length > 0 && (
        <div className="rounded-3xl border border-border/50 bg-card p-6 dark:border-border/30">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-black">
            <TrendingUp className="h-5 w-5 text-primary" />
            Statystyki meczu
          </h3>
          <div className="space-y-4">
            {data.matchStats.map((stat, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-foreground">{stat.homeValue}</span>
                  <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                    {stat.label}
                  </span>
                  <span className="font-bold text-foreground">{stat.awayValue}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${(parseFloat(stat.homeValue) / (parseFloat(stat.homeValue) + parseFloat(stat.awayValue))) * 100}%`
                      }}
                    />
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-red-500"
                      style={{
                        width: `${(parseFloat(stat.awayValue) / (parseFloat(stat.homeValue) + parseFloat(stat.awayValue))) * 100}%`
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lineups */}
      {(data.homeLineup || data.awayLineup) && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Home Lineup */}
          {data.homeLineup && data.homeLineup.length > 0 && (
            <div className="rounded-3xl border border-border/50 bg-card p-6 dark:border-border/30">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-black">
                <Users className="h-5 w-5" style={{ color: data.homeTeam?.color || "#3b82f6" }} />
                Skład {data.homeTeam?.shortName || "Gospodarzy"}
              </h3>
              <div className="space-y-2">
                {data.homeLineup.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center gap-3 rounded-xl bg-muted/50 p-3 transition-colors hover:bg-muted"
                  >
                    {player.number && (
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-sm font-black text-primary">
                        {player.number}
                      </span>
                    )}
                    <div className="flex-1">
                      <p className="font-bold text-foreground">{player.name}</p>
                      {player.position && (
                        <p className="text-xs text-muted-foreground">{player.position}</p>
                      )}
                    </div>
                    {player.rating && (
                      <div className="flex items-center gap-1">
                        <Award className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm font-bold text-foreground">{player.rating}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Away Lineup */}
          {data.awayLineup && data.awayLineup.length > 0 && (
            <div className="rounded-3xl border border-border/50 bg-card p-6 dark:border-border/30">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-black">
                <Users className="h-5 w-5" style={{ color: data.awayTeam?.color || "#ef4444" }} />
                Skład {data.awayTeam?.shortName || "Gości"}
              </h3>
              <div className="space-y-2">
                {data.awayLineup.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center gap-3 rounded-xl bg-muted/50 p-3 transition-colors hover:bg-muted"
                  >
                    {player.number && (
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/10 text-sm font-black text-red-600 dark:text-red-400">
                        {player.number}
                      </span>
                    )}
                    <div className="flex-1">
                      <p className="font-bold text-foreground">{player.name}</p>
                      {player.position && (
                        <p className="text-xs text-muted-foreground">{player.position}</p>
                      )}
                    </div>
                    {player.rating && (
                      <div className="flex items-center gap-1">
                        <Award className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm font-bold text-foreground">{player.rating}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Match Highlights */}
      {data.matchHighlights && data.matchHighlights.length > 0 && (
        <div className="rounded-3xl border border-border/50 bg-card p-6 dark:border-border/30">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-black">
            <Trophy className="h-5 w-5 text-primary" />
            Najważniejsze momenty
          </h3>
          <ul className="space-y-3">
            {data.matchHighlights.map((highlight, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-3 text-sm text-foreground"
              >
                <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-black text-primary">
                  {index + 1}
                </span>
                <span>{highlight}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}
