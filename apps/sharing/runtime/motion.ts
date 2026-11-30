// runtime/motion.ts — the one motion system for the HTML deck (brief §6).
// Tokens: ease cubic-bezier(.2,.9,.25,1), 240 / 420 / 700 ms, 70 ms stagger (CSS variables from packages/tokens).
// Slide transition: the incoming slide slides in 24 px from the travel direction and fades in; the outgoing one fades.
// Per layout: elements carry data-anim / data-draw / data-lit and a --d delay; adding .in to the slide plays them.
// Everything settles within 1.2 s (gates-anim excepted). The final state is the real slide: print, PDF, screenshots
// and PPTX all use it. prefers-reduced-motion (or DECK.still) gives a static deck.

export interface Motion { still: boolean }

const OUT_MS = 240;
let leaveTimer = 0;

export function createMotion(still: boolean): Motion { return { still }; }

/** Show `next` (and hide `prev`), playing the entry animation unless the deck is still. dir: +1 forward, -1 back. */
export function enter(m: Motion, next: HTMLElement, prev: HTMLElement | null, dir: number, all: HTMLElement[]) {
  window.clearTimeout(leaveTimer);
  for (const s of all) if (s !== next && s !== prev) s.classList.remove("active", "in", "enter", "back", "leave");
  if (m.still || !prev || prev === next) {
    if (prev && prev !== next) prev.classList.remove("active", "in", "enter", "back", "leave");
    next.classList.remove("enter", "back", "leave");
    next.classList.add("active", "in");
    countUp(next, true);
    return;
  }
  prev.classList.remove("active", "in", "enter", "back");
  prev.classList.add("leave");
  leaveTimer = window.setTimeout(() => prev.classList.remove("leave"), OUT_MS);
  next.classList.remove("in", "leave");
  next.classList.toggle("back", dir < 0);
  next.classList.add("active", "enter");
  void next.offsetWidth;                       // restart the CSS animation and transitions from the hidden state
  requestAnimationFrame(() => requestAnimationFrame(() => { next.classList.add("in"); countUp(next, false); }));
}

/** Numbers count up only where the layout marked them (stats-ladder values, which come from facts.yaml). */
function countUp(slide: HTMLElement, instant: boolean) {
  slide.querySelectorAll<HTMLElement>("[data-count]").forEach(el => {
    const final = el.dataset.final ?? el.textContent ?? "";
    el.dataset.final = final;
    const m = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(final);
    if (instant || !m) { el.textContent = final; return; }
    const [, pre, num, post] = m, target = parseFloat(num), dec = (num.split(".")[1] || "").length, t0 = performance.now(), dur = 700;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + (target * e).toFixed(dec) + post;
      if (k < 1 && slide.classList.contains("in")) requestAnimationFrame(tick); else el.textContent = final;
    };
    el.textContent = pre + (0).toFixed(dec) + post;
    requestAnimationFrame(tick);
  });
}

/** Overview (O): the grid zooms out from the current slide. */
export function zoomFrom(m: Motion, pane: HTMLElement, cur: HTMLElement | null) {
  if (m.still || !cur) return;
  const g = pane.querySelector<HTMLElement>(".grid");
  if (!g) return;
  const r = cur.getBoundingClientRect(), gr = g.getBoundingClientRect();
  g.style.setProperty("--ox", `${r.left + r.width / 2 - gr.left}px`);
  g.style.setProperty("--oy", `${r.top + r.height / 2 - gr.top}px`);
  pane.classList.remove("zoom"); void pane.offsetWidth; pane.classList.add("zoom");
}
