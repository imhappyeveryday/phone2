// SPDX-License-Identifier: MIT
import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve("dist-player");
const inputHtmlPath = path.join(distDir, "player.html");
const outputHtmlPath = path.join(distDir, "phone2-singlefile.html");

let html = fs.readFileSync(inputHtmlPath, "utf8");
html = html.replace(/<link\b([^>]*)>/gi, (match, attrs) => {
const relMatch = attrs.match(/\brel=["']([^"']+)["']/i);
const hrefMatch = attrs.match(/\bhref=["']([^"']+)["']/i);
if (!relMatch || relMatch[1].toLowerCase() !== "stylesheet" || !hrefMatch) {
return match;
}
const href = hrefMatch[1];
if (/^(?:https?:)?\/\//i.test(href)) {
return match;
}
const cssPath = path.resolve(distDir, href);
const css = fs.readFileSync(cssPath, "utf8");
return `<style>\n${css}\n</style>`;
});
html = html.replace(/<script\b([^>]*)>\s*<\/script>/gi, (match, attrs) => {
  const typeMatch = attrs.match(/\btype=["']module["']/i);
  const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
  if (!typeMatch || !srcMatch) {
    return match;
  }
  const src = srcMatch[1];
  if (/^(?:https?:)?\/\//i.test(src)) {
    return match;
  }
  const jsPath = path.resolve(distDir, src);
  const js = fs.readFileSync(jsPath, "utf8").replace(/<\/script>/gi, "<\\/script>");
  return `<script type="module">\n${js}\n</script>`;
});

fs.writeFileSync(outputHtmlPath, html, "utf8");
console.log(`Built singlefile player: ${outputHtmlPath}`);
