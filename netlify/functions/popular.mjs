// GET /api/popular  ->  { ids: [...] }  the eight most-clicked live gifts, best first.
// Only gift ids go out, never the click numbers. Cached at Netlify's edge for 15
// minutes, so the list refreshes through the day without a database read per visitor.
import { loadItems, publicView } from "../lib/items.mjs";
import { topClicked } from "../lib/clicks.mjs";

const FAVOURITES = 8;

export default async () => {
  const live = publicView(await loadItems()).map((i) => i.id);
  const ids = await topClicked(live, FAVOURITES);
  return new Response(JSON.stringify({ ids }), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      "netlify-cdn-cache-control": "public, durable, s-maxage=900, stale-while-revalidate=3600",
    },
  });
};

export const config = { path: "/api/popular", method: ["GET"] };
