import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { httpAction } from "./_generated/server";

const http = httpRouter();

auth.addHttpRoutes(http);

http.route({
  path: "/api/gtfs-proxy",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const response = await fetch("https://zdmikp.bydgoszcz.pl/rozklady/paczka/gtfs/gtfs.zip");
    const buffer = await response.arrayBuffer();
    
    return new Response(buffer, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/zip",
        "Cache-Control": "public, max-age=3600"
      }
    });
  }),
});

export default http;