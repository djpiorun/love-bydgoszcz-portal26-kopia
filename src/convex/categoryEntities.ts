import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Category entities management
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("category_entities").take(500);
  },
});

export const byCategory = query({
  args: { categoryKey: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("category_entities")
      .withIndex("by_category", (q) => q.eq("categoryKey", args.categoryKey))
      .take(200);
  },
});

export const byCategoryAndType = query({
  args: { categoryKey: v.string(), entityType: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("category_entities")
      .withIndex("by_category_entity_type", (q) => q.eq("categoryKey", args.categoryKey).eq("entityType", args.entityType))
      .take(100);
  },
});

export const byIds = query({
  args: { ids: v.array(v.string()) },
  handler: async (ctx, args) => {
    const items = await Promise.all(
      args.ids.map(async (id) => {
        const normalizedId = ctx.db.normalizeId("category_entities", id);
        return normalizedId ? await ctx.db.get(normalizedId) : null;
      }),
    );
    return items.filter(Boolean);
  },
});

export const save = mutation({
  args: {
    id: v.optional(v.id("category_entities")),
    categoryKey: v.string(),
    entityType: v.string(),
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
    icon: v.optional(v.string()),
    parentId: v.optional(v.id("category_entities")),
    externalRef: v.optional(v.string()),
    metadata: v.optional(v.string()),
    isActive: v.boolean(),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...data } = args;
    if (id) {
      await ctx.db.patch(id, data);
      return id;
    }
    return await ctx.db.insert("category_entities", data);
  },
});

export const remove = mutation({
  args: { id: v.id("category_entities") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
