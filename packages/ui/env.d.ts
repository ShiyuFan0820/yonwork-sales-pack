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
      tools: { id: "quote" | "sharing" | "cases"; key: string; name: Txt; line: Txt }[] };
    site: { title: string; title_en: string; bold_owner: string; domains: Domain[]; statuses: Status[] };
    cases: Case[];
    visuals: Record<string, string>;
    workflows: Workflow[];
  };
  export default data;
}
