/// <reference types="vite/client" />
declare module "*.css";
declare module "virtual:tokens.css";
declare module "*.png" { const url: string; export default url; }

declare module "virtual:pack" {
  export type Txt = { en: string; zh: string };
  export interface FlowStep { step: string; lane: "user" | "ai" | "erp"; note: string; edge: string; type: string }
  export interface CaseText { title: string; summary: string; description: string; industry: string;
    pain_points: { title: string; detail: string }[]; flow: FlowStep[] }
  export interface Case { id: string; domain: string; status: string[]; owner: string; system: string; visual: string;
    systems: string[]; example: boolean; demo: { href: string; count: number } | null; zh: CaseText; en: CaseText }
  export interface Workflow { id: string; price: number | null; tbc: boolean; d: string; visual: string; case: boolean;
    en: string; zh: string; sum: string; sum_zh: string; desc: string; desc_zh: string;
    flow: { s: string; n: string; s_zh: string; n_zh: string; l: string }[] }
  export interface Status { id: string; name: string; name_en: string; color: string; desc: string; desc_en: string; public?: boolean }
  export interface Domain { id: string; name: string; name_en: string }
  const data: {
    pack: { name: Txt; label: Txt; default_lang: "en" | "zh"; cases_public_url: string; quote_terms_url: string;
      tools: { id: "quote" | "sharing" | "cases" | "demo"; key: string; name: Txt; line: Txt }[] };
    site: { title: string; title_en: string; bold_owner: string; domains: Domain[]; statuses: Status[] };
    cases: Case[];
    visuals: Record<string, string>;
    workflows: Workflow[];
    playbooks: string[];
  };
  export default data;
}

declare module "*?raw" { const src: string; export default src; }
declare module "virtual:sharing" {
  export type Txt = { en: string; zh: string };
  export type Depth = "core" | "detail" | "appendix";
  export type Entry = [string, Depth] | [string, Depth, string];
  export interface Module { id: string; section: string; kp: string; title: string; title_zh: string; layout: string; minutes: number;
    origin: "extracted" | "approved" | "proposed"; confirm: boolean; claim: string; zh_status: string; exportable: boolean; stale: string[]; facts: string[];
    slide: { en: any; zh: any } }
  export interface Pkg { key: string; name: Txt; blurb: Txt; title: Txt; subtitle: Txt; points: Entry[] }
  const content: {
    version: string; built: string; contentHash: string; order: string[];
    site: { org: Txt; sections: Record<string, Txt & { summary: Txt }>; shared: Entry[]; packages: Record<string, Pkg>;
      legacy_stages: Record<string, string>; deck_labels: Record<string, Txt> };
    i18n: Record<string, Record<string, Txt>>;
    modules: Record<string, Module>;
    links: Record<string, string>;
  };
  export default content;
}
declare module "virtual:deck-assets" {
  const assets: { css: string; js: string; logo: string; tokens: any };
  export default assets;
}
declare module "virtual:demo" {
  type T = { en: string; zh: string } | string;
  const demo: { intro: any; playbooks: any[] };
  export default demo;
}
