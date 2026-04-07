import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {
    targetId: v.string(),
    targetType: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("comments")
      .withIndex("by_target", (q) =>
        q.eq("targetId", args.targetId).eq("targetType", args.targetType)
      )
      .order("desc")
      .take(200);
  },
});

export const create = mutation({
  args: {
    targetId: v.string(),
    targetType: v.string(),
    authorName: v.string(),
    content: v.string(),
    parentId: v.optional(v.id("comments")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("comments", {
      targetId: args.targetId,
      targetType: args.targetType,
      authorName: args.authorName,
      content: args.content,
      createdAt: Date.now(),
      likes: 0,
      status: "approved",
      parentId: args.parentId,
    });
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("comments"),
    status: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || (user.role !== "admin" && user.role !== "member")) throw new Error("Unauthorized");
    await ctx.db.patch(args.id, { status: args.status });
  },
});

export const like = mutation({
  args: {
    id: v.id("comments"),
  },
  handler: async (ctx, args) => {
    const comment = await ctx.db.get(args.id);
    if (comment) {
      await ctx.db.patch(args.id, { likes: comment.likes + 1 });
    }
  },
});

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("comments").order("desc").take(100);
  },
});

export const remove = mutation({
  args: { id: v.id("comments") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const user = await ctx.db.get(userId);
    if (!user || (user.role !== "admin" && user.role !== "member")) throw new Error("Unauthorized");
    await ctx.db.delete(args.id);
  },
});

export const countByTarget = query({
  args: {
    targetId: v.string(),
    targetType: v.string(),
  },
  handler: async (ctx, args) => {
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_target", (q) =>
        q.eq("targetId", args.targetId).eq("targetType", args.targetType)
      )
      .filter((q) => q.eq(q.field("status"), "approved"))
      .take(1000);
    return comments.length;
  },
});