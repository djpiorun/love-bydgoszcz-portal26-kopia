import { query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const politicians = await ctx.db
      .query("politicians")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    return politicians;
  },
});

export const get = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const politician = await ctx.db
      .query("politicians")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    return politician;
  },
});

export const byParty = query({
  args: { party: v.string() },
  handler: async (ctx, args) => {
    const politicians = await ctx.db
      .query("politicians")
      .withIndex("by_party", (q) => q.eq("party", args.party))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    return politicians;
  },
});

export const search = query({
  args: { searchTerm: v.string() },
  handler: async (ctx, args) => {
    if (!args.searchTerm || args.searchTerm.length < 2) {
      return [];
    }

    const results = await ctx.db
      .query("politicians")
      .withSearchIndex("search_name", (q) => q.search("fullName", args.searchTerm))
      .take(20);

    return results;
  },
});
