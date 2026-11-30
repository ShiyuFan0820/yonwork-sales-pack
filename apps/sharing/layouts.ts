// Every layout renderer (layouts/<name>.html.js + .pptx.js). Kept in its own module because Vite hoists
// import.meta.glob imports to the top of the file: kit.ts loads layouts/_lib.js first, then this.
import.meta.glob("./layouts/*.js", { eager: true });
