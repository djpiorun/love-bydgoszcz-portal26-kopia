import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { User, Facebook, Instagram, Twitter, Globe, Mail } from "lucide-react";

interface AuthorFooterCardProps {
  authorName: string;
  coauthorName?: string;
  style?: "default" | "business";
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

// ─── STOPKA GRAFICZNA (domyślna) ──────────────────────────────────────────────
function SingleAuthorCard({ authorName }: { authorName: string }) {
  const author = useQuery(api.users.getBySlugOrName, { identifier: authorName });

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
      className="relative flex items-center h-[72px] rounded-2xl overflow-visible"
      style={{ background: "oklch(0.13 0.01 240)" }}
    >
      {/* Photo — overflows top, anchored to bottom */}
      <Link
        to={`/autor/${authorSlug}`}
        className="group relative shrink-0 z-10"
        style={{ width: "72px", height: "100px", marginLeft: "14px", marginTop: "-28px", marginBottom: "0px" }}
      >
        <div className="w-full h-full rounded-xl overflow-hidden shadow-xl">
          {author?.image ? (
            <img
              src={author.image}
              alt={displayName}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
              <User className="w-8 h-8 text-primary/60" />
            </div>
          )}
        </div>
      </Link>

      {/* Name pill + subtitle */}
      <div className="ml-4 flex flex-col gap-0.5 shrink-0">
        <Link to={`/autor/${authorSlug}`} className="group">
          <div
            className="px-4 py-1.5 rounded-full font-bold text-sm leading-tight transition-opacity group-hover:opacity-90"
            style={{ background: "oklch(0.55 0.2 340)", color: "oklch(0.99 0 0)" }}
          >
            {displayName}
          </div>
        </Link>
        {author?.subtitle && (
          <p className="text-xs font-medium pl-1" style={{ color: "oklch(0.65 0.05 240)" }}>
            {author.subtitle}
          </p>
        )}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Social icons */}
      {hasSocials && (
        <div className="flex items-center gap-1.5 mr-4 p-1.5 rounded-xl border border-white/10 bg-white/5">
          {author.facebookUrl && (
            <a href={author.facebookUrl} target="_blank" rel="noreferrer"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-blue-600 transition-all duration-200">
              <Facebook className="w-3.5 h-3.5" />
            </a>
          )}
          {author.instagramUrl && (
            <a href={author.instagramUrl} target="_blank" rel="noreferrer"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-pink-600 transition-all duration-200">
              <Instagram className="w-3.5 h-3.5" />
            </a>
          )}
          {author.twitterUrl && (
            <a href={author.twitterUrl} target="_blank" rel="noreferrer"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-sky-500 transition-all duration-200">
              <Twitter className="w-3.5 h-3.5" />
            </a>
          )}
          {author.websiteUrl && (
            <a href={author.websiteUrl} target="_blank" rel="noreferrer"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-emerald-500 transition-all duration-200">
              <Globe className="w-3.5 h-3.5" />
            </a>
          )}
          {author.contactEmail && (
            <a href={`mailto:${author.contactEmail}`}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-primary transition-all duration-200">
              <Mail className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}
    </motion.div>
  );
}

export default function AuthorFooterCard({ authorName, coauthorName, style }: AuthorFooterCardProps) {
  if (!authorName) return null;

  if (style === "business") {
    return (
      <div className="mt-10 mb-6 space-y-4">
        <AuthorFooterCardBusiness authorName={authorName} />
        {coauthorName && <AuthorFooterCardBusiness authorName={coauthorName} />}
      </div>
    );
  }

  return (
    <div className="mt-10 mb-6 space-y-4">
      <SingleAuthorCard authorName={authorName} />
      {coauthorName && <SingleAuthorCard authorName={coauthorName} />}
    </div>
  );
}