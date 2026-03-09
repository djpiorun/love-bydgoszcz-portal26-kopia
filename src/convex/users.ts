import { getAuthUserId } from "@convex-dev/auth/server";
import { query, mutation, QueryCtx } from "./_generated/server";
import { v } from "convex/values";

/**
 * Get the current signed in user. Returns null if the user is not signed in.
 * Usage: const signedInUser = await ctx.runQuery(api.authHelpers.currentUser);
 * THIS FUNCTION IS READ-ONLY. DO NOT MODIFY.
 */
export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);

    if (user === null) {
      return null;
    }

    return user;
  },
});

/**
 * Use this function internally to get the current user data. Remember to handle the null user case.
 * @param ctx
 * @returns
 */
export const getCurrentUser = async (ctx: QueryCtx) => {
  const userId = await getAuthUserId(ctx);
  if (userId === null) {
    return null;
  }
  return await ctx.db.get(userId);
};

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("users").order("desc").take(100);
  },
});

export const updateRole = mutation({
  args: {
    id: v.id("users"),
    role: v.union(v.literal("admin"), v.literal("user"), v.literal("member")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || user.role !== "admin") throw new Error("Unauthorized");
    
    await ctx.db.patch(args.id, { role: args.role });
  },
});

export const update = mutation({
  args: {
    id: v.id("users"),
    name: v.optional(v.string()),
    slug: v.optional(v.string()),
    email: v.optional(v.string()),
    role: v.union(v.literal("admin"), v.literal("user"), v.literal("member")),
    image: v.optional(v.string()),
    subtitle: v.optional(v.string()),
    status: v.optional(v.string()),
    description: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    facebookUrl: v.optional(v.string()),
    instagramUrl: v.optional(v.string()),
    twitterUrl: v.optional(v.string()),
    websiteUrl: v.optional(v.string()),
    coverImage: v.optional(v.string()),
    isLoveBydgoszczTeam: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || user.role !== "admin") throw new Error("Unauthorized");
    
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const getByName = query({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("name", (q) => q.eq("name", args.name))
      .first();
  },
});

export const getBySlugOrName = query({
  args: { identifier: v.string() },
  handler: async (ctx, args) => {
    const bySlug = await ctx.db
      .query("users")
      .withIndex("slug", (q) => q.eq("slug", args.identifier))
      .first();
    if (bySlug) return bySlug;

    const decoded = decodeURIComponent(args.identifier);
    const byName = await ctx.db
      .query("users")
      .withIndex("name", (q) => q.eq("name", decoded))
      .first();
      
    if (byName) return byName;
    
    // Fallback: search all users and match name case-insensitively with spaces
    const allUsers = await ctx.db.query("users").collect();
    const targetName = decoded.toLowerCase().replace(/-/g, ' ');
    return allUsers.find(u => u.name?.toLowerCase() === targetName) || null;
  },
});

export const getAuthors = query({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    return users.filter(u => u.name);
  }
});

export const remove = mutation({
  args: { id: v.id("users") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || user.role !== "admin") throw new Error("Unauthorized");
    
    await ctx.db.delete(args.id);
  },
});

export const makeBartekAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await ctx.db.query("users").withIndex("email", q => q.eq("email", "bartek@cooltura.pl")).first();
    if (user) {
      await ctx.db.patch(user._id, { role: "admin" });
    }
  }
});