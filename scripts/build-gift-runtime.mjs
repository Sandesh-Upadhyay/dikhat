// Bundles the engine into one small script. Saved gift pages carry a copy of it,
// so they keep working offline and without this site.
import { build } from "esbuild";

await build({
  entryPoints: ["src/lib/engine/runtime.ts"],
  outfile: "public/gift-runtime.js",
  bundle: true,
  minify: true,
  format: "iife",
  globalName: "Dilkhat",
  target: "es2020",
});
