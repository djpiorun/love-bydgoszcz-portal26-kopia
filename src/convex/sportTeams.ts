import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const teams = await ctx.db
      .query("sport_teams")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    return teams;
  },
});

export const get = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const team = await ctx.db
      .query("sport_teams")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    return team;
  },
});

export const bySportType = query({
  args: { sportType: v.union(
    v.literal("pilka_nozna"),
    v.literal("zuzel"),
    v.literal("siatkowka"),
    v.literal("inne"),
  ) },
  handler: async (ctx, args) => {
    const teams = await ctx.db
      .query("sport_teams")
      .withIndex("by_sportType", (q) => q.eq("sportType", args.sportType))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    return teams;
  },
});

export const byIds = query({
  args: { ids: v.array(v.string()) },
  handler: async (ctx, args) => {
    const items = await Promise.all(
      args.ids.map(async (id) => {
        const normalizedId = ctx.db.normalizeId("sport_teams", id);
        return normalizedId ? await ctx.db.get(normalizedId) : null;
      }),
    );

    return items.filter(Boolean);
  },
});

export const search = query({
  args: { searchTerm: v.string() },
  handler: async (ctx, args) => {
    if (!args.searchTerm || args.searchTerm.length < 2) {
      return [];
    }

    const results = await ctx.db
      .query("sport_teams")
      .withSearchIndex("search_name", (q) => q.search("name", args.searchTerm))
      .take(20);

    return results;
  },
});

export const save = mutation({
  args: {
    id: v.optional(v.id("sport_teams")),
    name: v.string(),
    shortName: v.optional(v.string()),
    slug: v.string(),
    logo: v.optional(v.string()),
    primaryColor: v.optional(v.string()),
    secondaryColor: v.optional(v.string()),
    sportType: v.union(
      v.literal("pilka_nozna"),
      v.literal("zuzel"),
      v.literal("siatkowka"),
      v.literal("inne"),
    ),
    league: v.optional(v.string()),
    city: v.optional(v.string()),
    stadium: v.optional(v.string()),
    founded: v.optional(v.string()),
    website: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...data } = args;
    if (id) {
      await ctx.db.patch(id, data);
      return id;
    }
    return await ctx.db.insert("sport_teams", data);
  },
});

export const remove = mutation({
  args: { id: v.id("sport_teams") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
