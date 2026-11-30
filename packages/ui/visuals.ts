// Card pictures: the library's own drawings (read from its template at build time).
// Greyscale, one red point, no words or numbers. Styles: .vis in ui.css.
import DATA from "virtual:pack";

export const visualSvg = (name: string, extra = "") =>
  `<svg viewBox="0 0 240 135" aria-hidden="true"><rect class="p" x="24" y="14" width="192" height="107" rx="6"/>${DATA.visuals[name] || DATA.visuals.doc || ""}${extra}</svg>`;
