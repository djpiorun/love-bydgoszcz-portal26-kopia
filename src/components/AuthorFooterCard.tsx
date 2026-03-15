import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { User, Facebook, Instagram, Twitter, Globe, Mail } from "lucide-react";

interface AuthorFooterCardProps {
  authorName: string;
  coauthorName?: string;
}

function SingleAuthorCard({ authorName }: { authorName: string }) {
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
      {/* Subtle background accent */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />

      <div className="relative flex items-stretch min-h-[120px]">
        {/* Left content area */}
        <div className="flex-1 flex flex-col justify-center px-6 py-5 pr-4">
          {/* Label */}
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
            Autor artykułu
          </p>

          {/* Name */}
          <Link
            to={`/autor/${authorSlug}`}
            className="group inline-block"
          >
            <h3 className="text-2xl font-black text-foreground group-hover:text-primary transition-colors duration-200 leading-tight">
              {displayName}
            </h3>
          </Link>

          {/* Subtitle */}
          {author?.subtitle && (
            <p className="text-sm text-muted-foreground mt-1 font-medium">
              {author.subtitle}
            </p>
          )}

          {/* Social icons in a bordered frame */}
          {hasSocials && (
            <div className="flex items-center gap-1.5 mt-4 p-2 rounded-xl border border-border bg-muted/30 w-fit">
              {author.facebookUrl && (
                <a
                  href={author.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg bg-background hover:bg-blue-600 hover:text-white flex items-center justify-center transition-all duration-200 text-muted-foreground border border-border hover:border-blue-600 shadow-sm"
                >
                  <Facebook className="w-3.5 h-3.5" />
                </a>
              )}
              {author.instagramUrl && (
                <a
                  href={author.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg bg-background hover:bg-pink-600 hover:text-white flex items-center justify-center transition-all duration-200 text-muted-foreground border border-border hover:border-pink-600 shadow-sm"
                >
                  <Instagram className="w-3.5 h-3.5" />
                </a>
              )}
              {author.twitterUrl && (
                <a
                  href={author.twitterUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg bg-background hover:bg-sky-500 hover:text-white flex items-center justify-center transition-all duration-200 text-muted-foreground border border-border hover:border-sky-500 shadow-sm"
                >
                  <Twitter className="w-3.5 h-3.5" />
                </a>
              )}
              {author.websiteUrl && (
                <a
                  href={author.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg bg-background hover:bg-emerald-600 hover:text-white flex items-center justify-center transition-all duration-200 text-muted-foreground border border-border hover:border-emerald-600 shadow-sm"
                >
                  <Globe className="w-3.5 h-3.5" />
                </a>
              )}
              {author.contactEmail && (
                <a
                  href={`mailto:${author.contactEmail}`}
                  className="w-8 h-8 rounded-lg bg-background hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-all duration-200 text-muted-foreground border border-border hover:border-primary shadow-sm"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Right: rectangular photo shifted slightly right, taller */}
        <Link
          to={`/autor/${authorSlug}`}
          className="group relative shrink-0 self-stretch"
          style={{ width: "140px", marginRight: "-1px" }}
        >
          <div className="absolute inset-0 rounded-r-2xl overflow-hidden">
            {author?.image ? (
              <img
                src={author.image}
                alt={displayName}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <User className="w-12 h-12 text-primary/40" />
              </div>
            )}
            {/* Gradient overlay on left edge for blending */}
            <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-card to-transparent pointer-events-none" />
          </div>
          {/* Primary accent bar on right edge */}
          <div className="absolute right-0 top-0 bottom-0 w-1 bg-primary rounded-r-2xl" />
        </Link>
      </div>
    </motion.div>
  );
}

export default function AuthorFooterCard({ authorName, coauthorName }: AuthorFooterCardProps) {
  if (!authorName) return null;

  return (
    <div className="mt-10 mb-6 space-y-4">
      <SingleAuthorCard authorName={authorName} />
      {coauthorName && <SingleAuthorCard authorName={coauthorName} />}
    </div>
  );
}