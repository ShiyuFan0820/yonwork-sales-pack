import type { Route } from "./router";

/** Every tool is a module that mounts once into its own container and is shown/hidden by the shell. */
export interface PackApp {
  mount(el: HTMLElement): void;
  show(r: Route): void;
  hide?(): void;
  /** Called after the shared language changes (the app is mounted, maybe hidden). */
  lang?(): void;
  /** Keyboard shortcuts while this tool is active (after the global `L`). Return true if handled. */
  key?(e: KeyboardEvent): boolean;
}
