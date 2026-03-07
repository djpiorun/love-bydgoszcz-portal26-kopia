import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getCampaigns = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_campaigns").order("desc").collect();
  },
});

export const createCampaign = mutation({
  args: {
    name: v.string(),
    partnerId: v.optional(v.string()),
    startDate: v.number(),
    endDate: v.number(),
    budget: v.optional(v.number()),
    status: v.union(v.literal("active"), v.literal("planned"), v.literal("finished"), v.literal("paused")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("ad_campaigns", args);
  },
});

export const updateCampaign = mutation({
  args: {
    id: v.id("ad_campaigns"),
    name: v.optional(v.string()),
    partnerId: v.optional(v.string()),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    budget: v.optional(v.number()),
    status: v.optional(v.union(v.literal("active"), v.literal("planned"), v.literal("finished"), v.literal("paused"))),
  },
  handler: async (ctx, args) => {
    const { id, ...rest } = args;
    return await ctx.db.patch(id, rest);
  },
});

export const deleteCampaign = mutation({
  args: { id: v.id("ad_campaigns") },
  handler: async (ctx, args) => {
    return await ctx.db.delete(args.id);
  },
});

export const getCreatives = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_creatives").order("desc").collect();
  },
});

export const createCreative = mutation({
  args: {
    name: v.string(),
    type: v.string(),
    content: v.optional(v.string()),
    targetUrl: v.optional(v.string()),
    campaignId: v.optional(v.string()),
    placements: v.optional(v.array(v.string())),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("ad_creatives", { ...args, views: 0, clicks: 0 });
  },
});

export const updateCreative = mutation({
  args: {
    id: v.id("ad_creatives"),
    name: v.optional(v.string()),
    type: v.optional(v.string()),
    content: v.optional(v.string()),
    targetUrl: v.optional(v.string()),
    campaignId: v.optional(v.string()),
    placements: v.optional(v.array(v.string())),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...rest } = args;
    return await ctx.db.patch(id, rest);
  },
});

export const deleteCreative = mutation({
  args: { id: v.id("ad_creatives") },
  handler: async (ctx, args) => {
    return await ctx.db.delete(args.id);
  },
});

export const getPartners = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_partners").order("desc").collect();
  },
});

export const createPartner = mutation({
  args: {
    name: v.string(),
    logoUrl: v.optional(v.string()),
    website: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("ad_partners", args);
  },
});

export const updatePartner = mutation({
  args: {
    id: v.id("ad_partners"),
    name: v.optional(v.string()),
    logoUrl: v.optional(v.string()),
    website: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...rest } = args;
    return await ctx.db.patch(id, rest);
  },
});

export const deletePartner = mutation({
  args: { id: v.id("ad_partners") },
  handler: async (ctx, args) => {
    return await ctx.db.delete(args.id);
  },
});

export const getInquiries = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_inquiries").order("desc").collect();
  },
});

export const updateInquiryStatus = mutation({
  args: {
    id: v.id("ad_inquiries"),
    status: v.union(v.literal("new"), v.literal("in_progress"), v.literal("finished")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.patch(args.id, { status: args.status });
  },
});

export const getPlacements = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_placements").order("desc").collect();
  },
});

export const createPlacement = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    dimensions: v.optional(v.string()),
    maxAds: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("ad_placements", args);
  },
});

export const updatePlacement = mutation({
  args: {
    id: v.id("ad_placements"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    dimensions: v.optional(v.string()),
    maxAds: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...rest } = args;
    return await ctx.db.patch(id, rest);
  },
});

export const deletePlacement = mutation({
  args: { id: v.id("ad_placements") },
  handler: async (ctx, args) => {
    return await ctx.db.delete(args.id);
  },
});

export const getDashboardStats = query({
  handler: async (ctx) => {
    const campaigns = await ctx.db.query("ad_campaigns").collect();
    const creatives = await ctx.db.query("ad_creatives").collect();
    const partners = await ctx.db.query("ad_partners").collect();
    
    const activeCampaigns = campaigns.filter(c => c.status === "active").length;
    const totalViews = creatives.reduce((sum, c) => sum + (c.views || 0), 0);
    const totalClicks = creatives.reduce((sum, c) => sum + (c.clicks || 0), 0);
    const avgCtr = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(2) : "0.0";
    const estimatedRevenue = campaigns.reduce((sum, c) => sum + (c.budget || 0), 0);

    const topCampaigns = campaigns
      .map(c => {
        const campaignCreatives = creatives.filter(cr => cr.campaignId === c._id);
        const views = campaignCreatives.reduce((sum, cr) => sum + (cr.views || 0), 0);
        const clicks = campaignCreatives.reduce((sum, cr) => sum + (cr.clicks || 0), 0);
        const ctr = views > 0 ? ((clicks / views) * 100).toFixed(1) : "0.0";
        const partner = partners.find(p => p._id === c.partnerId);
        return { ...c, views, clicks, ctr, partnerName: partner?.name || "Nieznany" };
      })
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);

    const endingSoon = campaigns
      .filter(c => c.status === "active" && c.endDate > Date.now())
      .sort((a, b) => a.endDate - b.endDate)
      .slice(0, 5)
      .map(c => ({
        ...c,
        daysLeft: Math.ceil((c.endDate - Date.now()) / (1000 * 60 * 60 * 24))
      }));

    return {
      activeCampaigns,
      totalViews,
      avgCtr,
      estimatedRevenue,
      topCampaigns,
      endingSoon
    };
  }
});