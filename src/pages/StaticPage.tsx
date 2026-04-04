import { useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Eye, FileText, ShieldAlert } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { sanitizePageHtml } from "@/lib/page-content";

const PAGE_TYPE_LABELS: Record<string, string> = {
  standard: "Strona",
  contact: "Kontakt",
  legal: "Dokument prawny",
  about: "O nas",
  editorial: "Redakcja",
};

export default function StaticPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isAdminPreview = searchParams.get("preview") === "admin";

  const publicPage = useQuery(api.pages.getBySlug, { slug: slug ?? "" });
  const previewPage = useQuery(
    api.pages.getAdminPreviewBySlug,
    isAdminPreview && slug ? { slug } : "skip",
  );

  const page = isAdminPreview ? previewPage : publicPage;
  const sanitizedContent = useMemo(() => sanitizePageHtml(page?.content), [page?.content]);
  const isDraftPreview = page?.status === "draft";

  if (page === undefined) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  if (page === null) {
    return (
      <div className="min-h-screen bg-background">
        <SEO
          title="Strona nie istnieje"
          description="Nie znaleziono strony o podanym adresie."
          url={typeof window !== "undefined" ? window.location.href : undefined}
        />
        <Navbar />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <FileText className="h-12 w-12 text-muted-foreground/30" />
          <h1 className="text-2xl font-black text-foreground">Strona nie istnieje</h1>
          <p className="text-muted-foreground text-sm">Nie znaleziono strony o podanym adresie.</p>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Wróć na stronę główną
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const updatedDate = page.updatedAt
    ? new Date(page.updatedAt).toLocaleDateString("pl-PL", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={isDraftPreview ? `${page.seoTitle || page.title} (podgląd szkicu)` : page.seoTitle || page.title}
        description={page.seoDescription || page.excerpt || undefined}
        image={page.heroImage || undefined}
        url={typeof window !== "undefined" ? window.location.href : undefined}
        canonicalUrl={page.canonicalUrl || undefined}
        robots={page.robots || undefined}
        ogTitle={page.ogTitle || undefined}
        ogDescription={page.ogDescription || undefined}
        ogImage={page.ogImage || page.heroImage || undefined}
      />
      <Navbar />

      <section className="relative pt-24 pb-10 overflow-hidden">
        {page.heroImage && (
          <div className="absolute inset-0 z-0">
            <img
              src={page.heroImage}
              alt={page.title}
              className="w-full h-full object-cover opacity-10"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/60 to-background" />
          </div>
        )}
        <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            {isDraftPreview && (
              <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-300/60 bg-amber-100/80 px-4 py-3 text-amber-900 dark:border-amber-800/40 dark:bg-amber-900/20 dark:text-amber-200">
                <ShieldAlert className="h-4 w-4" />
                <span className="text-sm font-bold">Podgląd szkicu</span>
                <span className="text-xs opacity-80">Ta wersja jest widoczna tylko dla administratora.</span>
              </div>
            )}

            <div className="flex items-center gap-2 mb-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Wróć
              </button>
              <span className="text-muted-foreground/40">·</span>
              <span className="text-xs font-semibold text-muted-foreground">
                {PAGE_TYPE_LABELS[page.pageType] ?? "Strona"}
              </span>
              {isDraftPreview && (
                <>
                  <span className="text-muted-foreground/40">·</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    <Eye className="h-3.5 w-3.5" />
                    Szkic
                  </span>
                </>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-foreground leading-tight mb-3">
              {page.title}
            </h1>

            {page.excerpt && (
              <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
                {page.excerpt}
              </p>
            )}

            {updatedDate && (
              <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>Aktualizacja: {updatedDate}</span>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      <section className="pb-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            className="rounded-2xl border border-border/60 bg-card p-6 sm:p-8 shadow-sm"
          >
            {sanitizedContent ? (
              <div
                className="prose prose-sm sm:prose max-w-none dark:prose-invert
                  prose-headings:font-black prose-headings:text-foreground
                  prose-p:text-foreground/80 prose-p:leading-relaxed
                  prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                  prose-strong:text-foreground
                  prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-3
                  prose-h3:text-base prose-h3:mt-6 prose-h3:mb-2"
                dangerouslySetInnerHTML={{ __html: sanitizedContent }}
              />
            ) : (
              <p className="text-muted-foreground text-sm italic">Brak treści.</p>
            )}
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}