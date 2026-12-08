// GET /api/popular  ->  { ids: [...] }  the eight most-clicked live gifts, best first,
// at most two from any one section.
// Only gift ids go out, never the click numbers. Cached at Netlify's edge for 15
// minutes, so the list refreshes through the day without a database read per visitor.
import { loadItems, publicView } from "../lib/items.mjs";
import { topClicked } from "../lib/clicks.mjs";

const FAVOURITES = 8;
const PER_SECTION = 2;

export default async () => {
  const live = publicView(await loadItems());
  const ids = await topClicked(live, FAVOURITES, PER_SECTION);
  return new Response(JSON.stringify({ ids }), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      "netlify-cdn-cache-control": "public, durable, s-maxage=900, stale-while-revalidate=3600",
    },
  });
};

export const config = { path: "/api/popular", method: ["GET"] };
