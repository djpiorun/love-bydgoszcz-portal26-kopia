import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Sport players management
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("sport_players")
      .filter((q) => q.eq(q.field("isActive"), true))
      .take(500);
  },
});

export const byTeam = query({
  args: { teamId: v.id("sport_teams") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("sport_players")
      .withIndex("by_team", (q) => q.eq("teamId", args.teamId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});

export const byIds = query({
  args: { ids: v.array(v.string()) },
  handler: async (ctx, args) => {
    const items = await Promise.all(
      args.ids.map(async (id) => {
        const normalizedId = ctx.db.normalizeId("sport_players", id);
        return normalizedId ? await ctx.db.get(normalizedId) : null;
      }),
    );

    return items.filter(Boolean);
  },
});

export const save = mutation({
  args: {
    id: v.optional(v.id("sport_players")),
    fullName: v.string(),
    slug: v.string(),
    teamId: v.optional(v.id("sport_teams")),
    teamName: v.optional(v.string()),
    sportType: v.union(
      v.literal("pilka_nozna"),
      v.literal("zuzel"),
      v.literal("siatkowka"),
      v.literal("inne"),
    ),
    number: v.optional(v.string()),
    position: v.optional(v.string()),
    photo: v.optional(v.string()),
    bio: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...data } = args;
    if (id) {
      await ctx.db.patch(id, data);
      return id;
    }
    return await ctx.db.insert("sport_players", data);
  },
});

export const remove = mutation({
  args: { id: v.id("sport_players") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
