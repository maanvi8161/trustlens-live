// Copies OCR runtime files from node_modules into public/ocr so no CDN is needed.
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";

mkdirSync("public/ocr", { recursive: true });
copyFileSync("node_modules/tesseract.js/dist/worker.min.js", "public/ocr/worker.min.js");
const corePath = "node_modules/tesseract.js-core";
for (const file of readdirSync(corePath)) {
  if (file.startsWith("tesseract-core") && file.endsWith(".wasm.js")) {
    copyFileSync(`${corePath}/${file}`, `public/ocr/${file}`);
    const wasmFile = file.replace(/\.js$/, "");
    copyFileSync(`${corePath}/${wasmFile}`, `public/ocr/${wasmFile}`);
  }
}
copyFileSync("node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", "public/ocr/eng.traineddata.gz");
