import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { User, ExternalLink, Facebook, Instagram, Twitter, Globe, Mail, Phone } from "lucide-react";

interface AuthorFooterCardProps {
  authorName: string;
  coauthorName?: string;
}

function SingleAuthorCard({ authorName }: { authorName: string }) {
  const author = useQuery(api.users.getBySlugOrName, { identifier: authorName });

  if (!author) return null;

  const authorSlug = author.slug || authorName.toLowerCase().replace(/\s+/g, "-");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 shadow-2xl"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-primary/5 rounded-full blur-2xl" />
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: "repeating-linear-gradient(-45deg, transparent, transparent 40px, rgba(255,255,255,0.03) 40px, rgba(255,255,255,0.03) 80px)",
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6 p-6 sm:p-8">
        {/* Author photo — protruding effect */}
        <Link to={`/autor/${authorSlug}`} className="flex-shrink-0 group">
          <div className="relative">
            {/* Glow ring */}
            <div className="absolute inset-0 rounded-full bg-primary/30 blur-xl scale-110 group-hover:scale-125 transition-transform duration-500" />
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden ring-4 ring-primary/60 shadow-2xl shadow-primary/30 group-hover:ring-primary transition-all duration-300 -mt-2 sm:-mt-4">
              {author.image ? (
                <img
                  src={author.image}
                  alt={author.name || authorName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/40 to-primary/20 flex items-center justify-center">
                  <User className="w-10 h-10 text-primary/80" />
                </div>
              )}
            </div>
          </div>
        </Link>

        {/* Author info */}
        <div className="flex-1 min-w-0 text-center sm:text-left">
          {/* Label */}
          <div className="inline-flex items-center gap-1.5 bg-primary/20 text-primary text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3 border border-primary/30">
            <User className="w-3 h-3" />
            Autor artykułu
          </div>

          {/* Name */}
          <Link to={`/autor/${authorSlug}`} className="group block">
            <h3 className="text-2xl sm:text-3xl font-black text-white group-hover:text-primary transition-colors duration-200 leading-tight">
              {author.name || authorName}
            </h3>
          </Link>

          {/* Subtitle */}
          {author.subtitle && (
            <p className="text-slate-400 text-sm font-medium mt-1">{author.subtitle}</p>
          )}

          {/* Description */}
          {author.description && (
            <p className="text-slate-300 text-sm leading-relaxed mt-3 line-clamp-2 max-w-lg">
              {author.description}
            </p>
          )}

          {/* Social links */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-4">
            {author.facebookUrl && (
              <a
                href={author.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-blue-600 flex items-center justify-center transition-colors duration-200 text-slate-300 hover:text-white"
              >
                <Facebook className="w-4 h-4" />
              </a>
            )}
            {author.instagramUrl && (
              <a
                href={author.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-pink-600 flex items-center justify-center transition-colors duration-200 text-slate-300 hover:text-white"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {author.twitterUrl && (
              <a
                href={author.twitterUrl}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-sky-500 flex items-center justify-center transition-colors duration-200 text-slate-300 hover:text-white"
              >
                <Twitter className="w-4 h-4" />
              </a>
            )}
            {author.websiteUrl && (
              <a
                href={author.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-emerald-600 flex items-center justify-center transition-colors duration-200 text-slate-300 hover:text-white"
              >
                <Globe className="w-4 h-4" />
              </a>
            )}
            {author.contactEmail && (
              <a
                href={`mailto:${author.contactEmail}`}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-violet-600 flex items-center justify-center transition-colors duration-200 text-slate-300 hover:text-white"
              >
                <Mail className="w-4 h-4" />
              </a>
            )}

            {/* Profile link */}
            <Link
              to={`/autor/${authorSlug}`}
              className="ml-1 inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-primary transition-colors duration-200 border border-white/10 hover:border-primary/40 px-3 py-1.5 rounded-full"
            >
              Zobacz profil <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function AuthorFooterCard({ authorName, coauthorName }: AuthorFooterCardProps) {
  if (!authorName) return null;

  return (
    <div className="mt-10 space-y-4">
      <SingleAuthorCard authorName={authorName} />
      {coauthorName && <SingleAuthorCard authorName={coauthorName} />}
    </div>
  );
}
