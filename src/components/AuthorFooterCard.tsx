import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { User, Facebook, Instagram, Twitter, Globe, Mail } from "lucide-react";

interface AuthorFooterCardProps {
  authorName: string;
  coauthorName?: string;
  coauthor2?: string;
  coauthor3?: string;
  style?: "graphic" | "business" | "none" | "default" | "classic";
}

// ─── STOPKA WIZYTÓWKOWA ───────────────────────────────────────────────────────
export function AuthorFooterCardBusiness({ authorName }: { authorName: string }) {
  const author = useQuery(api.users.getBySlugOrName, { identifier: authorName });
  if (author === undefined) return null;

  const authorSlug = author?.slug || authorName.toLowerCase().replace(/\s+/g, "-");
  const displayName = author?.name || authorName;
  const hasSocials = author && (
    author.facebookUrl || author.instagramUrl || author.twitterUrl ||
    author.websiteUrl || author.contactEmail
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-2xl border border-border bg-card"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
      <div className="relative flex items-stretch min-h-[120px]">
        <div className="flex-1 flex flex-col justify-center px-6 py-5 pr-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Autor artykułu</p>
          <Link to={`/autor/${authorSlug}`} className="group inline-block">
            <h3 className="text-2xl font-black text-foreground group-hover:text-primary transition-colors duration-200 leading-tight">{displayName}</h3>
          </Link>
          {author?.subtitle && <p className="text-sm text-muted-foreground mt-1 font-medium">{author.subtitle}</p>}
          {hasSocials && (
            <div className="flex items-center gap-1.5 mt-4 p-2 rounded-xl border border-border bg-muted/30 w-fit">
              {author.facebookUrl && <a href={author.facebookUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-lg bg-background hover:bg-blue-600 hover:text-white flex items-center justify-center transition-all duration-200 text-muted-foreground border border-border hover:border-blue-600 shadow-sm"><Facebook className="w-3.5 h-3.5" /></a>}
              {author.instagramUrl && <a href={author.instagramUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-lg bg-background hover:bg-pink-600 hover:text-white flex items-center justify-center transition-all duration-200 text-muted-foreground border border-border hover:border-pink-600 shadow-sm"><Instagram className="w-3.5 h-3.5" /></a>}
              {author.twitterUrl && <a href={author.twitterUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-lg bg-background hover:bg-sky-500 hover:text-white flex items-center justify-center transition-all duration-200 text-muted-foreground border border-border hover:border-sky-500 shadow-sm"><Twitter className="w-3.5 h-3.5" /></a>}
              {author.websiteUrl && <a href={author.websiteUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-lg bg-background hover:bg-emerald-600 hover:text-white flex items-center justify-center transition-all duration-200 text-muted-foreground border border-border hover:border-emerald-600 shadow-sm"><Globe className="w-3.5 h-3.5" /></a>}
              {author.contactEmail && <a href={`mailto:${author.contactEmail}`} className="w-8 h-8 rounded-lg bg-background hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-all duration-200 text-muted-foreground border border-border hover:border-primary shadow-sm"><Mail className="w-3.5 h-3.5" /></a>}
            </div>
          )}
        </div>
        <Link to={`/autor/${authorSlug}`} className="group relative shrink-0 self-stretch" style={{ width: "140px", marginRight: "-1px" }}>
          <div className="absolute inset-0 rounded-r-2xl overflow-hidden">
            {author?.image ? (
              <img src={author.image} alt={displayName} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center"><User className="w-12 h-12 text-primary/40" /></div>
            )}
            <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-card to-transparent pointer-events-none" />
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1 bg-primary rounded-r-2xl" />
        </Link>
      </div>
    </motion.div>
  );
}

// ─── SINGLE AUTHOR SLOT (graphic style) ──────────────────────────────────────
function SingleAuthorSlot({ authorName, label }: { authorName: string; label?: string }) {
  const author = useQuery(api.users.getBySlugOrName, { identifier: authorName });

  const authorSlug = author?.slug || authorName.toLowerCase().replace(/\s+/g, "-");
  const displayName = author?.name || authorName;

  const hasSocials = author && (
    author.facebookUrl || author.instagramUrl || author.twitterUrl ||
    author.websiteUrl || author.contactEmail
  );

  return (
    <div className="flex items-center gap-4 flex-1 min-w-0">
      {/* Photo */}
      <Link
        to={`/autor/${authorSlug}`}
        className="group relative shrink-0 z-10"
        style={{ width: "68px", height: "92px", marginTop: "-20px" }}
      >
        <div className="w-full h-full rounded-xl overflow-hidden shadow-xl ring-2 ring-white/10">
          {author?.image ? (
            <img
              src={author.image}
              alt={displayName}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-violet-400/30 to-purple-600/20 flex items-center justify-center">
              <User className="w-7 h-7 text-white/50" />
            </div>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="flex flex-col gap-0.5 min-w-0">
        {label && (
          <p className="text-[9px] font-bold uppercase tracking-widest text-white/40">{label}</p>
        )}
        <Link to={`/autor/${authorSlug}`} className="group">
          <div
            className="px-3 py-1 rounded-full font-bold text-sm leading-tight transition-opacity group-hover:opacity-80 inline-block"
            style={{ background: "rgba(167,139,250,0.25)", color: "oklch(0.92 0.05 290)", border: "1px solid rgba(167,139,250,0.3)" }}
          >
            {displayName}
          </div>
        </Link>
        {author?.subtitle && (
          <p className="text-[10px] font-medium truncate" style={{ color: "oklch(0.65 0.05 270)" }}>
            {author.subtitle}
          </p>
        )}
        {hasSocials && (
          <div className="flex items-center gap-1 mt-1">
            {author.facebookUrl && (
              <a href={author.facebookUrl} target="_blank" rel="noreferrer"
                className="w-6 h-6 rounded-md flex items-center justify-center text-white/40 hover:text-white hover:bg-blue-600/60 transition-all duration-200">
                <Facebook className="w-3 h-3" />
              </a>
            )}
            {author.instagramUrl && (
              <a href={author.instagramUrl} target="_blank" rel="noreferrer"
                className="w-6 h-6 rounded-md flex items-center justify-center text-white/40 hover:text-white hover:bg-pink-600/60 transition-all duration-200">
                <Instagram className="w-3 h-3" />
              </a>
            )}
            {author.twitterUrl && (
              <a href={author.twitterUrl} target="_blank" rel="noreferrer"
                className="w-6 h-6 rounded-md flex items-center justify-center text-white/40 hover:text-white hover:bg-sky-500/60 transition-all duration-200">
                <Twitter className="w-3 h-3" />
              </a>
            )}
            {author.websiteUrl && (
              <a href={author.websiteUrl} target="_blank" rel="noreferrer"
                className="w-6 h-6 rounded-md flex items-center justify-center text-white/40 hover:text-white hover:bg-emerald-500/60 transition-all duration-200">
                <Globe className="w-3 h-3" />
              </a>
            )}
            {author.contactEmail && (
              <a href={`mailto:${author.contactEmail}`}
                className="w-6 h-6 rounded-md flex items-center justify-center text-white/40 hover:text-white hover:bg-violet-500/60 transition-all duration-200">
                <Mail className="w-3 h-3" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── GRAPHIC FOOTER (purple animated) ────────────────────────────────────────
function GraphicFooter({
  authorName,
  coauthorName,
  coauthor2,
  coauthor3,
}: {
  authorName: string;
  coauthorName?: string;
  coauthor2?: string;
  coauthor3?: string;
}) {
  const authors = [authorName, coauthorName, coauthor2, coauthor3].filter(Boolean) as string[];
  const isMulti = authors.length > 1;

  const labels =
    authors.length === 1
      ? ["Autor artykułu"]
      : authors.length === 2
      ? ["Autor", "Współautor"]
      : authors.length === 3
      ? ["Autor", "Współautor", "Współautor"]
      : ["Autor", "Współautor", "Współautor", "Współautor"];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-2xl"
      style={{ background: "linear-gradient(135deg, oklch(0.22 0.12 285) 0%, oklch(0.18 0.10 270) 50%, oklch(0.20 0.14 300) 100%)" }}
    >
      {/* Animated background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ x: [0, 20, 0], y: [0, -15, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-8 -left-8 w-40 h-40 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(167,139,250,0.25) 0%, transparent 70%)" }}
        />
        <motion.div
          animate={{ x: [0, -15, 0], y: [0, 20, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -bottom-8 -right-8 w-48 h-48 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(196,181,253,0.2) 0%, transparent 70%)" }}
        />
        <motion.div
          animate={{ x: [0, 10, 0], y: [0, 10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)" }}
        />
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "repeating-linear-gradient(0deg, white 0px, white 1px, transparent 1px, transparent 24px), repeating-linear-gradient(90deg, white 0px, white 1px, transparent 1px, transparent 24px)",
          }}
        />
      </div>

      {/* Label */}
      <div className="relative z-10 px-5 pt-4 pb-1">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30">
          {isMulti ? "Autorzy artykułu" : "Autor artykułu"}
        </p>
      </div>

      {/* Authors row */}
      <div
        className={`relative z-10 px-5 pb-5 flex gap-6 ${isMulti ? "flex-wrap sm:flex-nowrap" : ""}`}
      >
        {authors.map((name, i) => (
          <SingleAuthorSlot key={name} authorName={name} label={isMulti ? labels[i] : undefined} />
        ))}
      </div>
    </motion.div>
  );
}

// ─── CLASSIC FOOTER (light gradient) ─────────────────────────────────────────
function ClassicFooter({
  authorName,
  coauthorName,
  coauthor2,
  coauthor3,
}: {
  authorName: string;
  coauthorName?: string;
  coauthor2?: string;
  coauthor3?: string;
}) {
  const authors = [authorName, coauthorName, coauthor2, coauthor3].filter(Boolean) as string[];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-2xl border border-border"
      style={{ background: "linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--muted)) 100%)" }}
    >
      <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(135deg, hsl(var(--primary)/0.08) 0%, transparent 60%)" }} />
      <div className="relative z-10 px-5 pt-4 pb-1">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">
          {authors.length > 1 ? "Autorzy artykułu" : "Autor artykułu"}
        </p>
      </div>
      <div className="relative z-10 px-5 pb-5 flex flex-wrap sm:flex-nowrap gap-4">
        {authors.map((name) => {
          const authorSlug = name.toLowerCase().replace(/\s+/g, "-");
          return (
            <ClassicAuthorSlot key={name} authorName={name} authorSlug={authorSlug} />
          );
        })}
      </div>
    </motion.div>
  );
}

function ClassicAuthorSlot({ authorName, authorSlug }: { authorName: string; authorSlug: string }) {
  const author = useQuery(api.users.getBySlugOrName, { identifier: authorName });
  const displayName = author?.name || authorName;
  const slug = author?.slug || authorSlug;

  return (
    <div className="flex items-center gap-3 flex-1 min-w-0">
      <Link to={`/autor/${slug}`} className="group shrink-0">
        <div className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-border group-hover:ring-primary transition-all duration-300">
          {author?.image ? (
            <img src={author.image} alt={displayName} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <User className="w-6 h-6 text-primary/40" />
            </div>
          )}
        </div>
      </Link>
      <div className="flex flex-col gap-0.5 min-w-0">
        <Link to={`/autor/${slug}`} className="group">
          <p className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">{displayName}</p>
        </Link>
        {author?.subtitle && <p className="text-xs text-muted-foreground truncate">{author.subtitle}</p>}
        <div className="flex items-center gap-1 mt-0.5">
          {author?.facebookUrl && <a href={author.facebookUrl} target="_blank" rel="noreferrer" className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground hover:text-blue-600 transition-colors"><Facebook className="w-3 h-3" /></a>}
          {author?.instagramUrl && <a href={author.instagramUrl} target="_blank" rel="noreferrer" className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground hover:text-pink-600 transition-colors"><Instagram className="w-3 h-3" /></a>}
          {author?.twitterUrl && <a href={author.twitterUrl} target="_blank" rel="noreferrer" className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground hover:text-sky-500 transition-colors"><Twitter className="w-3 h-3" /></a>}
          {author?.websiteUrl && <a href={author.websiteUrl} target="_blank" rel="noreferrer" className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground hover:text-emerald-600 transition-colors"><Globe className="w-3 h-3" /></a>}
          {author?.contactEmail && <a href={`mailto:${author.contactEmail}`} className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"><Mail className="w-3 h-3" /></a>}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────
export default function AuthorFooterCard({ authorName, coauthorName, coauthor2, coauthor3, style }: AuthorFooterCardProps) {
  if (!authorName) return null;
  if (style === "none") return null;

  if (style === "business") {
    const allAuthors = [authorName, coauthorName, coauthor2, coauthor3].filter(Boolean) as string[];
    return (
      <div className="mt-10 mb-6 space-y-4">
        {allAuthors.map(name => (
          <AuthorFooterCardBusiness key={name} authorName={name} />
        ))}
      </div>
    );
  }

  if (style === "classic") {
    return (
      <div className="mt-10 mb-6">
        <ClassicFooter
          authorName={authorName}
          coauthorName={coauthorName}
          coauthor2={coauthor2}
          coauthor3={coauthor3}
        />
      </div>
    );
  }

  // default / graphic
  return (
    <div className="mt-10 mb-6">
      <GraphicFooter
        authorName={authorName}
        coauthorName={coauthorName}
        coauthor2={coauthor2}
        coauthor3={coauthor3}
      />
    </div>
  );
}