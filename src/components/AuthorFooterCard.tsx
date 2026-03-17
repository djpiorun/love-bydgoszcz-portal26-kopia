import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { User, Facebook, Instagram, Twitter, Globe, Mail, Phone } from "lucide-react";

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

// ─── SINGLE AUTHOR SLOT (graphic style — dark card, overflowing photo) ──
function SingleAuthorSlot({ authorName }: { authorName: string }) {
  const author = useQuery(api.users.getBySlugOrName, { identifier: authorName });

  const authorSlug = author?.slug || authorName.toLowerCase().replace(/\s+/g, "-");
  const displayName = author?.name || authorName;
  const hasLinks = !!(author?.facebookUrl || author?.instagramUrl || author?.twitterUrl || author?.websiteUrl || author?.contactEmail || author?.contactPhone);
  const hasDescription = !!author?.description?.trim();
  const hasStatus = !!author?.status?.trim();

  return (
    <div
      className="relative flex flex-1 items-center gap-6 overflow-hidden rounded-[28px] px-4 py-3"
      style={{
        minHeight: "144px",
        background: "linear-gradient(90deg, #a855f7 0%, #d946ef 48%, #ec4899 100%)",
        boxShadow: "0 16px 40px rgba(217,70,239,0.24)",
      }}
    >
      {author?.coverImage && (
        <div className="absolute inset-0 overflow-hidden opacity-18">
          <img src={author.coverImage} alt={displayName} className="h-full w-full object-cover" />
        </div>
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.05) 38%, transparent 74%)",
        }}
      />
      <div className="pointer-events-none absolute inset-y-0 left-[112px] w-px bg-white/14" />

      <Link
        to={`/autor/${authorSlug}`}
        className="group relative z-10 shrink-0"
      >
        <div
          className="overflow-hidden rounded-[28px] ring-1 ring-white/30 transition-all duration-300 group-hover:ring-white/55"
          style={{
            width: "74px",
            height: "120px",
            boxShadow: "0 10px 24px rgba(0,0,0,0.22)",
          }}
        >
          {author?.image ? (
            <img
              src={author.image}
              alt={displayName}
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-700/60 to-purple-900/60">
              <User className="w-8 h-8 text-white/50" />
            </div>
          )}
        </div>
      </Link>

      <div className="relative z-10 min-w-[230px] max-w-[260px] self-center">
        <Link to={`/autor/${authorSlug}`} className="group block">
          <p className="text-[22px] font-black leading-[1.06] tracking-[-0.02em] text-white transition-colors group-hover:text-white/90">
            {displayName}
          </p>
        </Link>
        {author?.subtitle && (
          <p className="mt-2 text-[15px] font-semibold leading-tight text-white/82">
            {author.subtitle}
          </p>
        )}
      </div>

      <div className="relative z-10 min-w-0 flex-1 self-center px-2">
        {hasDescription && (
          <div className="mx-auto max-w-md text-center">
            <span className="mb-1 block text-xl font-black leading-none text-white/30">"</span>
            <p className="line-clamp-2 text-[13px] font-medium leading-7 text-white/92">
              {author?.description}
            </p>
            <span className="mt-1 block text-xl font-black leading-none text-white/30">"</span>
          </div>
        )}
      </div>

      {(hasLinks || hasStatus) && (
        <div className="relative z-10 flex min-w-[168px] shrink-0 flex-col items-end justify-center gap-4 self-center">
          {hasStatus && (
            <span className="inline-flex min-h-9 items-center rounded-full border border-white/18 bg-white/10 px-4 text-[11px] font-black uppercase tracking-[0.22em] text-white shadow-sm backdrop-blur-sm">
              {author?.status}
            </span>
          )}
          {hasLinks && (
            <div className="flex items-center gap-2">
              {author?.facebookUrl && <a href={author.facebookUrl} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/10 text-white transition-colors hover:bg-white/22"><Facebook className="h-4 w-4" /></a>}
              {author?.instagramUrl && <a href={author.instagramUrl} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/10 text-white transition-colors hover:bg-white/22"><Instagram className="h-4 w-4" /></a>}
              {author?.twitterUrl && <a href={author.twitterUrl} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/10 text-white transition-colors hover:bg-white/22"><Twitter className="h-4 w-4" /></a>}
              {author?.websiteUrl && <a href={author.websiteUrl} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/10 text-white transition-colors hover:bg-white/22"><Globe className="h-4 w-4" /></a>}
              {author?.contactEmail && <a href={`mailto:${author.contactEmail}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/10 text-white transition-colors hover:bg-white/22"><Mail className="h-4 w-4" /></a>}
              {author?.contactPhone && <a href={`tel:${author.contactPhone}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/10 text-white transition-colors hover:bg-white/22"><Phone className="h-4 w-4" /></a>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── GRAPHIC FOOTER (purple cards, each author in own frame) ─────────────────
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative"
    >
      {/* Author cards — each in its own purple-pink frame, side by side */}
      <div className="flex flex-wrap gap-3 justify-start">
        {authors.map((name) => (
          <SingleAuthorSlot key={name} authorName={name} />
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
