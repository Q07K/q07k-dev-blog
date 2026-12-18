import { load } from "cheerio";
import { ArrowLeft, Clock, LayoutGrid, List, Moon, Rss, Search, Sun, X } from "lucide-static";

// Only trusted, build-time SVG geometry goes through the template's safe filter.
const icons = {
  search: Search, close: X, back: ArrowLeft, moon: Moon, sun: Sun,
  list: List, grid: LayoutGrid, clock: Clock, rss: Rss,
};
const paths = new Map(Object.entries(icons).map(([name, svg]) => {
  const root = load(svg, { xml: true })("svg");
  if (root.attr("viewBox") !== "0 0 24 24" || !root.children().length) {
    throw new Error(`Invalid icon: ${name}`);
  }
  return [name, root.html().trim()];
}));

export function iconPaths(name) {
  if (!paths.has(name)) throw new Error(`Unknown icon: ${name}`);
  return paths.get(name);
}
