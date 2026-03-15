import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { User, Facebook, Instagram, Twitter, Globe, Mail, ExternalLink } from "lucide-react";

interface AuthorFooterCardProps {
  authorName: string;
  coauthorName?: string;
}

function SingleAuthorCard({ authorName }: { authorName: string }) {
  const author = useQuery(api.users.getBySlugOrName, { identifier: authorName });

  // author is undefined while loading, null if not found
  if (author === undefined) return null; // still loading

  const authorSlug = author?.slug || authorName.toLowerCase().replace(/\s+/g, "-");
  const displayName = author?.name || authorName;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative"
    >
      {/* Main dark bar */}
      <div className="relative bg-black rounded-2xl flex items-center min-h-[72px] pl-20 pr-6 py-4 overflow-visible">
        {/* Author photo — protruding above/left */}
        <Link
          to={`/autor/${authorSlug}`}
          className="absolute -left-2 -top-4 z-10 group"
        >
          <div className="relative w-20 h-20 rounded-full overflow-hidden ring-4 ring-[#c8f000] shadow-xl group-hover:scale-105 transition-transform duration-300">
            {author?.image ? (
              <img
                src={author.image}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-[#c8f000]/20 flex items-center justify-center">
                <User className="w-8 h-8 text-[#c8f000]" />
              </div>
            )}
          </div>
        </Link>

        {/* Name pill */}
        <Link to={`/autor/${authorSlug}`} className="group">
          <div className="bg-[#c8f000] text-black font-black text-lg px-5 py-2 rounded-full hover:bg-[#d4ff00] transition-colors duration-200 whitespace-nowrap">
            {displayName}
          </div>
        </Link>

        {/* Subtitle */}
        {author?.subtitle && (
          <span className="ml-4 text-white/50 text-sm font-medium hidden sm:block truncate max-w-xs">
            {author.subtitle}
          </span>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Profile link */}
        <Link
          to={`/autor/${authorSlug}`}
          className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-white/40 hover:text-[#c8f000] transition-colors border border-white/10 hover:border-[#c8f000]/40 px-3 py-1.5 rounded-full"
        >
          Profil <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      {/* Social links row — only if author profile exists */}
      {author && (author.facebookUrl || author.instagramUrl || author.twitterUrl || author.websiteUrl || author.contactEmail) && (
        <div className="flex items-center gap-2 mt-3 pl-20">
          {author.facebookUrl && (
            <a
              href={author.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue-600 hover:text-white flex items-center justify-center transition-colors duration-200 text-slate-600"
            >
              <Facebook className="w-4 h-4" />
            </a>
          )}
          {author.instagramUrl && (
            <a
              href={author.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-pink-600 hover:text-white flex items-center justify-center transition-colors duration-200 text-slate-600"
            >
              <Instagram className="w-4 h-4" />
            </a>
          )}
          {author.twitterUrl && (
            <a
              href={author.twitterUrl}
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-sky-500 hover:text-white flex items-center justify-center transition-colors duration-200 text-slate-600"
            >
              <Twitter className="w-4 h-4" />
            </a>
          )}
          {author.websiteUrl && (
            <a
              href={author.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition-colors duration-200 text-slate-600"
            >
              <Globe className="w-4 h-4" />
            </a>
          )}
          {author.contactEmail && (
            <a
              href={`mailto:${author.contactEmail}`}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-violet-600 hover:text-white flex items-center justify-center transition-colors duration-200 text-slate-600"
            >
              <Mail className="w-4 h-4" />
            </a>
          )}
        </div>
      )}
    </motion.div>
  );
}

export default function AuthorFooterCard({ authorName, coauthorName }: AuthorFooterCardProps) {
  if (!authorName) return null;

  return (
    <div className="mt-10 mb-6 space-y-8">
      <SingleAuthorCard authorName={authorName} />
      {coauthorName && <SingleAuthorCard authorName={coauthorName} />}
    </div>
  );
}