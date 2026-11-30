// Quotation (brief §5.2): the estimator, restyled. Logic lives in estimator.js (ported 1:1).
import DATA from "virtual:pack";
import { toast } from "../../packages/ui/util";
import type { PackApp } from "../shell/app";
import { go, type Route } from "../shell/router";
import { MARKUP, start } from "./estimator.js";
import "./quote.css";

type View = "estimator" | "faq" | "terms";

export default function createQuote(): PackApp {
  let root: HTMLElement;
  let view: View = "estimator";
  const api: Record<string, any> = {
    view: () => view,
    go: (v: View) => go(v === "estimator" ? "#/quote" : `#/quote/${v}`),
    active: () => !!root && !root.hidden,
    toast,
    termsUrl: DATA.pack.quote_terms_url,
  };
  return {
    mount(el) {
      root = el;
      el.innerHTML = MARKUP;
      const inner = document.createElement("div");
      // estimator.js sets root.className to "qt v-<view>"; keep the shell's own classes on the section.
      inner.append(...el.childNodes);
      el.append(inner);
      start(inner, api);
    },
    show(r: Route) {
      const v = r.path[0];
      view = v === "faq" || v === "terms" ? v : "estimator";
      api.onShow();
    },
    lang: () => api.render(),
    key: e => api.onKey(e),
  };
}
