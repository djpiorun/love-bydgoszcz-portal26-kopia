import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("settings").first();
  },
});

export const save = mutation({
  args: {
    portalName: v.string(),
    seoDescription: v.string(),
    contactEmail: v.string(),
    contactPhone: v.string(),
    contactAddress: v.string(),
    footerDescription: v.optional(v.string()),
    footerLocationLine1: v.optional(v.string()),
    footerLocationLine2: v.optional(v.string()),
    footerBottomNote: v.optional(v.string()),
    facebookUrl: v.string(),
    instagramUrl: v.string(),
    youtubeUrl: v.string(),
    twitterUrl: v.string(),
    r2Enabled: v.optional(v.boolean()),
    r2AccountId: v.optional(v.string()),
    r2AccessKeyId: v.optional(v.string()),
    r2SecretAccessKey: v.optional(v.string()),
    r2BucketName: v.optional(v.string()),
    r2PublicBaseUrl: v.optional(v.string()),
    mediaMaxWidth: v.optional(v.number()),
    mediaQuality: v.optional(v.number()),
    mediaConvertToWebp: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("settings").first();
    if (existing) {
      await ctx.db.patch(existing._id, args);
    } else {
      await ctx.db.insert("settings", args);
    }
  },
});

export const getMediaConfig = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db.query("settings").first();
    return {
      r2Enabled: !!settings?.r2Enabled,
      mediaMaxWidth: settings?.mediaMaxWidth ?? 1600,
      mediaQuality: settings?.mediaQuality ?? 82,
      mediaConvertToWebp: settings?.mediaConvertToWebp ?? true,
    };
  },
});

export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("category_settings").withIndex("by_order").collect();
    if (categories.length === 0) {
      // Return defaults if none exist
      return [
        { key: "miasto", label: "Miasto", color: "#3b82f6", order: 1, isActive: true, isDefault: true },
        { key: "rozrywka", label: "Rozrywka", color: "#8b5cf6", order: 2, isActive: true, isDefault: true },
        { key: "kultura", label: "Kultura", color: "#ec4899", order: 3, isActive: true, isDefault: true },
        { key: "biznes", label: "Biznes", color: "#f59e0b", order: 4, isActive: true, isDefault: true },
        { key: "gastronomia", label: "Gastronomia", color: "#10b981", order: 5, isActive: true, isDefault: true },
        { key: "bydgoszczanie", label: "Bydgoszczanie", color: "#f43f5e", order: 6, isActive: true, isDefault: true },
        { key: "medyczna", label: "Medyczna Bydgoszcz", color: "#14b8a6", order: 7, isActive: true, isDefault: true },
      ];
    }
    return categories;
  },
});

export const saveCategory = mutation({
  args: {
    id: v.optional(v.id("category_settings")),
    key: v.string(),
    label: v.string(),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
    icon: v.optional(v.string()),
    order: v.number(),
    isActive: v.boolean(),
    isDefault: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...data } = args;
    if (id) {
      await ctx.db.patch(id, data);
    } else {
      await ctx.db.insert("category_settings", data);
    }
  },
});

export const deleteCategory = mutation({
  args: { id: v.id("category_settings") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const seedDefaultCategories = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("category_settings").take(1);
    if (existing.length > 0) return;
    const defaults = [
      { key: "miasto", label: "Miasto", color: "#3b82f6", order: 1, isActive: true, isDefault: true },
      { key: "rozrywka", label: "Rozrywka", color: "#8b5cf6", order: 2, isActive: true, isDefault: true },
      { key: "kultura", label: "Kultura", color: "#ec4899", order: 3, isActive: true, isDefault: true },
      { key: "biznes", label: "Biznes", color: "#f59e0b", order: 4, isActive: true, isDefault: true },
      { key: "gastronomia", label: "Gastronomia", color: "#10b981", order: 5, isActive: true, isDefault: true },
      { key: "bydgoszczanie", label: "Bydgoszczanie", color: "#f43f5e", order: 6, isActive: true, isDefault: true },
      { key: "medyczna", label: "Medyczna Bydgoszcz", color: "#14b8a6", order: 7, isActive: true, isDefault: true },
    ];
    for (const cat of defaults) {
      await ctx.db.insert("category_settings", cat);
    }
  },
});
