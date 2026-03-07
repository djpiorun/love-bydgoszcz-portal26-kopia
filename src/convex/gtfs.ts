import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";

export const clearGtfsData = internalMutation({
  handler: async (ctx) => {
    const tables = ["gtfs_routes", "gtfs_stops", "gtfs_route_details", "gtfs_stop_departures", "gtfs_calendar"] as const;
    for (const table of tables) {
      let hasMore = true;
      while (hasMore) {
        const docs = await ctx.db.query(table).take(1000);
        if (docs.length === 0) {
          hasMore = false;
        } else {
          for (const doc of docs) {
            await ctx.db.delete(doc._id);
          }
        }
      }
    }
  }
});

export const insertRoutes = internalMutation({
  args: { routes: v.array(v.any()) },
  handler: async (ctx, args) => {
    for (const r of args.routes) await ctx.db.insert("gtfs_routes", r);
  }
});

export const insertStops = internalMutation({
  args: { stops: v.array(v.any()) },
  handler: async (ctx, args) => {
    for (const s of args.stops) await ctx.db.insert("gtfs_stops", s);
  }
});

export const insertRouteDetails = internalMutation({
  args: { routeDetails: v.array(v.any()) },
  handler: async (ctx, args) => {
    for (const rd of args.routeDetails) await ctx.db.insert("gtfs_route_details", rd);
  }
});

export const insertStopDepartures = internalMutation({
  args: { stopDepartures: v.array(v.any()) },
  handler: async (ctx, args) => {
    for (const sd of args.stopDepartures) await ctx.db.insert("gtfs_stop_departures", sd);
  }
});

export const insertCalendar = internalMutation({
  args: { calendar: v.array(v.any()) },
  handler: async (ctx, args) => {
    for (const c of args.calendar) await ctx.db.insert("gtfs_calendar", c);
  }
});

export const updateMetadata = internalMutation({
  args: { last_update: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("gtfs_metadata").first();
    if (existing) {
      await ctx.db.patch(existing._id, { last_update: args.last_update });
    } else {
      await ctx.db.insert("gtfs_metadata", { last_update: args.last_update });
    }
  }
});

export const getMetadata = query({
  handler: async (ctx) => {
    return await ctx.db.query("gtfs_metadata").first();
  }
});

export const getRoutes = query({
  handler: async (ctx) => {
    return await ctx.db.query("gtfs_routes").collect();
  }
});

export const getRouteDetails = query({
  args: { route_short_name: v.string() },
  handler: async (ctx, args) => {
    const routes = await ctx.db.query("gtfs_routes")
      .filter(q => q.eq(q.field("route_short_name"), args.route_short_name))
      .collect();
    
    if (routes.length === 0) return null;
    
    const details = [];
    for (const r of routes) {
      const d = await ctx.db.query("gtfs_route_details")
        .withIndex("by_route_id", q => q.eq("route_id", r.route_id))
        .first();
      if (d) details.push({ route: r, directions: d.directions });
    }
    return details;
  }
});

export const getStop = query({
  args: { stop_id: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db.query("gtfs_stops")
      .withIndex("by_stop_id", q => q.eq("stop_id", args.stop_id))
      .first();
  }
});

export const getStopDepartures = query({
  args: { stop_id: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db.query("gtfs_stop_departures")
      .withIndex("by_stop_id", q => q.eq("stop_id", args.stop_id))
      .first();
  }
});

export const getActiveServices = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    const cal = await ctx.db.query("gtfs_calendar")
      .withIndex("by_date", q => q.eq("date", args.date))
      .first();
    return cal ? cal.active_services : [];
  }
});

export const searchStops = query({
  args: { searchQuery: v.string() },
  handler: async (ctx, args) => {
    const q = args.searchQuery.toLowerCase();
    const allStops = await ctx.db.query("gtfs_stops").collect();
    const matchedStops = allStops.filter(s => s.stop_name.toLowerCase().includes(q)).slice(0, 15);
    
    const results = [];
    for (const stop of matchedStops) {
      const deps = await ctx.db.query("gtfs_stop_departures")
        .withIndex("by_stop_id", q => q.eq("stop_id", stop.stop_id))
        .first();
      
      const routes = deps ? Array.from(new Set(deps.departures.map((d: any) => d.route_short_name))) : [];
      results.push({
        ...stop,
        routes
      });
    }
    return results;
  }
});