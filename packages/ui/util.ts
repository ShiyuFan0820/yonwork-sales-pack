export const esc = (t: unknown) =>
  String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

/** True while the user is typing, so single-letter shortcuts (L, 1, 2, 3, ←, →) stay out of the way. */
export const typing = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || e.metaKey || e.ctrlKey || e.altKey;
};

export const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let toastTimer: number | undefined;
export function toast(msg: string) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove("show"), 2800);
}
