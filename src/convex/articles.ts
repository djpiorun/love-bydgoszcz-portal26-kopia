import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { categoryValidator } from "./schema";
import { paginationOptsValidator } from "convex/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const get = query({
  args: { id: v.id("articles") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const search = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("articles")
      .withSearchIndex("search_title", (q) => q.search("title", args.query))
      .take(10);
  },
});

export const list = query({
  args: {
    category: v.optional(categoryValidator),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;
    if (args.category) {
      return await ctx.db
        .query("articles")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .order("desc")
        .take(limit);
    }
    return await ctx.db
      .query("articles")
      .withIndex("by_publishedAt")
      .order("desc")
      .take(limit);
  },
});

export const getFeatured = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("articles")
      .withIndex("by_featured", (q) => q.eq("featured", true))
      .order("desc")
      .take(5);
  },
});

export const getLatest = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("articles")
      .withIndex("by_publishedAt")
      .order("desc")
      .take(args.limit ?? 6);
  },
});

export const getPatronages = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("articles")
      .withIndex("by_isPatronage", (q) => q.eq("isPatronage", true))
      .order("desc")
      .take(args.limit ?? 5);
  },
});

export const getReels = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const articles = await ctx.db
      .query("articles")
      .withIndex("by_publishedAt")
      .order("desc")
      .take(args.limit ?? 50);
    return articles.filter(a => !a.hideInReels);
  },
});

export const listPaginated = query({
  args: {
    category: v.optional(categoryValidator),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    if (args.category) {
      return await ctx.db
        .query("articles")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .order("desc")
        .paginate(args.paginationOpts);
    }
    return await ctx.db
      .query("articles")
      .withIndex("by_publishedAt")
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const getByAuthor = query({
  args: {
    author: v.string(),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("articles")
      .withIndex("by_author", (q) => q.eq("author", args.author))
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("articles").order("desc").collect();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    excerpt: v.string(),
    content: v.string(),
    category: categoryValidator,
    imageUrl: v.optional(v.string()),
    author: v.string(),
    publishedAt: v.number(),
    featured: v.optional(v.boolean()),
    isPatronage: v.optional(v.boolean()),
    tags: v.optional(v.array(v.string())),
    hideInReels: v.optional(v.boolean()),
    personName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || (user.role !== "admin" && user.role !== "member")) throw new Error("Unauthorized");
    return await ctx.db.insert("articles", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("articles"),
    title: v.optional(v.string()),
    excerpt: v.optional(v.string()),
    content: v.optional(v.string()),
    category: v.optional(categoryValidator),
    imageUrl: v.optional(v.string()),
    author: v.optional(v.string()),
    publishedAt: v.optional(v.number()),
    featured: v.optional(v.boolean()),
    isPatronage: v.optional(v.boolean()),
    tags: v.optional(v.array(v.string())),
    hideInReels: v.optional(v.boolean()),
    likes: v.optional(v.number()),
    personName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || (user.role !== "admin" && user.role !== "member")) throw new Error("Unauthorized");
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("articles") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || (user.role !== "admin" && user.role !== "member")) throw new Error("Unauthorized");
    await ctx.db.delete(args.id);
  },
});

export const updateLike = mutation({
  args: { id: v.id("articles"), isLiked: v.boolean() },
  handler: async (ctx, args) => {
    const article = await ctx.db.get(args.id);
    if (!article) return;
    const currentLikes = article.likes ?? 0;
    const newLikes = args.isLiked ? currentLikes + 1 : Math.max(0, currentLikes - 1);
    await ctx.db.patch(args.id, { likes: newLikes });
  }
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const getFileUrl = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("articles").take(1);
    if (existing.length > 0) return;

    const now = Date.now();
    const day = 86400000;

    const articles = [
      {
        title: "Kompozytor, który uratował Filharmonię",
        excerpt: "Poznaj historię bydgoskiego kompozytora, którego twórczość przyciągnęła tłumy do lokalnej filharmonii i odmieniła jej losy.",
        content: "Pawbeats, a właściwie Marcin Pawłowski, to bydgoski kompozytor i producent muzyczny, który swoimi innowacyjnymi projektami łączącymi muzykę klasyczną z rozrywkową, przyciągnął nową publiczność do Filharmonii Pomorskiej.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1516280440502-65f536af1200?w=800&q=80",
        author: "Redakcja Love Bydgoszcz",
        publishedAt: now - 12 * 3600000,
        featured: true,
        tags: ["muzyka", "wywiad", "sylwetki"],
        personName: "Pawbeats",
      },
      {
        title: "Bydgoszcz w czołówce polskich miast smart city",
        excerpt: "Miasto inwestuje w nowoczesne technologie zarządzania ruchem i infrastrukturą miejską.",
        content: "Bydgoszcz konsekwentnie realizuje strategię smart city, wdrażając inteligentne systemy zarządzania ruchem, oświetlenie LED oraz platformy cyfrowe dla mieszkańców.",
        category: "miasto" as const,
        imageUrl: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80",
        author: "Redakcja Love Bydgoszcz",
        publishedAt: now - day,
        featured: true,
        isPatronage: true,
        tags: ["smart city", "technologia", "inwestycje"],
      },
      {
        title: "Festiwal Muzyczny nad Brdą – program ogłoszony!",
        excerpt: "Największy letni festiwal muzyczny w Bydgoszczy powraca z gwiazdorską obsadą.",
        content: "Tegoroczna edycja Festiwalu Muzycznego nad Brdą zapowiada się wyjątkowo. Na scenie pojawią się artyści z całej Polski i Europy.",
        category: "rozrywka" as const,
        imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80",
        author: "Kultura Bydgoszcz",
        publishedAt: now - 2 * day,
        featured: true,
        isPatronage: true,
        tags: ["festiwal", "muzyka", "lato"],
      },
      {
        title: "Opera Nova – nowy sezon artystyczny",
        excerpt: "Bydgoska Opera Nova otwiera nowy sezon z ambitnymi premierami i gośćmi z zagranicy.",
        content: "Opera Nova w Bydgoszczy przygotowała wyjątkowy program na nowy sezon. Widzowie mogą spodziewać się premier operowych, baletowych i koncertów symfonicznych.",
        category: "kultura" as const,
        imageUrl: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&q=80",
        author: "Kultura Bydgoszcz",
        publishedAt: now - 3 * day,
        featured: false,
        tags: ["opera", "kultura", "teatr"],
      },
      {
        title: "Nowe centrum biznesowe przy ul. Fordońskiej",
        excerpt: "Kolejna inwestycja biurowa zmienia oblicze bydgoskiego rynku nieruchomości komercyjnych.",
        content: "Przy ulicy Fordońskiej powstaje nowoczesne centrum biznesowe klasy A, które zaoferuje ponad 15 000 m² powierzchni biurowej.",
        category: "biznes" as const,
        imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80",
        author: "Biznes Bydgoszcz",
        publishedAt: now - 4 * day,
        featured: false,
        tags: ["biznes", "nieruchomości", "inwestycje"],
      },
      {
        title: "Najlepsze restauracje w Bydgoszczy 2024",
        excerpt: "Przewodnik po najciekawszych miejscach kulinarnych w mieście – od tradycyjnej kuchni po fusion.",
        content: "Bydgoszcz ma coraz bogatszą scenę gastronomiczną. Prezentujemy ranking najlepszych restauracji, które warto odwiedzić w tym roku.",
        category: "gastronomia" as const,
        imageUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
        author: "Smaki Bydgoszczy",
        publishedAt: now - 5 * day,
        featured: true,
        tags: ["restauracje", "jedzenie", "przewodnik"],
      },
      {
        title: "Rewitalizacja Wyspy Młyńskiej zakończona",
        excerpt: "Historyczna Wyspa Młyńska odzyskała dawny blask po gruntownej rewitalizacji.",
        content: "Wyspa Młyńska, jedno z najpiękniejszych miejsc w Bydgoszczy, przeszła kompleksową rewitalizację. Nowe ścieżki, oświetlenie i zieleń przyciągają mieszkańców i turystów.",
        category: "miasto" as const,
        imageUrl: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800&q=80",
        author: "Redakcja Love Bydgoszcz",
        publishedAt: now - 6 * day,
        featured: false,
        tags: ["rewitalizacja", "wyspa", "turystyka"],
      },
      {
        title: "Kawiarnie z klimatem – odkryj ukryte perełki",
        excerpt: "Bydgoszcz ma wiele urokliwych kawiarni, które warto odwiedzić w wolny weekend.",
        content: "Od klimatycznych kamienic Starego Miasta po nowoczesne lokale przy Brdzie – bydgoskie kawiarnie oferują wyjątkowe doświadczenia.",
        category: "gastronomia" as const,
        imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80",
        author: "Smaki Bydgoszczy",
        publishedAt: now - 7 * day,
        featured: false,
        tags: ["kawiarnie", "kawa", "weekend"],
      },
      {
        title: "Muzeum Okręgowe – nowa wystawa stała",
        excerpt: "Muzeum Okręgowe im. Leona Wyczółkowskiego otwiera nową wystawę poświęconą historii Bydgoszczy.",
        content: "Nowa wystawa stała w Muzeum Okręgowym prezentuje historię Bydgoszczy od średniowiecza do współczesności w nowoczesnej, multimedialnej formie.",
        category: "kultura" as const,
        imageUrl: "https://images.unsplash.com/photo-1554907984-15263bfd63bd?w=800&q=80",
        author: "Kultura Bydgoszcz",
        publishedAt: now - 8 * day,
        featured: false,
        tags: ["muzeum", "historia", "wystawa"],
      },
    ];

    for (const article of articles) {
      await ctx.db.insert("articles", article);
    }
  },
});

export const fixPatronageData = mutation({
  args: {},
  handler: async (ctx) => {
    const articles = await ctx.db.query("articles").order("desc").take(10);
    // Set first 3 articles as patronage
    for (let i = 0; i < 3; i++) {
      if (articles[i]) {
        await ctx.db.patch(articles[i]._id, { isPatronage: true });
      }
    }
  }
});