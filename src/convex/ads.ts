import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getCampaigns = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_campaigns").order("desc").collect();
  },
});

export const getCreatives = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_creatives").order("desc").collect();
  },
});

export const getPartners = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_partners").order("desc").collect();
  },
});

export const getInquiries = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_inquiries").order("desc").collect();
  },
});
