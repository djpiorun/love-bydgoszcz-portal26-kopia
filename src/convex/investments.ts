import { query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const investments = await ctx.db
      .query("investments")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    return investments;
  },
});

export const get = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const investment = await ctx.db
      .query("investments")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    return investment;
  },
});

export const byStatus = query({
  args: { status: v.union(
    v.literal("planowana"),
    v.literal("w_trakcie"),
    v.literal("zakonczona"),
    v.literal("wstrzymana"),
  ) },
  handler: async (ctx, args) => {
    const investments = await ctx.db
      .query("investments")
      .withIndex("by_status", (q) => q.eq("projectStatus", args.status))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    return investments;
  },
});

export const search = query({
  args: { searchTerm: v.string() },
  handler: async (ctx, args) => {
    if (!args.searchTerm || args.searchTerm.length < 2) {
      return [];
    }

    const results = await ctx.db
      .query("investments")
      .withSearchIndex("search_name", (q) => q.search("projectName", args.searchTerm))
      .take(20);

    return results;
  },
});
