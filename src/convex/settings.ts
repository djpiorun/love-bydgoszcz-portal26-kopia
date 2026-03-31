import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { ADMIN_CATEGORY_DEFINITIONS } from "@/lib/adminCategories";

const categorySubitemValidator = v.object({
  key: v.string(),
  label: v.string(),
  description: v.optional(v.string()),
  isActive: v.optional(v.boolean()),
});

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
      return ADMIN_CATEGORY_DEFINITIONS.map((category, index) => ({
        key: category.value,
        label: category.label,
        description: category.description,
        color: category.color,
        type: category.type,
        routeSlug: category.routeSlug,
        subcategories: category.subcategories,
        order: index + 1,
        isActive: true,
        isDefault: true,
      }));
    }
    // Merge DB categories with ADMIN_CATEGORY_DEFINITIONS to ensure all categories are present
    const dbKeys = new Set(categories.map((c) => c.key));
    const missing = ADMIN_CATEGORY_DEFINITIONS
      .filter((def) => !dbKeys.has(def.value))
      .map((def, i) => ({
        key: def.value,
        label: def.label,
        description: def.description,
        color: def.color,
        type: def.type,
        routeSlug: def.routeSlug,
        subcategories: def.subcategories,
        order: categories.length + i + 1,
        isActive: true,
        isDefault: true,
      }));
    return [...categories, ...missing];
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
    type: v.optional(v.union(v.literal("basic"), v.literal("advanced"))),
    routeSlug: v.optional(v.string()),
    subcategories: v.optional(v.array(categorySubitemValidator)),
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
    const existing = await ctx.db.query("category_settings").collect();
    const existingKeys = new Set(existing.map((c) => c.key));
    const defaults = ADMIN_CATEGORY_DEFINITIONS.map((category, index) => ({
      key: category.value,
      label: category.label,
      description: category.description,
      color: category.color,
      type: category.type,
      routeSlug: category.routeSlug,
      subcategories: category.subcategories,
      order: index + 1,
      isActive: true,
      isDefault: true,
    }));
    let added = 0;
    for (const cat of defaults) {
      if (!existingKeys.has(cat.key)) {
        await ctx.db.insert("category_settings", cat);
        added++;
      }
    }
    return { added, total: defaults.length };
  },
});