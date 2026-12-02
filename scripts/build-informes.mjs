// Genera los informes PDF desde docs/informes/fuente/*.html con Chromium (Playwright).
// Uso: node scripts/build-informes.mjs
import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const docs = [
  ["informe-proyecto.html", "BecaGuia - Informe del proyecto.pdf", "BecaGuía · Informe del proyecto"],
  ["informe-chatbot.html", "BecaGuia - Como funciona el chatbot.pdf", "BecaGuía · Cómo funciona el chatbot"],
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [src, out, titulo] of docs) {
  await page.goto(pathToFileURL(path.join(root, "docs/informes/fuente", src)).href, { waitUntil: "load" });
  await page.pdf({
    path: path.join(root, "docs/informes", out),
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: `<div style="font-size:7pt;width:100%;padding:0 18mm;color:#6b7280;font-family:Segoe UI,Arial">${titulo}</div>`,
    footerTemplate: `<div style="font-size:7pt;width:100%;padding:0 18mm;color:#6b7280;font-family:Segoe UI,Arial;display:flex;justify-content:space-between"><span>https://becaguia.vercel.app</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`,
  });
  console.log("PDF generado:", out);
}
await browser.close();
