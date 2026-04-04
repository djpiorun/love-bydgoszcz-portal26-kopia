import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import {
  canViewAdminPreview,
  canViewPublicPage,
  getVisiblePagesForPlacement,
  hasSlugConflict,
  isLikelyHttpUrl,
  isValidPageSlug,
  normalizeOptionalString,
  PAGE_ORDER_MAX,
  PAGE_ORDER_MIN,
  sanitizePageHtml,
  SEO_DESCRIPTION_MAX_LENGTH,
  SEO_TITLE_MAX_LENGTH,
  slugify,
} from "../lib/page-content";

async function requireAdmin(ctx: Parameters<typeof mutation>[0] extends never ? never : any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Brak dostępu");
  }

  const user = await ctx.db.get(userId);
  if (!user || user.role !== "admin") {
    throw new Error("Brak dostępu");
  }

  return user;
}

function validatePayload(args: {
  title: string;
  slug: string;
  order: number;
  heroImage?: string;
}) {
  const title = args.title.trim();
  const slug = slugify(args.slug);

  if (!title) {
    throw new Error("Tytuł jest wymagany");
  }

  if (!slug) {
    throw new Error("Slug jest wymagany");
  }

  if (!isValidPageSlug(slug)) {
    throw new Error("Slug może zawierać tylko małe litery, cyfry i myślniki");
  }

  if (!Number.isFinite(args.order) || args.order < PAGE_ORDER_MIN || args.order > PAGE_ORDER_MAX) {
    throw new Error(`Kolejność musi być liczbą od ${PAGE_ORDER_MIN} do ${PAGE_ORDER_MAX}`);
  }

  const heroImage = normalizeOptionalString(args.heroImage);
  if (heroImage && !isLikelyHttpUrl(heroImage)) {
    throw new Error("Zdjęcie nagłówkowe musi być poprawnym adresem URL");
  }

  return {
    title,
    slug,
    heroImage,
  };
}

async function ensureUniqueSlug(ctx: any, slug: string, excludeId?: Id<"pages">) {
  const existing = await ctx.db.query("pages").withIndex("by_slug", (q: any) => q.eq("slug", slug)).take(10);
  if (hasSlugConflict(existing, slug, excludeId ?? null)) {
    throw new Error("Slug jest już zajęty przez inną stronę");
  }
}

function buildPagePayload(args: {
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  status: "draft" | "published";
  pageType: "standard" | "contact" | "legal" | "about" | "editorial";
  isVisibleInMenu: boolean;
  isVisibleInFooter: boolean;
  order: number;
  seoTitle?: string;
  seoDescription?: string;
  heroImage?: string;
}) {
  const validated = validatePayload(args);

  return {
    title: validated.title,
    slug: validated.slug,
    excerpt: normalizeOptionalString(args.excerpt),
    content: normalizeOptionalString(sanitizePageHtml(args.content)),
    status: args.status,
    pageType: args.pageType,
    isVisibleInMenu: args.isVisibleInMenu,
    isVisibleInFooter: args.isVisibleInFooter,
    order: Math.round(args.order),
    seoTitle: normalizeOptionalString(args.seoTitle)?.slice(0, SEO_TITLE_MAX_LENGTH),
    seoDescription: normalizeOptionalString(args.seoDescription)?.slice(0, SEO_DESCRIPTION_MAX_LENGTH),
    heroImage: validated.heroImage,
    updatedAt: Date.now(),
  };
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const pages = await ctx.db.query("pages").withIndex("by_order").order("asc").take(200);
    return pages.filter((page) => !page.deletedAt);
  },
});

export const listForAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("pages").withIndex("by_order").order("asc").take(200);
  },
});

export const listVisibleInMenu = query({
  args: {},
  handler: async (ctx) => {
    const pages = await ctx.db.query("pages").withIndex("by_status", (q) => q.eq("status", "published")).take(200);
    return getVisiblePagesForPlacement(pages, "menu");
  },
});

export const listVisibleInFooter = query({
  args: {},
  handler: async (ctx) => {
    const pages = await ctx.db.query("pages").withIndex("by_status", (q) => q.eq("status", "published")).take(200);
    return getVisiblePagesForPlacement(pages, "footer");
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const normalizedSlug = slugify(args.slug);
    if (!normalizedSlug || !isValidPageSlug(normalizedSlug)) {
      return null;
    }

    const page = await ctx.db.query("pages").withIndex("by_slug", (q) => q.eq("slug", normalizedSlug)).unique();
    if (!page || !canViewPublicPage(page)) {
      return null;
    }

    return page;
  },
});

export const getAdminPreviewBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const normalizedSlug = slugify(args.slug);
    if (!normalizedSlug || !isValidPageSlug(normalizedSlug)) {
      return null;
    }

    const page = await ctx.db.query("pages").withIndex("by_slug", (q) => q.eq("slug", normalizedSlug)).unique();
    if (!page || !canViewAdminPreview(page)) {
      return null;
    }

    return page;
  },
});

export const upsert = mutation({
  args: {
    id: v.optional(v.id("pages")),
    title: v.string(),
    slug: v.string(),
    excerpt: v.optional(v.string()),
    content: v.optional(v.string()),
    status: v.union(v.literal("draft"), v.literal("published")),
    pageType: v.union(
      v.literal("standard"),
      v.literal("contact"),
      v.literal("legal"),
      v.literal("about"),
      v.literal("editorial"),
    ),
    isVisibleInMenu: v.boolean(),
    isVisibleInFooter: v.boolean(),
    order: v.number(),
    seoTitle: v.optional(v.string()),
    seoDescription: v.optional(v.string()),
    heroImage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const payload = buildPagePayload(args);
    await ensureUniqueSlug(ctx, payload.slug, args.id);

    if (args.id) {
      const existing = await ctx.db.get(args.id);
      if (!existing) {
        throw new Error("Nie znaleziono strony do edycji");
      }
      await ctx.db.patch(args.id, payload);
      return args.id;
    }

    return await ctx.db.insert("pages", payload);
  },
});

export const remove = mutation({
  args: { id: v.id("pages") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("Nie znaleziono strony do usunięcia");
    }

    if (existing.deletedAt) {
      return;
    }

    await ctx.db.patch(args.id, {
      deletedAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const restore = mutation({
  args: { id: v.id("pages") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("Nie znaleziono strony do przywrócenia");
    }

    await ctx.db.patch(args.id, {
      deletedAt: undefined,
      updatedAt: Date.now(),
    });
  },
});

export const seedDemo = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.query("pages").take(1);
    if (existing.length > 0) return { skipped: true };

    const now = Date.now();
    const demos = [
      {
        title: "O nas",
        slug: "o-nas",
        excerpt: "Poznaj redakcję Love Bydgoszcz — lokalny portal informacyjny z pasją do miasta.",
        content: `<h2>Kim jesteśmy?</h2><p>Love Bydgoszcz to niezależny portal informacyjny poświęcony Bydgoszczy i jej mieszkańcom. Tworzymy treści z pasją, rzetelnie i lokalnie.</p><h2>Nasza misja</h2><p>Chcemy być głosem Bydgoszczy — informować, inspirować i łączyć społeczność. Piszemy o tym, co ważne dla mieszkańców: od polityki miejskiej, przez kulturę, sport, aż po codzienne życie w mieście.</p><h2>Redakcja</h2><p>Nasz zespół tworzą dziennikarze, fotografowie i pasjonaci Bydgoszczy. Działamy lokalnie, myślimy globalnie.</p>`,
        status: "published" as const,
        pageType: "about" as const,
        isVisibleInMenu: true,
        isVisibleInFooter: true,
        order: 1,
        seoTitle: "O nas — Love Bydgoszcz",
        seoDescription: "Poznaj redakcję Love Bydgoszcz — lokalny portal informacyjny z pasją do miasta.",
        heroImage: undefined,
      },
      {
        title: "Regulamin",
        slug: "regulamin",
        excerpt: "Regulamin korzystania z portalu Love Bydgoszcz.",
        content: `<h2>§1. Postanowienia ogólne</h2><p>Niniejszy regulamin określa zasady korzystania z portalu LoveBydgoszcz.pl, zwanego dalej „Portalem".</p><h2>§2. Użytkownicy</h2><p>Użytkownikiem Portalu jest każda osoba, która korzysta z jego zasobów. Korzystanie z Portalu jest równoznaczne z akceptacją niniejszego Regulaminu.</p><h2>§3. Prawa autorskie</h2><p>Wszelkie treści zamieszczone na Portalu, w tym teksty, zdjęcia i grafiki, są chronione prawem autorskim. Kopiowanie i rozpowszechnianie bez zgody redakcji jest zabronione.</p><h2>§4. Odpowiedzialność</h2><p>Redakcja dokłada wszelkich starań, aby informacje zamieszczone na Portalu były rzetelne i aktualne. Nie ponosimy odpowiedzialności za treści zamieszczane przez użytkowników w komentarzach.</p><h2>§5. Postanowienia końcowe</h2><p>Regulamin może ulec zmianie. O wszelkich zmianach użytkownicy będą informowani na stronie Portalu.</p>`,
        status: "published" as const,
        pageType: "legal" as const,
        isVisibleInMenu: false,
        isVisibleInFooter: true,
        order: 2,
        seoTitle: "Regulamin — Love Bydgoszcz",
        seoDescription: "Regulamin korzystania z portalu Love Bydgoszcz.",
        heroImage: undefined,
      },
      {
        title: "Polityka prywatności",
        slug: "polityka-prywatnosci",
        excerpt: "Informacje o przetwarzaniu danych osobowych w portalu Love Bydgoszcz.",
        content: `<h2>Administrator danych</h2><p>Administratorem danych osobowych jest redakcja portalu LoveBydgoszcz.pl z siedzibą w Bydgoszczy.</p><h2>Zakres zbieranych danych</h2><p>Portal zbiera dane osobowe wyłącznie w zakresie niezbędnym do świadczenia usług, w tym: adres e-mail przy rejestracji, dane podane dobrowolnie w formularzach kontaktowych.</p><h2>Cel przetwarzania</h2><p>Dane osobowe przetwarzane są w celu: świadczenia usług portalu, wysyłki newslettera (za zgodą użytkownika), odpowiedzi na zapytania kontaktowe.</p><h2>Prawa użytkownika</h2><p>Każdy użytkownik ma prawo do: dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania oraz przenoszenia danych.</p><h2>Kontakt</h2><p>W sprawach dotyczących ochrony danych osobowych prosimy o kontakt: redakcja@lovebydgoszcz.pl</p>`,
        status: "published" as const,
        pageType: "legal" as const,
        isVisibleInMenu: false,
        isVisibleInFooter: true,
        order: 3,
        seoTitle: "Polityka prywatności — Love Bydgoszcz",
        seoDescription: "Informacje o przetwarzaniu danych osobowych w portalu Love Bydgoszcz.",
        heroImage: undefined,
      },
    ];

    for (const page of demos) {
      const payload = buildPagePayload(page);
      await ensureUniqueSlug(ctx, payload.slug);
      await ctx.db.insert("pages", { ...payload, updatedAt: now });
    }

    return { created: demos.length };
  },
});