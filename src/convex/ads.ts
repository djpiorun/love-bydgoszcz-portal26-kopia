import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getCampaigns = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_campaigns").order("desc").take(100);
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
    return await ctx.db.query("ad_creatives").order("desc").take(100);
  },
});

export const createCreative = mutation({
  args: {
    name: v.string(),
    type: v.string(),
    content: v.optional(v.string()),
    targetUrl: v.optional(v.string()),
    campaignId: v.optional(v.id("ad_campaigns")),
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
    campaignId: v.optional(v.id("ad_campaigns")),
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
    return await ctx.db.query("ad_partners").order("desc").take(100);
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
    cooperationScope: v.optional(v.string()),
    status: v.optional(v.union(v.literal("active"), v.literal("inactive"), v.literal("prospect"))),
    type: v.optional(v.union(v.literal("strategic"), v.literal("local"), v.literal("media"), v.literal("sponsor"), v.literal("advertiser"))),
    notes: v.optional(v.string()),
    showInSlider: v.optional(v.boolean()),
    sliderOrder: v.optional(v.number()),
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
    cooperationScope: v.optional(v.string()),
    status: v.optional(v.union(v.literal("active"), v.literal("inactive"), v.literal("prospect"))),
    type: v.optional(v.union(v.literal("strategic"), v.literal("local"), v.literal("media"), v.literal("sponsor"), v.literal("advertiser"))),
    notes: v.optional(v.string()),
    showInSlider: v.optional(v.boolean()),
    sliderOrder: v.optional(v.number()),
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
    return await ctx.db.query("ad_inquiries").order("desc").take(100);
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
    return await ctx.db.query("ad_placements").order("desc").take(100);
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
    const campaigns = await ctx.db.query("ad_campaigns").take(100);
    const creatives = await ctx.db.query("ad_creatives").take(100);
    const partners = await ctx.db.query("ad_partners").take(100);
    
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

export const seedAds = mutation({
  handler: async (ctx) => {
    const partner1 = await ctx.db.insert("ad_partners", {
      name: "Kino Helios",
      website: "https://helios.pl",
      contactEmail: "reklama@helios.pl",
      contactPhone: "123 456 789",
      description: "Sieć kin",
    });

    const partner2 = await ctx.db.insert("ad_partners", {
      name: "Restauracja Sowa",
      website: "https://sowa.pl",
      contactEmail: "kontakt@sowa.pl",
      contactPhone: "987 654 321",
    });

    const placement1 = await ctx.db.insert("ad_placements", {
      name: "Strona Główna - Top Banner",
      dimensions: "1140x200",
      maxAds: 3,
      description: "Główny baner na górze strony",
    });

    const placement2 = await ctx.db.insert("ad_placements", {
      name: "Pasek Boczny - Kwadrat",
      dimensions: "300x250",
      maxAds: 5,
    });

    const campaign1 = await ctx.db.insert("ad_campaigns", {
      name: "Wiosenna Promocja Kina",
      partnerId: partner1,
      startDate: Date.now() - 1000 * 60 * 60 * 24 * 5,
      endDate: Date.now() + 1000 * 60 * 60 * 24 * 10,
      budget: 1500,
      status: "active",
    });

    const campaign2 = await ctx.db.insert("ad_campaigns", {
      name: "Nowe Menu Sowa",
      partnerId: partner2,
      startDate: Date.now() + 1000 * 60 * 60 * 24 * 2,
      endDate: Date.now() + 1000 * 60 * 60 * 24 * 30,
      budget: 800,
      status: "planned",
    });

    await ctx.db.insert("ad_creatives", {
      name: "Baner Helios Wiosna",
      type: "banner",
      targetUrl: "https://helios.pl/wiosna",
      campaignId: campaign1,
      placements: [placement1],
      views: 12500,
      clicks: 340,
      isActive: true,
    });

    await ctx.db.insert("ad_creatives", {
      name: "Artykuł Sponsorowany - Premiery",
      type: "sponsored_article",
      targetUrl: "/artykul/premiery-wiosna",
      campaignId: campaign1,
      views: 5000,
      clicks: 120,
      isActive: true,
    });

    await ctx.db.insert("ad_creatives", {
      name: "Kwadrat Sowa",
      type: "banner",
      targetUrl: "https://sowa.pl/menu",
      campaignId: campaign2,
      placements: [placement2],
      views: 0,
      clicks: 0,
      isActive: false,
    });

    await ctx.db.insert("ad_inquiries", {
      companyName: "Lokalny Browar",
      email: "kontakt@browar.bydgoszcz.pl",
      phone: "555 444 333",
      adType: "banner",
      budget: "2000 PLN",
      message: "Dzień dobry, jesteśmy zainteresowani reklamą na stronie głównej przez miesiąc.",
      status: "new",
      createdAt: Date.now() - 1000 * 60 * 60 * 2,
    });

    await ctx.db.insert("ad_inquiries", {
      companyName: "Sklep Sportowy",
      email: "sklep@sport.pl",
      adType: "sponsored_article",
      message: "Proszę o wycenę artykułu sponsorowanego o nowej kolekcji rowerów.",
      status: "in_progress",
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
    });

    await ctx.db.insert("ad_pricing", {
      name: "Artykuł sponsorowany",
      price: "500 zł",
      unit: "za publikację",
      description: "Publikacja na stronie głównej przez 7 dni",
    });

    await ctx.db.insert("ad_pricing", {
      name: "Baner Główny (Top)",
      price: "1200 zł",
      unit: "za miesiąc",
      description: "Rotacja max 3 reklamy, wymiary 1140x200",
    });

    await ctx.db.insert("ad_pricing", {
      name: "Baner Boczny (Kwadrat)",
      price: "800 zł",
      unit: "za miesiąc",
      description: "Rotacja max 5 reklam, wymiary 300x250",
    });

    await ctx.db.insert("ad_pricing", {
      name: "Pakiet Premium",
      price: "2500 zł",
      unit: "za miesiąc",
      description: "Artykuł + Baner Główny + Post FB",
    });
  }
});

export const generateUploadUrl = mutation(async (ctx) => {
  return await ctx.storage.generateUploadUrl();
});

export const saveGraphic = mutation({
  args: {
    name: v.string(),
    size: v.number(),
    type: v.string(),
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const url = await ctx.storage.getUrl(args.storageId);
    if (!url) throw new Error("File not found");
    
    return await ctx.db.insert("ad_graphics", {
      name: args.name,
      size: args.size,
      type: args.type,
      storageId: args.storageId,
      url,
      createdAt: Date.now(),
    });
  },
});

export const getGraphics = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_graphics").order("desc").take(100);
  },
});

export const deleteGraphic = mutation({
  args: { id: v.id("ad_graphics"), storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    await ctx.storage.delete(args.storageId);
    await ctx.db.delete(args.id);
  },
});

export const getSettings = query({
  handler: async (ctx) => {
    const settings = await ctx.db.query("ad_settings").first();
    if (!settings) {
      return {
        isModuleEnabled: true,
        autoRotation: true,
        notificationEmail: "reklama@lovebydgoszcz.pl",
      };
    }
    return settings;
  },
});

export const updateSettings = mutation({
  args: {
    isModuleEnabled: v.boolean(),
    autoRotation: v.boolean(),
    notificationEmail: v.string(),
  },
  handler: async (ctx, args) => {
    const settings = await ctx.db.query("ad_settings").first();
    if (settings) {
      return await ctx.db.patch(settings._id, args);
    } else {
      return await ctx.db.insert("ad_settings", args);
    }
  },
});

export const getPricing = query({
  handler: async (ctx) => {
    return await ctx.db.query("ad_pricing").order("desc").take(100);
  },
});

export const createPricing = mutation({
  args: {
    name: v.string(),
    price: v.string(),
    unit: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("ad_pricing", args);
  },
});

export const updatePricing = mutation({
  args: {
    id: v.id("ad_pricing"),
    name: v.optional(v.string()),
    price: v.optional(v.string()),
    unit: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...rest } = args;
    return await ctx.db.patch(id, rest);
  },
});

export const deletePricing = mutation({
  args: { id: v.id("ad_pricing") },
  handler: async (ctx, args) => {
    return await ctx.db.delete(args.id);
  },
});