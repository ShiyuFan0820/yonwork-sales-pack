// Hash routing, so the pack works on any static host.
//   #/                home
//   #/quote           Quotation  (#/quote/faq, #/quote/terms)
//   #/sharing         Sharing    (old deck-builder links #/b?v=1&… are redirected here, query kept)
//   #/cases           Cases      (#/cases?area=finance, #/cases/<id>)
//   #/demo            Demo       (#/demo/login, #/demo/tour, #/demo/<case id>)
export type Tool = "home" | "quote" | "sharing" | "cases" | "demo";
export interface Route { tool: Tool; path: string[]; query: URLSearchParams; hash: string }

export function parse(hash = location.hash): Route {
  let h = hash.replace(/^#\/?/, "");
  const qi = h.indexOf("?");
  const q = new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : "");
  const parts = (qi >= 0 ? h.slice(0, qi) : h).split("/").filter(Boolean).map(decodeURIComponent);
  const first = parts[0] || "";
  // Old yonwork-deck-builder builder links: #/b?v=1&lang=…&s=…&m=…
  if (first === "b") return { tool: "sharing", path: [], query: q, hash: `#/sharing${qi >= 0 ? h.slice(qi) : ""}` };
  const tool: Tool = first === "quote" || first === "sharing" || first === "cases" || first === "demo" ? first : "home";
  return { tool, path: parts.slice(1), query: q, hash: hash || "#/" };
}

export const go = (h: string) => { if (location.hash !== h) location.hash = h; };
