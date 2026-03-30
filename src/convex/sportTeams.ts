import { query } from "./_generated/server";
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
