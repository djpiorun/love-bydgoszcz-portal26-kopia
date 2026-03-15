import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { articlePollValidator, articleQuizValidator, categoryValidator } from "./schema";
import { paginationOptsValidator } from "convex/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const get = query({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const normalizedId = ctx.db.normalizeId("articles", args.id);
    if (!normalizedId) return null;
    return await ctx.db.get(normalizedId);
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
    const articles = await ctx.db
      .query("articles")
      .withIndex("by_featured", (q) => q.eq("featured", true))
      .order("desc")
      .take(20);
    return articles.filter(a => a.status === "published" || a.status === undefined).slice(0, 5);
  },
});

export const getLatest = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 6;
    const articles = await ctx.db
      .query("articles")
      .withIndex("by_publishedAt")
      .order("desc")
      .take(limit * 3);
    return articles.filter(a => a.status === "published" || a.status === undefined).slice(0, limit);
  },
});

export const getPatronages = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 5;
    const articles = await ctx.db
      .query("articles")
      .withIndex("by_isPatronage", (q) => q.eq("isPatronage", true))
      .order("desc")
      .take(limit * 3);
    return articles.filter(a => a.status === "published" || a.status === undefined).slice(0, limit);
  },
});

export const getReels = query({
  args: { 
    limit: v.optional(v.number()),
    category: v.optional(categoryValidator)
  },
  handler: async (ctx, args) => {
    let articles;
    if (args.category) {
      articles = await ctx.db
        .query("articles")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .order("desc")
        .take(args.limit ?? 50);
    } else {
      articles = await ctx.db
        .query("articles")
        .withIndex("by_publishedAt")
        .order("desc")
        .take(args.limit ?? 50);
    }
    return articles.filter(a => !a.hideInReels && (a.status === "published" || a.status === undefined));
  },
});

export const listPaginated = query({
  args: {
    category: v.optional(categoryValidator),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    if (args.category) {
      const result = await ctx.db
        .query("articles")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .order("desc")
        .paginate(args.paginationOpts);
      return { ...result, page: result.page.filter(a => a.status === "published" || a.status === undefined) };
    }
    const result = await ctx.db
      .query("articles")
      .withIndex("by_publishedAt")
      .order("desc")
      .paginate(args.paginationOpts);
    return { ...result, page: result.page.filter(a => a.status === "published" || a.status === undefined) };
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

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("articles")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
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
    coauthor: v.optional(v.string()),
    coauthor2: v.optional(v.string()),
    coauthor3: v.optional(v.string()),
    publishedAt: v.number(),
    featured: v.optional(v.boolean()),
    isPatronage: v.optional(v.boolean()),
    tags: v.optional(v.array(v.string())),
    hideInReels: v.optional(v.boolean()),
    personName: v.optional(v.string()),
    sourceName: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    expertQuote: v.optional(v.string()),
    slug: v.optional(v.string()),
    articleType: v.optional(v.union(
      v.literal("news"),
      v.literal("interview"),
      v.literal("dialog"),
      v.literal("report"),
      v.literal("analysis"),
      v.literal("press_release"),
      v.literal("opinion"),
      v.literal("sponsored"),
      v.literal("quiz"),
    )),
    status: v.optional(v.union(
      v.literal("draft"),
      v.literal("published"),
      v.literal("scheduled"),
      v.literal("archived"),
      v.literal("template"),
      v.literal("preview"),
    )),
    layout: v.optional(v.union(
      v.literal("standard"),
      v.literal("wide"),
      v.literal("fullwidth"),
      v.literal("magazine"),
      v.literal("minimal"),
      v.literal("hero"),
    )),
    partnerName: v.optional(v.string()),
    partnerUrl: v.optional(v.string()),
    partnerLogoUrl: v.optional(v.string()),
    partnerLabel: v.optional(v.string()),
    seoTitle: v.optional(v.string()),
    seoDescription: v.optional(v.string()),
    allowComments: v.optional(v.boolean()),
    showUpdates: v.optional(v.boolean()),
    labelUrgent: v.optional(v.boolean()),
    labelImportant: v.optional(v.boolean()),
    labelOurNews: v.optional(v.boolean()),
    labelMustKnow: v.optional(v.boolean()),
    labelAuthorArticle: v.optional(v.boolean()),
    label18Plus: v.optional(v.boolean()),
    bibliography: v.optional(v.string()),
    sources: v.optional(v.string()),
    footerInfo: v.optional(v.string()),
    sourceFromContact: v.optional(v.string()),
    skipHomepage: v.optional(v.boolean()),
    graphicsLayout: v.optional(v.string()),
    categoryLayout: v.optional(v.string()),
    authorFooterStyle: v.optional(v.union(
      v.literal("graphic"),
      v.literal("business"),
      v.literal("classic"),
      v.literal("none"),
    )),
    poll: v.optional(articlePollValidator),
    quiz: v.optional(articleQuizValidator),
    corrector: v.optional(v.string()),
    publisher: v.optional(v.string()),
    articleElements: v.optional(v.array(v.object({
      id: v.string(),
      label: v.string(),
      icon: v.string(),
      enabled: v.boolean(),
      locked: v.boolean(),
    }))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || (user.role !== "admin" && user.role !== "member")) throw new Error("Unauthorized");

    // Auto-generate slug from title if not provided
    let slug = args.slug;
    if (!slug && args.title) {
      slug = args.title
        .toLowerCase()
        .replace(/[ąćęłńóśźż]/g, (c) => ({ ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" }[c] ?? c))
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
      // Ensure uniqueness with counter
      let counter = 2;
      let candidateSlug = slug!;
      while (true) {
        const existing = await ctx.db.query("articles").withIndex("by_slug", (q) => q.eq("slug", candidateSlug)).unique();
        if (!existing) { slug = candidateSlug; break; }
        candidateSlug = `${slug}-${counter}`;
        counter++;
      }
    }

    const articleId = await ctx.db.insert("articles", { ...args, slug });

    // Only auto-create update post for published articles
    if (args.status === "published" || args.status === undefined) {
      await ctx.db.insert("updates", {
        title: `Nowa Publikacja: ${args.title}`,
        description: args.excerpt,
        linkUrl: `/${slug || articleId}`,
        linkLabel: "Czytaj",
        category: args.category,
        publishedAt: Date.now(),
        author: args.author,
      });
    }

    return articleId;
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
    coauthor: v.optional(v.string()),
    coauthor2: v.optional(v.string()),
    coauthor3: v.optional(v.string()),
    corrector: v.optional(v.string()),
    publisher: v.optional(v.string()),
    publishedAt: v.optional(v.number()),
    featured: v.optional(v.boolean()),
    isPatronage: v.optional(v.boolean()),
    tags: v.optional(v.array(v.string())),
    hideInReels: v.optional(v.boolean()),
    likes: v.optional(v.number()),
    personName: v.optional(v.string()),
    sourceName: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    expertQuote: v.optional(v.string()),
    slug: v.optional(v.string()),
    articleType: v.optional(v.union(
      v.literal("news"),
      v.literal("interview"),
      v.literal("dialog"),
      v.literal("report"),
      v.literal("analysis"),
      v.literal("press_release"),
      v.literal("opinion"),
      v.literal("sponsored"),
      v.literal("quiz"),
    )),
    status: v.optional(v.union(
      v.literal("draft"),
      v.literal("published"),
      v.literal("scheduled"),
      v.literal("archived"),
      v.literal("template"),
      v.literal("preview"),
    )),
    layout: v.optional(v.union(
      v.literal("standard"),
      v.literal("wide"),
      v.literal("fullwidth"),
      v.literal("magazine"),
      v.literal("minimal"),
      v.literal("hero"),
    )),
    partnerName: v.optional(v.string()),
    partnerUrl: v.optional(v.string()),
    partnerLogoUrl: v.optional(v.string()),
    partnerLabel: v.optional(v.string()),
    seoTitle: v.optional(v.string()),
    seoDescription: v.optional(v.string()),
    allowComments: v.optional(v.boolean()),
    showUpdates: v.optional(v.boolean()),
    labelUrgent: v.optional(v.boolean()),
    labelImportant: v.optional(v.boolean()),
    labelOurNews: v.optional(v.boolean()),
    labelMustKnow: v.optional(v.boolean()),
    labelAuthorArticle: v.optional(v.boolean()),
    label18Plus: v.optional(v.boolean()),
    bibliography: v.optional(v.string()),
    sources: v.optional(v.string()),
    footerInfo: v.optional(v.string()),
    sourceFromContact: v.optional(v.string()),
    skipHomepage: v.optional(v.boolean()),
    graphicsLayout: v.optional(v.string()),
    categoryLayout: v.optional(v.string()),
    authorFooterStyle: v.optional(v.union(
      v.literal("graphic"),
      v.literal("business"),
      v.literal("classic"),
      v.literal("none"),
    )),
    poll: v.optional(articlePollValidator),
    quiz: v.optional(articleQuizValidator),
    articleElements: v.optional(v.array(v.object({
      id: v.string(),
      label: v.string(),
      icon: v.string(),
      enabled: v.boolean(),
      locked: v.boolean(),
    }))),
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

export const votePoll = mutation({
  args: {
    articleId: v.id("articles"),
    pollId: v.string(),
    voterKey: v.string(),
    selections: v.optional(v.array(v.string())),
    rating: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const article = await ctx.db.get(args.articleId);
    if (!article?.poll || article.poll.id !== args.pollId) {
      throw new Error("Ankieta nie istnieje");
    }

    const poll = article.poll;
    const now = Date.now();

    if (!poll.isVisible || !poll.isEnabled || poll.status === "hidden") {
      throw new Error("Ankieta jest ukryta");
    }
    if (poll.status === "ended" || (poll.endsAt !== undefined && poll.endsAt < now)) {
      throw new Error("Ankieta została zakończona");
    }
    if (poll.startsAt !== undefined && poll.startsAt > now) {
      throw new Error("Ankieta jeszcze się nie rozpoczęła");
    }

    const normalizedVoterKey = args.voterKey.trim();
    if (!normalizedVoterKey) {
      throw new Error("Brak identyfikatora głosującego");
    }

    if (poll.limitVoting) {
      const existingVote = await ctx.db
        .query("article_poll_votes")
        .withIndex("by_article_poll_voter", (q) =>
          q.eq("articleId", args.articleId).eq("pollId", args.pollId).eq("voterKey", normalizedVoterKey),
        )
        .first();
      if (existingVote) {
        throw new Error("Ten głos został już zapisany");
      }
    }

    const nextPoll = {
      ...poll,
      options: [...poll.options],
      totalVotes: poll.totalVotes ?? 0,
      ratingSum: poll.ratingSum ?? 0,
      ratingCount: poll.ratingCount ?? 0,
    };

    if (poll.type === "scale") {
      const rating = args.rating;
      if (rating === undefined) {
        throw new Error("Ocena jest wymagana");
      }
      const min = poll.scaleMin ?? 1;
      const max = poll.scaleMax ?? 5;
      if (rating < min || rating > max) {
        throw new Error("Ocena jest poza zakresem ankiety");
      }
      nextPoll.ratingSum = (nextPoll.ratingSum ?? 0) + rating;
      nextPoll.ratingCount = (nextPoll.ratingCount ?? 0) + 1;
      nextPoll.totalVotes += 1;
    } else {
      const selections = (args.selections ?? []).filter(Boolean);
      if (poll.type === "single" || poll.type === "yes_no") {
        if (selections.length !== 1) {
          throw new Error("Wybierz jedną odpowiedź");
        }
      }
      if (poll.type === "multiple") {
        const min = Math.max(1, poll.minChoices ?? 1);
        const max = Math.max(min, poll.maxChoices ?? poll.options.length);
        if (selections.length < min || selections.length > max) {
          throw new Error(`Wybierz od ${min} do ${max} odpowiedzi`);
        }
      }

      const validOptionIds = new Set(poll.options.map((option) => option.id));
      for (const selection of selections) {
        if (!validOptionIds.has(selection)) {
          throw new Error("Wybrano nieprawidłową odpowiedź");
        }
      }

      nextPoll.options = nextPoll.options.map((option) =>
        selections.includes(option.id)
          ? { ...option, votes: option.votes + 1 }
          : option,
      );
      nextPoll.totalVotes += 1;
    }

    await ctx.db.patch(args.articleId, { poll: nextPoll });
    await ctx.db.insert("article_poll_votes", {
      articleId: args.articleId,
      pollId: args.pollId,
      voterKey: normalizedVoterKey,
      selections: args.selections,
      rating: args.rating,
      createdAt: now,
    });

    return nextPoll;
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

export const getUpdates = query({
  args: { articleId: v.id("articles") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("article_updates")
      .withIndex("by_article", (q) => q.eq("articleId", args.articleId))
      .order("desc")
      .take(50);
  },
});

export const addUpdate = mutation({
  args: {
    articleId: v.id("articles"),
    title: v.string(),
    content: v.string(),
    author: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || (user.role !== "admin" && user.role !== "member")) throw new Error("Unauthorized");
    return await ctx.db.insert("article_updates", {
      ...args,
      publishedAt: Date.now(),
    });
  },
});

export const removeUpdate = mutation({
  args: { id: v.id("article_updates") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || (user.role !== "admin" && user.role !== "member")) throw new Error("Unauthorized");
    await ctx.db.delete(args.id);
  },
});

export const backfillSlugs = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || user.role !== "admin") throw new Error("Unauthorized");

    const articles = await ctx.db.query("articles").take(1000);
    let count = 0;
    for (const article of articles) {
      if (!article.slug) {
        let slug = article.title
          .toLowerCase()
          .replace(/[ąćęłńóśźż]/g, (c: string) => ({ ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" }[c] ?? c))
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 80);
        let counter = 2;
        let candidateSlug = slug;
        while (true) {
          const existing = await ctx.db.query("articles").withIndex("by_slug", (q) => q.eq("slug", candidateSlug)).first();
          if (!existing || existing._id === article._id) { slug = candidateSlug; break; }
          candidateSlug = `${slug}-${counter}`;
          counter++;
        }
        await ctx.db.patch(article._id, { slug });
        count++;
      }
    }
    return { updated: count };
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

export const seedBydgoszczanie = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const day = 86400000;

    const articles = [
      {
        title: "Mistrzyni olimpijska wraca do rodzinnego miasta",
        excerpt: "Po latach sukcesów na arenach międzynarodowych, wybitna wioślarka postanowiła założyć fundację wspierającą młode talenty w Bydgoszczy.",
        content: "Magdalena Fularczyk-Kozłowska, złota medalistka z Rio de Janeiro, ogłosiła start nowego projektu. Jej fundacja będzie pomagać młodym sportowcom z regionu w rozwijaniu ich pasji i kariery.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&q=80",
        author: "Redakcja Love Bydgoszcz",
        publishedAt: now - 1 * day,
        featured: true,
        tags: ["sport", "wioślarstwo", "fundacja"],
        personName: "Magdalena Fularczyk-Kozłowska",
      },
      {
        title: "Twórca globalnego hitu gamingowego",
        excerpt: "Poznaj historię programisty z Bydgoszczy, którego gra niezależna podbiła serca graczy na całym świecie.",
        content: "Michał Staniszewski, założyciel małego studia deweloperskiego w Bydgoszczy, stworzył grę, która w zaledwie miesiąc sprzedała się w milionie egzemplarzy. W wywiadzie opowiada o trudnych początkach i drodze na szczyt.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
        author: "Redakcja Love Bydgoszcz",
        publishedAt: now - 2 * day,
        featured: false,
        tags: ["gamedev", "technologie", "sukces"],
        personName: "Michał Staniszewski",
      },
      {
        title: "Kulinarna rewolucja na bydgoskim Śródmieściu",
        excerpt: "Młody szef kuchni po powrocie z Francji otwiera restaurację, która redefiniuje lokalne smaki.",
        content: "Jan Kowalski, po latach pracy w paryskich restauracjach z gwiazdkami Michelin, postanowił wrócić do Bydgoszczy. Jego nowe bistro łączy francuskie techniki z kujawskimi produktami.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80",
        author: "Smaki Bydgoszczy",
        publishedAt: now - 3 * day,
        featured: true,
        tags: ["gastronomia", "kuchnia", "biznes"],
        personName: "Jan Kowalski",
      },
      {
        title: "Innowatorka w dziedzinie medycyny",
        excerpt: "Bydgoska badaczka opracowała nowatorską metodę wczesnego wykrywania chorób neurodegeneracyjnych.",
        content: "Dr Anna Nowak z Uniwersytetu Mikołaja Kopernika w Bydgoszczy opublikowała przełomowe badania. Jej zespół stworzył algorytm AI, który analizuje skany mózgu z niespotykaną dotąd precyzją.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800&q=80",
        author: "Medyczna Bydgoszcz",
        publishedAt: now - 4 * day,
        featured: false,
        tags: ["medycyna", "nauka", "innowacje"],
        personName: "Dr Anna Nowak",
      },
      {
        title: "Artysta, który ożywia miejskie mury",
        excerpt: "Jego murale stały się nieodłącznym elementem krajobrazu Bydgoszczy. Kim jest tajemniczy twórca?",
        content: "Piotr 'Mural' Wiśniewski od lat tworzy wielkoformatowe obrazy na bydgoskich budynkach. Jego najnowsze dzieło na ulicy Gdańskiej przyciąga tłumy turystów i mieszkańców.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?w=800&q=80",
        author: "Kultura Bydgoszcz",
        publishedAt: now - 5 * day,
        featured: true,
        tags: ["sztuka", "street art", "kultura"],
        personName: "Piotr Wiśniewski",
      },
      {
        title: "Od lokalnego warsztatu do międzynarodowej marki",
        excerpt: "Historia bydgoskiego rzemieślnika, którego meble zdobią wnętrza w całej Europie.",
        content: "Tomasz Lewandowski zaczynał w małym garażu na Fordonie. Dziś jego firma zatrudnia ponad 100 osób i eksportuje unikalne, ręcznie robione meble do 20 krajów.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=800&q=80",
        author: "Biznes Bydgoszcz",
        publishedAt: now - 6 * day,
        featured: false,
        tags: ["biznes", "rzemiosło", "sukces"],
        personName: "Tomasz Lewandowski",
      },
      {
        title: "Głos młodego pokolenia aktywistów",
        excerpt: "Licealistka z Bydgoszczy organizuje największe w regionie akcje ekologiczne.",
        content: "Zuzanna Kamińska, 18-letnia uczennica jednego z bydgoskich liceów, udowadnia, że wiek nie ma znaczenia, gdy chce się zmieniać świat. Jej inicjatywa 'Czysta Brda' zgromadziła tysiące wolontariuszy.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800&q=80",
        author: "Redakcja Love Bydgoszcz",
        publishedAt: now - 7 * day,
        featured: false,
        tags: ["ekologia", "aktywizm", "młodzież"],
        personName: "Zuzanna Kamińska",
      },
      {
        title: "Wizjoner bydgoskiej architektury",
        excerpt: "Architekt, którego projekty zmieniają oblicze nowoczesnej Bydgoszczy.",
        content: "Marek Dąbrowski jest głównym projektantem kilku najbardziej rozpoznawalnych nowych budynków w mieście. W wywiadzie opowiada o swojej wizji zrównoważonego rozwoju urbanistycznego.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&q=80",
        author: "Miasto Bydgoszcz",
        publishedAt: now - 8 * day,
        featured: true,
        tags: ["architektura", "urbanistyka", "rozwój"],
        personName: "Marek Dąbrowski",
      },
      {
        title: "Mistrzyni fotografii portretowej",
        excerpt: "Jej zdjęcia bydgoszczan zdobywają nagrody na prestiżowych konkursach międzynarodowych.",
        content: "Katarzyna Wójcik potrafi uchwycić duszę człowieka na jednym zdjęciu. Jej najnowsza wystawa 'Twarze Bydgoszczy' w Młynach Rothera bije rekordy popularności.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1554046920-90dc20695352?w=800&q=80",
        author: "Kultura Bydgoszcz",
        publishedAt: now - 9 * day,
        featured: false,
        tags: ["fotografia", "sztuka", "wystawa"],
        personName: "Katarzyna Wójcik",
      },
      {
        title: "Pionier edukacji technologicznej",
        excerpt: "Nauczyciel z Bydgoszczy stworzył darmową platformę do nauki programowania dla dzieci.",
        content: "Adam Zieliński wierzy, że każde dziecko powinno mieć szansę na naukę kodowania. Jego platforma 'Koduj z Bydgoszczą' jest używana w szkołach w całej Polsce.",
        category: "bydgoszczanie" as const,
        imageUrl: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80",
        author: "Redakcja Love Bydgoszcz",
        publishedAt: now - 10 * day,
        featured: false,
        tags: ["edukacja", "technologie", "IT"],
        personName: "Adam Zieliński",
      }
    ];

    for (const article of articles) {
      await ctx.db.insert("articles", article);
    }
  }
});
