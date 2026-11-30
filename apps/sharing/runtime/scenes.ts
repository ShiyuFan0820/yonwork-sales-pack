// runtime/scenes.ts — per-slide behaviour for interactive layouts. scenes[name].run(slide, ctx) → cleanup;
// scenes[name].final(slide) puts a slide in its finished state (overview thumbnails, print, still decks).
// Clicks on [data-int] elements never advance the deck.
export interface SceneCtx { still: boolean; lang: string }
export interface Scene { run(sl: HTMLElement, o: SceneCtx): (() => void) | null; final?(sl: HTMLElement): void }

const $$ = <T extends Element = HTMLElement>(el: Element, q: string) => Array.from(el.querySelectorAll<T & Element>(q)) as unknown as T[];

function gatesFinal(sl: HTMLElement) {
  $$(sl, ".step").forEach(s => s.classList.add("on"));
  $$(sl, ".gate").forEach(g => { g.className = "node gate ok"; const b = g.querySelector("b"); if (b) b.textContent = "✓"; });
  const fill = sl.querySelector<HTMLElement>(".track i"); if (fill) fill.style.width = "100%";
  sl.querySelector(".band")?.classList.add("on");
}

export const scenes: Record<string, Scene> = {
  // gates-anim: the existing ~10 s build (steps light up, amber gates ask, then turn green), with Replay
  gates: {
    final: gatesFinal,
    run(sl, o) {
      let timers: number[] = [];
      const T = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };
      const steps = $$(sl, ".step"), gates = $$(sl, ".gate"), fill = sl.querySelector<HTMLElement>(".track i"), band = sl.querySelector(".band"), n = steps.length + gates.length;
      const reset = () => {
        steps.forEach(s => s.classList.remove("on"));
        gates.forEach(g => { g.className = "node gate"; const b = g.querySelector("b"); if (b) b.textContent = "?"; });
        if (fill) fill.style.width = "0%"; band?.classList.remove("on");
      };
      const at = (k: number) => { if (fill) fill.style.width = (k / (n - 1) * 100) + "%"; };
      const run = () => {
        timers.forEach(clearTimeout); timers = []; reset();
        if (o.still) { gatesFinal(sl); return; }
        let t = 300;
        steps.forEach((st, i) => {
          T(() => { st.classList.add("on"); at(i * 2); }, t); t += 900;
          const g = gates[i]; if (!g) return;
          T(() => { g.className = "node gate ask"; at(i * 2 + 1); }, t); t += 1500;
          T(() => { g.className = "node gate ok"; const b = g.querySelector("b"); if (b) b.textContent = "✓"; }, t); t += 500;
        });
        T(() => band?.classList.add("on"), t + 300);
      };
      const rb = sl.querySelector<HTMLButtonElement>(".replay");
      if (rb) rb.onclick = e => { e.stopPropagation(); run(); rb.blur(); };
      run();
      return () => timers.forEach(clearTimeout);
    },
  },
  // self-check: tick rows; the banner shows at the threshold
  selfcheck: {
    run(sl) {
      const rows = $$(sl, ".row"), banner = sl.querySelector<HTMLElement>(".banner");
      const th = +(banner?.getAttribute("data-threshold") || 2) || 2;
      const upd = () => banner?.classList.toggle("on", rows.filter(r => r.classList.contains("on")).length >= th);
      rows.forEach(r => {
        r.onclick = e => { e.stopPropagation(); r.classList.toggle("on"); r.setAttribute("aria-checked", String(r.classList.contains("on"))); upd(); };
        r.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); r.click(); } };
      });
      upd();
      return null;
    },
  },
};
