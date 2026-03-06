import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

export const CATEGORIES = {
  MIASTO: "miasto",
  ROZRYWKA: "rozrywka",
  KULTURA: "kultura",
  BIZNES: "biznes",
  GASTRONOMIA: "gastronomia",
  BYDGOSZCZANIE: "bydgoszczanie",
} as const;

export const categoryValidator = v.union(
  v.literal(CATEGORIES.MIASTO),
  v.literal(CATEGORIES.ROZRYWKA),
  v.literal(CATEGORIES.KULTURA),
  v.literal(CATEGORIES.BIZNES),
  v.literal(CATEGORIES.GASTRONOMIA),
  v.literal(CATEGORIES.BYDGOSZCZANIE),
);

const schema = defineSchema(
  {
    ...authTables,

    users: defineTable({
      name: v.optional(v.string()),
      image: v.optional(v.string()),
      email: v.optional(v.string()),
      emailVerificationTime: v.optional(v.number()),
      isAnonymous: v.optional(v.boolean()),
      role: v.optional(roleValidator),
    }).index("email", ["email"]),

    articles: defineTable({
      title: v.string(),
      excerpt: v.string(),
      content: v.string(),
      category: categoryValidator,
      imageUrl: v.optional(v.string()),
      author: v.string(),
      publishedAt: v.number(),
      featured: v.optional(v.boolean()),
      isPatronage: v.optional(v.boolean()),
      tags: v.optional(v.array(v.string())),
      hideInReels: v.optional(v.boolean()),
      likes: v.optional(v.number()),
      personName: v.optional(v.string()),
    })
      .index("by_category", ["category"])
      .index("by_featured", ["featured"])
      .index("by_publishedAt", ["publishedAt"])
      .index("by_author", ["author"])
      .index("by_isPatronage", ["isPatronage"])
      .searchIndex("search_title", { searchField: "title" }),

    events: defineTable({
      title: v.string(),
      description: v.string(),
      category: categoryValidator,
      imageUrl: v.optional(v.string()),
      location: v.string(),
      startDate: v.number(),
      endDate: v.optional(v.number()),
      price: v.optional(v.string()),
      organizer: v.optional(v.string()),
      featured: v.optional(v.boolean()),
    })
      .index("by_category", ["category"])
      .index("by_startDate", ["startDate"])
      .index("by_featured", ["featured"])
      .searchIndex("search_title", { searchField: "title" }),

    newsletter: defineTable({
      email: v.string(),
      subscribedAt: v.number(),
    }).index("by_email", ["email"]),

    comments: defineTable({
      targetId: v.string(),
      targetType: v.string(),
      authorName: v.string(),
      content: v.string(),
      createdAt: v.number(),
      likes: v.number(),
      status: v.optional(v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected"))),
    }).index("by_target", ["targetId", "targetType"]),

    stories: defineTable({
      title: v.string(),
      coverImage: v.string(),
      author: v.string(),
      items: v.array(
        v.object({
          type: v.union(v.literal("image"), v.literal("video")),
          url: v.string(),
          duration: v.optional(v.number()),
          text: v.optional(v.string()),
          link: v.optional(v.string()),
        })
      ),
      isActive: v.boolean(),
      createdAt: v.number(),
    }).index("by_isActive", ["isActive"]),

    settings: defineTable({
      portalName: v.string(),
      seoDescription: v.string(),
      contactEmail: v.string(),
      contactPhone: v.string(),
      contactAddress: v.string(),
      facebookUrl: v.string(),
      instagramUrl: v.string(),
      youtubeUrl: v.string(),
      twitterUrl: v.string(),
    }),
  },
  {
    schemaValidation: false,
  },
);

export default schema;